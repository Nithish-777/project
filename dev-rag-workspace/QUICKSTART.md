# 🚀 Quick Start Guide

## Prerequisites
✅ Python 3.8+
✅ Node.js 16+
✅ npm or yarn

## Setup Steps

### Step 1: Install Backend Dependencies
```bash
cd C:\Users\nithishkumar.v\Downloads\DEV
pip install -r requirements.txt
```

### Step 2: Configure Environment
Create/Update `.env` file in the root directory with your API keys:
```env
AZURE_OPENAI_API_KEY=your_azure_key
AZURE_OPENAI_API_ENDPOINT=https://your-resource.openai.azure.com/
AZURE_OPENAI_API_VERSION=2024-02-15-preview
AZURE_OPENAI_DEPLOYMENT=gpt-4o
AZURE_OPENAI_EMBEDDING_DEPLOYMENT=text-embedding-3-large
```

**Note**: Keys are loaded from `.env` only - they're never logged or exposed.

### Step 3: Start Backend Server
```bash
python main.py
```
✅ Server starts on `http://localhost:8000`

Test it:
- `GET http://localhost:8000/api/health` (should return `{"status": "healthy", ...}`)

### Step 4: Install Frontend Dependencies
Open a new terminal:
```bash
npm install
```

### Step 5: Start Frontend Dev Server
```bash
npm run dev
```
✅ Frontend starts on `http://localhost:5173`

### Step 6: Open in Browser
Visit: **http://localhost:5173**

---

## Using the App

### Upload Documents
1. Click the **📄 Documents** section on the right
2. Drag & drop PDF/TXT/MD files or click "Select files"
3. Wait for upload to complete ✅

### Ask Questions
1. Type a question in the input box
2. Click **Send** or press Enter
3. Response appears with markdown formatting

### Adjust Settings
1. Click **Settings** button in top right
2. Adjust:
   - **Temperature** (0.0 = deterministic, 1.0 = creative)
   - **Max Tokens** (response length)
   - **Model** (GPT-4o, GPT-4 Turbo, etc.)
   - **System Prompt** (custom instructions)
3. Click **Save**

### View Traces
- **Recent Traces** section shows last 5 queries
- Displays latency, query, and processing steps
- Auto-updates every 5 seconds

---

## Troubleshooting

### Backend won't start
```bash
# Check if port 8000 is in use
netstat -ano | findstr :8000

# Kill the process if needed
taskkill /PID <PID> /F
```

### Frontend build errors
```bash
# Clear npm cache and reinstall
npm cache clean --force
rm -r node_modules package-lock.json
npm install
```

### API calls failing
- Verify backend is running: `python main.py`
- Check `.env` file has correct API keys
- Verify port 8000 is accessible

### No documents showing
1. Place PDF files in `docs/` folder
2. Go to Documents panel → Click "Reindex All"
3. Wait for completion

---

## Project Structure
```
├── main.py              (FastAPI backend)
├── rag_pipeline.py      (RAG logic)
├── requirements.txt     (Python deps)
├── .env                 (API keys - DO NOT COMMIT)
├── package.json         (npm config)
├── vite.config.ts       (Vite config)
├── src/
│   ├── App.tsx          (Main component)
│   ├── main.tsx         (React entry)
│   ├── store.ts         (State mgmt)
│   ├── api.ts           (API calls)
│   ├── components/      (UI components)
│   └── hooks/           (React hooks)
└── docs/                (PDF files to index)
```

---

## Production Build
```bash
npm run build
# Creates dist/ folder with optimized build
```

Deploy `dist/` folder to any static hosting (Vercel, Netlify, etc.)

---

## API Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/query` | Ask a question |
| GET | `/api/documents` | List indexed docs |
| POST | `/api/upload` | Upload document |
| DELETE | `/api/documents/{name}` | Delete document |
| POST | `/api/reindex` | Rebuild index |
| GET | `/api/config` | Get settings |
| POST | `/api/config` | Update settings |
| GET | `/api/traces` | Get query history |
| GET | `/api/health` | Check status |

---

**Questions?** Check [BUILD_COMPLETE.md](BUILD_COMPLETE.md) for detailed feature list.
