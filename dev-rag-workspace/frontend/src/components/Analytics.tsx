import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { api } from '../api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { BarChart3 } from 'lucide-react';

export function Analytics() {
  const [data, setData] = useState<any>({ chart_data: [], total_queries: 0 });

  useEffect(() => {
    api.getAnalytics().then(res => setData(res.data)).catch(console.error);
  }, []);

  return (
    <div style={{ padding: '40px', maxWidth: '1200px', margin: '0 auto' }}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h2 style={{ fontSize: '28px', marginBottom: '8px' }}>Performance Analytics</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '32px' }}>Monitor latency and token usage over time.</p>
        
        <div className="card glass-panel" style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
            <BarChart3 color="var(--primary-accent)" />
            <h3 style={{ fontSize: '18px' }}>LLM Latency (Seconds)</h3>
          </div>
          
          <div style={{ height: '400px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.chart_data}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-color)', borderRadius: '8px' }}
                  itemStyle={{ color: 'var(--primary-accent)' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="latency" 
                  stroke="var(--primary-accent)" 
                  strokeWidth={3}
                  dot={{ fill: 'var(--bg-color)', stroke: 'var(--primary-accent)', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, fill: 'var(--primary-accent)' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
