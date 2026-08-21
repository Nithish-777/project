# Local RAG Workspace

A complete offline RAG (Retrieval-Augmented Generation) system with separate frontend and backend services.

## Project Structure

```
.
├── frontend/           # React + TypeScript frontend
│   ├── src/           # React components, hooks, store
│   ├── index.html     # HTML entry point
│   ├── package.json   # Frontend dependencies
│   ├── vite.config.ts # Vite configuration
│   └── tsconfig.json  # TypeScript configuration
│
├── backend/           # FastAPI backend
│   ├── main.py        # FastAPI server
│   ├── rag_pipeline.py # RAG pipeline implementation
│   ├── requirements.txt # Python dependencies
│   ├── docs/          # Documents to index
│   ├── chroma_db/     # Vector store database
│   └── .local_traces/ # Query traces and telemetry
│
└── README.md          # This file
```

## Quick Start

### Terminal 1 - Backend Server

```bash
cd backend
pip install -r requirements.txt
python main.py
# Server runs on http://localhost:8000
```

### Terminal 2 - Frontend Server

```bash
cd frontend
npm install  # if not done
npm run dev
# Frontend runs on http://localhost:5173
```

Open http://localhost:5173 in your browser to use the app.

## Features

- **Document Upload** - Upload and index PDF, TXT, or MD files
- **RAG Query** - Ask questions about indexed documents
- **Local Processing** - All processing happens offline on your machine
- **Vector Store** - Chromadb for efficient document retrieval
- **LLM Integration** - Uses local or API-based LLMs
- **Telemetry** - View query traces and performance metrics
- **Settings** - Configure temperature, max tokens, system prompts

## Backend API Endpoints

- `POST /api/query` - Submit a query
- `GET /api/documents` - List indexed documents
- `POST /api/upload` - Upload a new document
- `DELETE /api/documents/{filename}` - Delete a document
- `POST /api/reindex` - Rebuild the vector store
- `GET /api/traces` - Get query traces
- `GET /api/config` - Get current configuration
- `POST /api/config` - Update configuration
- `GET /api/health` - Health check

## Frontend Development

The frontend uses:
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Zustand** - State management
- **React Query** - Data fetching & caching
- **React Markdown** - Markdown rendering
- **Lucide Icons** - UI icons
- **Vite** - Build tool

## Backend Stack

- **FastAPI** - API server
- **LangChain** - RAG pipeline
- **Chromadb** - Vector store
- **Pydantic** - Data validation

## Environment Setup

Create a `.env` file in the backend directory if you need to configure API keys:

```env
OPENAI_API_KEY=your-key-here
ANTHROPIC_API_KEY=your-key-here
```

## Troubleshooting

### Frontend not showing content
- Make sure backend is running on http://localhost:8000
- Check browser console for errors
- Ensure npm dependencies are installed

### Backend errors
- Check that Python dependencies are installed: `pip install -r requirements.txt`
- Verify a PDF is in `backend/docs/` folder
- Check that port 8000 is not in use

### Hot reload not working
- Restart the frontend dev server: `npm run dev`
- Make sure Vite is running properly

## Output Screens

| Dashboard | AI Workspace |
|---|---|
| ![Dashboard](docs/output-screens/dashboard.png) | ![AI Workspace](docs/output-screens/ai-workspace.png) |

| Knowledge Base | Analytics |
|---|---|
| ![Knowledge Base](docs/output-screens/knowledge-base.png) | ![Analytics](docs/output-screens/analytics.png) |

| Local Traces | Settings |
|---|---|
| ![Local Traces](docs/output-screens/local-traces.png) | ![Settings](docs/output-screens/settings.png) |

<details>
<summary>Local Traces — expanded view</summary>

![Local Traces expanded](docs/output-screens/local-traces-expanded.png)

</details>

<details>
<summary>Architecture diagram</summary>

![Architecture Diagram](docs/output-screens/architecture-diagram.png)

</details>

## Building for Production

### Backend
```bash
cd backend
# Deploy with: gunicorn main:app --workers 4
```

### Frontend
```bash
cd frontend
npm run build
# Deploy the dist/ folder to a static host
```
