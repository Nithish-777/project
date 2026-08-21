import { useAppStore } from '../store';
import { LayoutDashboard, MessageSquare, BookOpen, BarChart3, Activity, Settings as SettingsIcon } from 'lucide-react';

export function Sidebar() {
  const { activeTab, setActiveTab } = useAppStore();

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'workspace', label: 'AI Workspace', icon: MessageSquare },
    { id: 'knowledge', label: 'Knowledge Base', icon: BookOpen },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'traces', label: 'Local Traces', icon: Activity },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
  ];

  return (
    <div style={{
      width: '260px',
      height: '100vh',
      backgroundColor: 'var(--bg-secondary)',
      borderRight: '1px solid var(--border-color)',
      display: 'flex',
      flexDirection: 'column',
      padding: '24px 16px'
    }}>
      <div style={{ marginBottom: '32px', paddingLeft: '8px' }}>
        <h1 className="animated-gradient-text" style={{ fontSize: '20px', fontWeight: 700, margin: 0, letterSpacing: '-0.5px' }}>
          AI Workspace
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '12px', marginTop: '4px' }}>Document Intelligence</p>
      </div>

      <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '12px 16px',
              width: '100%',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              background: activeTab === item.id ? 'var(--card-bg)' : 'transparent',
              color: activeTab === item.id ? 'var(--text-main)' : 'var(--text-muted)',
              borderLeft: activeTab === item.id ? '3px solid var(--primary-accent)' : '3px solid transparent',
              cursor: 'pointer',
              transition: 'var(--transition)',
              fontSize: '14px',
              fontWeight: 500,
              justifyContent: 'flex-start'
            }}
          >
            <item.icon size={18} style={{ color: activeTab === item.id ? 'var(--primary-accent)' : 'inherit' }} />
            {item.label}
          </button>
        ))}
      </nav>

      <div style={{ marginTop: 'auto', padding: '16px', background: 'var(--card-bg)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--success)' }}></div>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>System Online</span>
        </div>
      </div>
    </div>
  );
}
