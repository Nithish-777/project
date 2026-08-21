import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { api } from '../api';
import { Database, FileText, Layers, Activity, Clock, Zap } from 'lucide-react';

export function Dashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.getDashboard();
        setStats(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
    const interval = setInterval(fetchDashboard, 5000);
    return () => clearInterval(interval);
  }, []);

  const cards = [
    { title: 'Documents Indexed', value: stats?.documents_indexed || 0, icon: FileText, color: 'var(--primary-accent)' },
    { title: 'Chunks Created', value: stats?.chunks_created || 0, icon: Layers, color: 'var(--secondary-accent)' },
    { title: 'Queries Today', value: stats?.queries_today || 0, icon: Activity, color: 'var(--success)' },
    { title: 'Avg Response Time', value: `${stats?.average_response_time || 0}s`, icon: Clock, color: 'var(--warning)' },
    { title: 'Vector Store', value: stats?.vector_store_status || 'Offline', icon: Database, color: stats?.vector_store_status === 'Ready' ? 'var(--success)' : 'var(--danger)' },
    { title: 'LLM Status', value: stats?.llm_status || 'Offline', icon: Zap, color: stats?.llm_status === 'Connected' ? 'var(--success)' : 'var(--danger)' },
  ];

  return (
    <div style={{ padding: '40px', maxWidth: '1200px', margin: '0 auto' }}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <h2 style={{ fontSize: '28px', marginBottom: '8px' }}>Welcome back</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '32px' }}>Here's what's happening in your AI workspace today.</p>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
          {cards.map((card, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              className="card glass-panel"
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <h3 style={{ fontSize: '14px', color: 'var(--text-muted)', fontWeight: 500 }}>{card.title}</h3>
                <div style={{ padding: '8px', borderRadius: '8px', background: `${card.color}20`, color: card.color }}>
                  <card.icon size={20} />
                </div>
              </div>
              <div style={{ fontSize: '32px', fontWeight: 700 }}>
                {loading && !stats ? <div className="skeleton" style={{ width: '60px', height: '38px' }} /> : card.value}
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
