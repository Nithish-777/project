# Backend - RAG API Server

FastAPI-based backend for the Local RAG Workspace.

## Quick Start

```bash
# Install dependencies
pip install -r requirements.txt

# Run the server
python main.py

# Server will be available at http://localhost:8000
```

## Project Structure

```
backend/
├── main.py              # FastAPI application and endpoints
├── rag_pipeline.py      # RAG pipeline implementation
├── requirements.txt     # Python dependencies
├── docs/                # Documents to be indexed
├── chroma_db/           # Vector store persistence
├── .local_traces/       # Query execution traces
└── .env                 # Environment variables (optional)
```

## API Endpoints

### Queries
- `POST /api/query` - Submit a question to the RAG system
  ```json
  {"question": "What is this document about?"}
  ```

### Documents
- `GET /api/documents` - List all indexed documents
- `POST /api/upload` - Upload a new document (multipart/form-data)
- `DELETE /api/documents/{filename}` - Delete a document
- `POST /api/reindex` - Rebuild the vector store from all documents

### Configuration
- `GET /api/config` - Get current LLM configuration
- `POST /api/config` - Update configuration
  ```json
  {
    "temperature": 0.2,
    "max_tokens": 1000,
    "model": "gpt-4o",
    "system_prompt": "You are a helpful assistant"
  }
  ```

### Telemetry
- `GET /api/traces` - Get the latest query traces

### Health
- `GET /api/health` - Check if the pipeline is running

## Key Components

### RAG Pipeline (rag_pipeline.py)
- Document loading and splitting
- Vector embeddings with OpenAI/local models
- Chromadb vector store
- LLM chain with prompt templates
- Query execution with retrieval

### Main Server (main.py)
- FastAPI app initialization
- CORS middleware setup
- Document management endpoints
- Query processing
- Configuration management

## Environment Variables

Create a `.env` file to configure:

```env
# API Keys
OPENAI_API_KEY=your-api-key
ANTHROPIC_API_KEY=your-api-key

# Model Configuration
LLM_MODEL=gpt-4o
EMBEDDING_MODEL=text-embedding-3-large

# RAG Configuration
CHUNK_SIZE=1000
CHUNK_OVERLAP=200
```

## Dependencies

Key dependencies in requirements.txt:
- `fastapi` - Web framework
- `langchain` - RAG framework
- `chromadb` - Vector database
- `pydantic` - Data validation
- `aiofiles` - Async file operations
- `uvicorn` - ASGI server

## Development

### Hot Reload
The server runs with `reload=True` by default for development.

### Testing Endpoints
```bash
# Query the system
curl -X POST http://localhost:8000/api/query \
  -H "Content-Type: application/json" \
  -d '{"question": "What is the document about?"}'

# Upload a document
curl -X POST http://localhost:8000/api/upload \
  -F "file=@path/to/document.pdf"

# Check health
curl http://localhost:8000/api/health
```

## Production Deployment

For production, use a proper ASGI server:

```bash
# With gunicorn
gunicorn main:app --workers 4 --worker-class uvicorn.workers.UvicornWorker

# With uvicorn
uvicorn main:app --host 0.0.0.0 --port 8000 --workers 4
```

## Troubleshooting

### Import errors
Ensure all dependencies are installed:
```bash
pip install -r requirements.txt
```

### No documents to index
Place PDF, TXT, or MD files in the `docs/` folder before starting the server.

### Vector store issues
If the Chromadb gets corrupted, delete the `chroma_db/` folder and restart to rebuild it.

### CORS errors in frontend
CORS is already enabled in main.py. Check that the frontend is making requests to `http://localhost:8000`.
