import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { api } from '../api';
import { Clock, Download, ChevronRight } from 'lucide-react';

export function TraceViewer() {
  const [traces, setTraces] = useState<any[]>([]);
  const [expanded, setExpanded] = useState<number | null>(null);

  useEffect(() => {
    api.getTraces().then(res => setTraces(res.data)).catch(console.error);
  }, []);

  const downloadJson = (trace: any) => {
    const blob = new Blob([JSON.stringify(trace, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `trace-${trace.timestamp}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ padding: '40px', maxWidth: '1000px', margin: '0 auto' }}>
      <h2 style={{ fontSize: '28px', marginBottom: '8px' }}>Execution Traces</h2>
      <p style={{ color: 'var(--text-muted)', marginBottom: '32px' }}>Detailed timeline of how your RAG pipeline processes queries.</p>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {traces.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>No traces available</div>
        ) : (
          traces.map((trace, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="card glass-panel"
              style={{ cursor: 'pointer', padding: 0 }}
            >
              <div 
                style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                onClick={() => setExpanded(expanded === idx ? null : idx)}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <motion.div animate={{ rotate: expanded === idx ? 90 : 0 }}>
                    <ChevronRight size={20} color="var(--text-muted)" />
                  </motion.div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '15px', color: 'var(--text-main)', marginBottom: '4px' }}>
                      {trace.query_input?.question || 'Unknown Query'}
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{trace.timestamp}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--warning)', fontSize: '13px', fontWeight: 600, background: 'var(--warning)20', padding: '4px 8px', borderRadius: '4px' }}>
                    <Clock size={14} /> {trace.total_latency_seconds}s
                  </div>
                  <button className="btn-ghost" onClick={(e) => { e.stopPropagation(); downloadJson(trace); }} title="Download JSON">
                    <Download size={16} />
                  </button>
                </div>
              </div>
              
              {expanded === idx && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  style={{ padding: '0 20px 20px 56px', borderTop: '1px solid var(--border-color)', marginTop: '4px' }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', paddingTop: '20px' }}>
                    {trace.steps?.map((step: any, stepIdx: number) => (
                      <div key={stepIdx} style={{ position: 'relative', paddingLeft: '24px', borderLeft: '2px solid var(--border-color)' }}>
                        <div style={{ position: 'absolute', left: '-7px', top: 0, width: '12px', height: '12px', borderRadius: '50%', background: 'var(--primary-accent)', border: '2px solid var(--card-bg)' }} />
                        <h4 style={{ fontSize: '14px', marginBottom: '8px', color: 'var(--secondary-accent)' }}>{step.step.replace(/_/g, ' ')}</h4>
                        <div style={{ background: 'var(--bg-secondary)', padding: '12px', borderRadius: '6px', fontSize: '12px', fontFamily: 'monospace', whiteSpace: 'pre-wrap', color: 'var(--text-muted)' }}>
                          {JSON.stringify(step, null, 2)}
                        </div>
                      </div>
                    ))}
                    {trace.output && (
                       <div style={{ position: 'relative', paddingLeft: '24px', borderLeft: '2px solid var(--border-color)' }}>
                        <div style={{ position: 'absolute', left: '-7px', top: 0, width: '12px', height: '12px', borderRadius: '50%', background: 'var(--success)', border: '2px solid var(--card-bg)' }} />
                        <h4 style={{ fontSize: '14px', marginBottom: '8px', color: 'var(--success)' }}>Final Generation</h4>
                        <div style={{ background: 'var(--bg-secondary)', padding: '12px', borderRadius: '6px', fontSize: '12px', fontFamily: 'monospace', whiteSpace: 'pre-wrap', color: 'var(--text-main)' }}>
                          {JSON.stringify(trace.output, null, 2)}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
