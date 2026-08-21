import { motion } from 'framer-motion';
import { useAppStore } from '../store';
import { Monitor, Moon, Sun, Sliders } from 'lucide-react';

export function Settings() {
  const { theme, setTheme, config, updateConfig } = useAppStore();

  const themes = [
    { id: 'dark', name: 'Midnight Dark', icon: Moon },
    { id: 'light', name: 'Clean Light', icon: Sun },
  ];

  return (
    <div style={{ padding: '40px', maxWidth: '800px', margin: '0 auto' }}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h2 style={{ fontSize: '28px', marginBottom: '8px' }}>Workspace Settings</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '32px' }}>Configure your AI experience and application appearance.</p>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          {/* Theme Settings */}
          <section>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', color: 'var(--text-main)' }}>
              <Monitor size={18} />
              <h3 style={{ fontSize: '18px', margin: 0 }}>Appearance</h3>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              {themes.map(t => (
                <button
                  key={t.id}
                  onClick={() => setTheme(t.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '20px',
                    borderRadius: 'var(--radius)',
                    background: theme === t.id ? 'var(--card-bg)' : 'var(--bg-secondary)',
                    border: theme === t.id ? '2px solid var(--primary-accent)' : '2px solid transparent',
                    color: 'var(--text-main)',
                    cursor: 'pointer',
                    transition: 'var(--transition)'
                  }}
                >
                  <div style={{ padding: '12px', borderRadius: '50%', background: theme === t.id ? 'var(--primary-accent)' : 'var(--bg-color)', color: theme === t.id ? 'white' : 'var(--text-muted)' }}>
                    <t.icon size={24} />
                  </div>
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontWeight: 600, fontSize: '16px' }}>{t.name}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '13px' }}>{t.id === 'dark' ? 'Optimal for low light' : 'Clean and bright'}</div>
                  </div>
                </button>
              ))}
            </div>
          </section>

          <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)' }} />

          {/* AI Settings */}
          <section>
             <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', color: 'var(--text-main)' }}>
              <Sliders size={18} />
              <h3 style={{ fontSize: '18px', margin: 0 }}>Model Configuration</h3>
            </div>
            
            <div className="card glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500 }}>Temperature ({config.temperature})</label>
                <input 
                  type="range" 
                  min="0" max="1" step="0.1" 
                  value={config.temperature}
                  onChange={(e) => updateConfig({ temperature: parseFloat(e.target.value) })}
                  style={{ width: '100%', accentColor: 'var(--primary-accent)' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-muted)', marginTop: '8px' }}>
                  <span>Precise</span>
                  <span>Creative</span>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500 }}>System Prompt</label>
                <textarea 
                  value={config.systemPrompt}
                  onChange={(e) => updateConfig({ systemPrompt: e.target.value })}
                  style={{ width: '100%', minHeight: '100px', resize: 'vertical' }}
                  placeholder="Instructions for the AI..."
                />
              </div>
            </div>
          </section>
        </div>
      </motion.div>
    </div>
  );
}
