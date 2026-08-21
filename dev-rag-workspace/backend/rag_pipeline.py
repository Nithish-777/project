import os
import json
import time
from glob import glob
from typing import List, Optional, Any, Dict

from dotenv import load_dotenv
from langchain_community.document_loaders import PyPDFLoader, TextLoader
from langchain_core.vectorstores import InMemoryVectorStore
from langchain_core.documents import Document
from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables import RunnableLambda, RunnablePassthrough
from langchain_text_splitters import MarkdownTextSplitter, RecursiveCharacterTextSplitter
from langchain_google_genai import ChatGoogleGenerativeAI, GoogleGenerativeAIEmbeddings

import langchain
from langchain_community.cache import SQLiteCache
from langchain_core.callbacks import BaseCallbackHandler

load_dotenv()

class LocalFileTraceHandler(BaseCallbackHandler):
    """Logs RAG telemetry directly to system files without any external cloud APIs."""
    def __init__(self, log_dir: str = ".local_traces"):
        self.log_dir = log_dir
        os.makedirs(self.log_dir, exist_ok=True)
        self.current_trace: Dict[str, Any] = {}
        self.start_time = 0.0

    def on_chain_start(self, serialized: Dict[str, Any], inputs: Dict[str, Any], **kwargs: Any) -> None:
        self.current_trace = {
            "timestamp": time.strftime("%Y-%m-%d %H:%M:%S"),
            "query_input": inputs,
            "steps": []
        }
        self.start_time = time.time()

    def on_retriever_end(self, documents: List[Document], **kwargs: Any) -> None:
        retrieved_chunks = [
            {"page_content": doc.page_content, "metadata": doc.metadata} for doc in documents
        ]
        self.current_trace["steps"].append({
            "step": "Vector_Retrieval",
            "document_count": len(retrieved_chunks),
            "retrieved_chunks": retrieved_chunks
        })

    def on_llm_start(self, serialized: Dict[str, Any], prompts: List[str], **kwargs: Any) -> None:
        self.current_trace["steps"].append({
            "step": "LLM_Prompt_Generation",
            "constructed_prompt": prompts[0]
        })

    def on_chain_end(self, outputs: Dict[str, Any], **kwargs: Any) -> None:
        self.current_trace["output"] = outputs
        self.current_trace["total_latency_seconds"] = round(time.time() - self.start_time, 3)
        
        # Save trace as a structured JSON file locally
        trace_filename = f"trace_{int(time.time())}.json"
        trace_path = os.path.join(self.log_dir, trace_filename)
        with open(trace_path, "w", encoding="utf-8") as f:
            json.dump(self.current_trace, f, indent=4)


class UniversalRAGPipeline:
    def __init__(self, api_key: Optional[str] = None):
        self.api_key = api_key or os.getenv("AZURE_OPENAI_API_KEY")
        self.endpoint = os.getenv("AZURE_OPENAI_API_ENDPOINT")
        self.api_version = os.getenv("AZURE_OPENAI_API_VERSION", "2024-02-15-preview")
        self.deployment = os.getenv("AZURE_OPENAI_DEPLOYMENT", "gpt-4o")
        self.embedding_deployment = os.getenv("AZURE_OPENAI_EMBEDDING_DEPLOYMENT", "text-embedding-3-large")

        # Initialize Local Storage Elements
        langchain.llm_cache = SQLiteCache(database_path=".langchain.db")
        self.trace_handler = LocalFileTraceHandler()

        self.embeddings = GoogleGenerativeAIEmbeddings(
            model="models/text-embedding-004",
            google_api_key=os.getenv("GEMINI_API_KEY")
        ) if os.getenv("GEMINI_API_KEY") else None

        self.llm = ChatGoogleGenerativeAI(
            model="gemini-1.5-pro",
            google_api_key=os.getenv("GEMINI_API_KEY"),
            temperature=0.2,
        ) if os.getenv("GEMINI_API_KEY") else None

        self.vector_store = None
        self.retriever = None
        self.rag_chain = None
        self.documents: List[Document] = []

    def load_and_split(self, file_path: str, chunk_size: int = 1000, chunk_overlap: int = 100) -> List[Document]:
        ext = os.path.splitext(file_path)[-1].lower()
        if ext == ".pdf":
            loader = PyPDFLoader(file_path)
        else:
            loader = TextLoader(file_path)
        
        splitter = RecursiveCharacterTextSplitter(chunk_size=chunk_size, chunk_overlap=chunk_overlap)
        self.documents = splitter.split_documents(loader.load())
        return self.documents

    def build_vector_store(self, documents: List[Document]):
        if not documents:
            print("No text chunks found to index. Vector store update skipped.")
            return
            
        try:
            self.vector_store = InMemoryVectorStore.from_documents(documents, self.embeddings)
            self.retriever = self.vector_store.as_retriever(search_kwargs={"k": 3})
        except Exception as exc:
            print(f"Fallback activated: {exc}")
            raise exc
        self._initialize_generation_chain()

    def _initialize_generation_chain(self):
        prompt = ChatPromptTemplate.from_template(
            "Use context to answer the question accurately.\nContext:\n{context}\nQuestion: {question}\nAnswer:"
        )

        def format_docs(docs: List[Document]) -> str:
            return "\n\n".join(doc.page_content for doc in docs)

        def build_context(question: str) -> dict:
            docs = self.retriever.invoke(question, config={"callbacks": [self.trace_handler]})
            return {"context": format_docs(docs), "question": question}

        self.rag_chain = (
            RunnablePassthrough()
            | RunnableLambda(build_context)
            | prompt
            | self.llm
            | StrOutputParser()
        )

    def query(self, question: str) -> str:
        if self.rag_chain is not None:
            return self.rag_chain.invoke(question, config={"callbacks": [self.trace_handler]})
        return "RAG Framework Unavailable"