import { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { api } from '../api';
import { FileText, Trash2, RefreshCw, UploadCloud, Search } from 'lucide-react';

export function KnowledgeBase() {
  const [documents, setDocuments] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchDocuments = async () => {
    try {
      const res = await api.getDocuments();
      setDocuments(res.data.documents || []);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      await api.uploadDocument(file);
      fetchDocuments();
    } catch (err) {
      alert('Upload failed');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDelete = async (filename: string) => {
    try {
      await api.deleteDocument(filename);
      fetchDocuments();
    } catch (err) {
      alert('Delete failed');
    }
  };

  const handleReindex = async () => {
    try {
      await api.reindex();
      alert('Reindexed successfully');
    } catch (err) {
      alert('Reindex failed');
    }
  };

  const handleSearch = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    if (query.trim().length > 2) {
      try {
        const res = await api.search(query);
        setSearchResults(res.data.results || []);
      } catch (err) {
        console.error(err);
      }
    } else {
      setSearchResults([]);
    }
  };

  return (
    <div style={{ padding: '40px', maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '32px' }}>
      <div className="flex-between">
        <div>
          <h2 style={{ fontSize: '28px', marginBottom: '8px' }}>Knowledge Base</h2>
          <p style={{ color: 'var(--text-muted)' }}>Manage your indexed documents and test semantic search.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn-ghost" onClick={handleReindex}>
            <RefreshCw size={16} /> Reindex All
          </button>
          <input type="file" ref={fileInputRef} onChange={handleUpload} style={{ display: 'none' }} accept=".pdf,.txt,.md" />
          <button className="btn-primary" onClick={() => fileInputRef.current?.click()} disabled={isUploading}>
            <UploadCloud size={16} /> {isUploading ? 'Uploading...' : 'Upload Document'}
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        {/* Document List */}
        <div className="card glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '16px' }}>Indexed Files</h3>
          {documents.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>No documents found</div>
          ) : (
            documents.map(doc => (
              <motion.div key={doc.name} initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px', background: 'var(--bg-color)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <FileText size={24} color="var(--primary-accent)" />
                  <div>
                    <div style={{ fontWeight: 500 }}>{doc.name}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{(doc.size / 1024).toFixed(2)} KB • Indexed</div>
                  </div>
                </div>
                <button className="btn-ghost" style={{ color: 'var(--danger)' }} onClick={() => handleDelete(doc.name)}>
                  <Trash2 size={16} />
                </button>
              </motion.div>
            ))
          )}
        </div>

        {/* Semantic Search Panel */}
        <div className="card glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '16px', height: 'max-content' }}>
          <h3 style={{ fontSize: '16px' }}>Live Semantic Search</h3>
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              placeholder="Test semantic chunk retrieval..." 
              value={searchQuery}
              onChange={handleSearch}
              style={{ width: '100%', paddingLeft: '36px' }}
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '400px', overflowY: 'auto' }}>
            {searchResults.map((res, idx) => (
              <div key={idx} style={{ padding: '12px', background: 'var(--bg-color)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', fontSize: '13px' }}>
                <div style={{ color: 'var(--primary-accent)', marginBottom: '8px', fontSize: '11px', fontWeight: 600 }}>SIMILARITY: {(res.score * 100).toFixed(1)}%</div>
                <div style={{ color: 'var(--text-main)', lineHeight: 1.5 }}>{res.content}</div>
                <div style={{ marginTop: '8px', color: 'var(--text-muted)', fontSize: '11px' }}>
                  Source: {res.metadata?.source || 'Unknown'}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
