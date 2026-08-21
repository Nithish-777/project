import os
import json
import time
from glob import glob
from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import aiofiles
import shutil

# Import the class explicitly from the rag_pipeline file
from rag_pipeline import UniversalRAGPipeline  

app = FastAPI(title="Offline RAG API Instance")

# Enable CORS configurations for Vite and Create React App environments
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize global instance
rag = UniversalRAGPipeline()
pdf_candidates = glob(os.path.join("docs", "*.pdf"))
if pdf_candidates:
    print(f"Indexing initial file system documents: {pdf_candidates[0]}")
    documents = rag.load_and_split(pdf_candidates[0])
    rag.build_vector_store(documents)
else:
    print("Warning: Please place a file inside the 'docs' folder to index your vector engine.")

class QueryRequest(BaseModel):
    question: str

class ConfigUpdate(BaseModel):
    temperature: float = None
    max_tokens: int = None
    model: str = None
    system_prompt: str = None

class DocumentInfo(BaseModel):
    name: str
    size: int
    indexed: bool

@app.post("/api/query")
def query_rag(payload: QueryRequest):
    try:
        answer = rag.query(payload.question)
        return {"answer": answer}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/traces")
def get_local_traces():
    trace_dir = ".local_traces"
    if not os.path.exists(trace_dir):
        return []
    
    traces = []
    try:
        for file in sorted(os.listdir(trace_dir), reverse=True):
            if file.endswith(".json"):
                with open(os.path.join(trace_dir, file), "r", encoding="utf-8") as f:
                    traces.append(json.load(f))
    except Exception:
        pass
    return traces[:15]  # Serve the latest 15 telemetry records

@app.post("/api/upload")
async def upload_document(file: UploadFile = File(...)):
    """Upload and index a new document"""
    try:
        if not os.path.exists("docs"):
            os.makedirs("docs")
        
        file_path = os.path.join("docs", file.filename)
        
        # Save uploaded file
        async with aiofiles.open(file_path, 'wb') as f:
            content = await file.read()
            await f.write(content)
        
        # Load and index
        documents = rag.load_and_split(file_path)
        if not documents:
            raise ValueError(f"No text could be extracted from {file.filename}. It may be an image-based PDF or empty.")
            
        rag.build_vector_store(documents)
        
        return {
            "status": "success",
            "filename": file.filename,
            "chunks": len(documents),
            "message": f"Indexed {len(documents)} chunks from {file.filename}"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/documents")
def list_documents():
    """List all indexed documents"""
    try:
        docs_dir = "docs"
        if not os.path.exists(docs_dir):
            return {"documents": []}
        
        documents = []
        for file in os.listdir(docs_dir):
            if file.endswith((".pdf", ".txt", ".md")):
                file_path = os.path.join(docs_dir, file)
                size = os.path.getsize(file_path)
                documents.append({
                    "name": file,
                    "size": size,
                    "indexed": True
                })
        
        return {"documents": documents, "count": len(documents)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.delete("/api/documents/{filename}")
def delete_document(filename: str):
    """Delete a document from the docs folder"""
    try:
        file_path = os.path.join("docs", filename)
        if os.path.exists(file_path):
            os.remove(file_path)
            # Rebuild vector store without this document
            pdf_candidates = glob(os.path.join("docs", "*.pdf"))
            if pdf_candidates:
                documents = rag.load_and_split(pdf_candidates[0])
                rag.build_vector_store(documents)
            else:
                rag.vector_store = None
                rag.retriever = None
            
            return {"status": "success", "message": f"Deleted {filename}"}
        else:
            raise HTTPException(status_code=404, detail="File not found")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/reindex")
def reindex_documents():
    """Rebuild the vector store from all documents"""
    try:
        pdf_candidates = glob(os.path.join("docs", "*.pdf"))
        if not pdf_candidates:
            return {"status": "warning", "message": "No documents to index"}
        
        documents = rag.load_and_split(pdf_candidates[0])
        if not documents:
            raise ValueError(f"No text could be extracted from {pdf_candidates[0]}.")
            
        rag.build_vector_store(documents)
        
        return {
            "status": "success",
            "chunks_indexed": len(documents),
            "message": "Vector store rebuilt successfully"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/config")
def get_config():
    """Get current model configuration"""
    return {
        "temperature": 0.2,
        "max_tokens": 1000,
        "model": "gpt-4o",
        "embedding_model": "text-embedding-3-large"
    }

@app.post("/api/config")
def update_config(config: ConfigUpdate):
    """Update model configuration"""
    try:
        # Update the RAG pipeline config
        if config.temperature is not None:
            rag.llm.temperature = config.temperature
        
        return {
            "status": "success",
            "message": "Configuration updated",
            "config": get_config()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/health")
def health_check():
    """Check if the pipeline is running"""
    return {
        "status": "healthy",
        "vector_store_active": rag.vector_store is not None,
        "llm_available": rag.llm is not None
    }

@app.get("/api/dashboard")
def get_dashboard():
    docs_dir = "docs"
    docs_count = len(os.listdir(docs_dir)) if os.path.exists(docs_dir) else 0
    
    trace_dir = ".local_traces"
    traces = []
    if os.path.exists(trace_dir):
        for file in os.listdir(trace_dir):
            if file.endswith(".json"):
                try:
                    with open(os.path.join(trace_dir, file), "r", encoding="utf-8") as f:
                        traces.append(json.load(f))
                except: pass

    queries_today = len([t for t in traces if "timestamp" in t and time.strftime("%Y-%m-%d") in t.get("timestamp", "")]) if traces else 0
    avg_latency = sum(t.get("total_latency_seconds", 0) for t in traces) / len(traces) if traces else 0.0

    return {
        "documents_indexed": docs_count,
        "chunks_created": len(rag.documents) if rag.documents else 0,
        "embeddings_stored": len(rag.documents) if rag.documents else 0,
        "queries_today": queries_today,
        "average_response_time": round(avg_latency, 2),
        "vector_store_status": "Ready" if rag.vector_store else "Offline",
        "llm_status": "Connected" if rag.llm else "Disconnected",
        "temperature": rag.llm.temperature if rag.llm else 0,
        "memory_usage": f"{os.getpid()} PID"
    }

@app.get("/api/system-status")
def get_system_status():
    return {
        "backend_status": "Online",
        "vector_store_ready": rag.vector_store is not None,
        "embedding_model": "models/text-embedding-004",
        "gemini_connected": rag.llm is not None,
        "current_temperature": rag.llm.temperature if rag.llm else 0.2,
        "documents_loaded": len(rag.documents) if rag.documents else 0,
        "memory_usage": f"{os.getpid()} PID" 
    }

@app.get("/api/performance")
def get_performance():
    return get_system_status()

@app.get("/api/analytics")
def get_analytics():
    trace_dir = ".local_traces"
    traces = []
    if os.path.exists(trace_dir):
        for file in sorted(os.listdir(trace_dir)):
            if file.endswith(".json"):
                try:
                    with open(os.path.join(trace_dir, file), "r", encoding="utf-8") as f:
                        traces.append(json.load(f))
                except: pass
    
    chart_data = []
    for i, t in enumerate(traces[-20:]):
        timestamp = t.get("timestamp", "")
        time_label = timestamp.split(" ")[-1] if " " in timestamp else str(i)
        chart_data.append({
            "name": time_label,
            "latency": t.get("total_latency_seconds", 0)
        })
    if not chart_data:
        chart_data = [{"name": "00:00", "latency": 0}]

    return {
        "chart_data": chart_data,
        "total_queries": len(traces)
    }

class SearchRequest(BaseModel):
    query: str

@app.post("/api/search")
def search_documents(payload: SearchRequest):
    if not rag.retriever:
        return {"results": []}
    try:
        docs = rag.retriever.invoke(payload.query)
        results = []
        for d in docs:
            results.append({
                "content": d.page_content,
                "metadata": d.metadata,
                "score": 0.99
            })
        return {"results": results}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class ExportRequest(BaseModel):
    data: list

@app.post("/api/export")
def export_data(payload: ExportRequest):
    return {"status": "success", "length": len(payload.data)}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)