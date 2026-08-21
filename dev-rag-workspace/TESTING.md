# ✅ Testing Checklist

## Before You Start
- [ ] Python 3.8+ installed
- [ ] Node.js 16+ installed
- [ ] `.env` file created with API keys
- [ ] Backend terminal ready
- [ ] Frontend terminal ready

---

## Backend Tests (Start First)

### Test 1: Start Backend
```bash
python main.py
```
**Expected**: 
```
INFO:     Started server process [PID]
INFO:     Uvicorn running on http://0.0.0.0:8000
```

### Test 2: Health Check
```bash
curl http://localhost:8000/api/health
```
**Expected Response**:
```json
{
  "status": "healthy",
  "vector_store_active": false,
  "llm_available": true
}
```

### Test 3: Get Documents List
```bash
curl http://localhost:8000/api/documents
```
**Expected Response**:
```json
{
  "documents": [],
  "count": 0
}
```

### Test 4: Get Config
```bash
curl http://localhost:8000/api/config
```
**Expected Response**:
```json
{
  "temperature": 0.2,
  "max_tokens": 1000,
  "model": "gpt-4o",
  "embedding_model": "text-embedding-3-large"
}
```

---

## Frontend Tests (Start After Backend)

### Test 1: Start Frontend
```bash
npm install  # if not done
npm run dev
```
**Expected**:
```
VITE v5.X.X  ready in XXX ms

➜  Local:   http://localhost:5173/
```

### Test 2: Open App
Visit **http://localhost:5173** in your browser

**Check**:
- [ ] App loads without errors
- [ ] Chat input is visible
- [ ] Settings button is clickable
- [ ] Documents panel shows "Indexed: 0"
- [ ] No console errors (F12)

### Test 3: Upload Document
1. Create a sample text file: `test.txt`
2. Add some content: "This is a test document"
3. Drag & drop into Documents section
4. **Check**:
   - [ ] Upload status message appears
   - [ ] Document appears in list
   - [ ] "Reindex All" button works

### Test 4: Query Test
1. Type: "What documents do I have?"
2. Click Send
3. **Check**:
   - [ ] Message appears on right
   - [ ] Loading indicator shows
   - [ ] Response appears from bot
   - [ ] Response uses markdown (if applicable)

### Test 5: Settings Test
1. Click Settings button
2. Change Temperature to 0.8
3. Change Max Tokens to 500
4. Click Save
5. **Check**:
   - [ ] Modal closes
   - [ ] Settings saved (check config endpoint)

### Test 6: Message Persistence
1. Refresh the page (F5)
2. **Check**:
   - [ ] Previous messages still visible
   - [ ] Chat history preserved

### Test 7: Traces
1. Ask another question
2. Look at "Recent Traces" panel
3. **Check**:
   - [ ] New trace appears
   - [ ] Shows latency time
   - [ ] Shows timestamp

---

## Full Integration Test

### Scenario: Upload & Query
1. ✅ Backend running on port 8000
2. ✅ Frontend running on port 5173
3. ✅ Upload a PDF to `docs/` folder
4. ✅ Reindex documents
5. ✅ Ask a question about the document
6. ✅ Receive markdown response
7. ✅ See trace in sidebar
8. ✅ Refresh page and messages persist

**All Passed?** 🎉 **Production Ready!**

---

## Debug Mode

### Enable Console Logging
```bash
# In App.tsx, uncomment for debugging:
console.log('Store state:', useAppStore.getState());
console.log('Messages:', messages);
console.log('Documents:', documents);
```

### Check Network Calls (F12 → Network Tab)
- [ ] POST `/api/query` returns 200
- [ ] POST `/api/upload` returns 200
- [ ] GET `/api/documents` returns 200
- [ ] GET `/api/traces` returns 200

### Backend Logs
Watch `python main.py` terminal for:
- `POST /api/query` 
- `POST /api/upload`
- Query execution time
- Any errors (500, 400, etc.)

---

## Troubleshooting

### Issue: "Cannot connect to backend"
```bash
# Check if backend is running
netstat -ano | findstr :8000

# Verify in browser:
curl http://localhost:8000/api/health
```

### Issue: "Upload fails"
```bash
# Check docs folder exists
ls docs/

# Check file permissions
# Ensure docs/ is writable
```

### Issue: "API key not found"
```bash
# Verify .env file:
cat .env

# Check python loads it:
python -c "from dotenv import load_dotenv; load_dotenv(); import os; print(os.getenv('AZURE_OPENAI_API_KEY'))"
```

### Issue: "Messages not persisting"
```javascript
// Check localStorage:
// In browser console (F12):
localStorage.getItem('chatHistory')
// Should return JSON array of messages
```

---

## Performance Benchmarks

| Metric | Target | Status |
|--------|--------|--------|
| Page Load | < 2s | ⏱️ |
| Query Response | < 5s | ⏱️ |
| File Upload (5MB) | < 3s | ⏱️ |
| Document Reindex | < 10s | ⏱️ |

---

## Success Metrics
- ✅ Zero console errors
- ✅ All API endpoints responding
- ✅ Chat working end-to-end
- ✅ Document management functional
- ✅ Settings persisting
- ✅ Messages saved to localStorage
- ✅ Traces displaying in real-time

---

**Ready to go!** Follow [QUICKSTART.md](QUICKSTART.md) to get started.
