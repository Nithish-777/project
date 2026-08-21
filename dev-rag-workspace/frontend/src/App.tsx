import { useEffect } from 'react';
import { useAppStore } from './store';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { AIWorkspace } from './components/AIWorkspace';
import { KnowledgeBase } from './components/KnowledgeBase';
import { Analytics } from './components/Analytics';
import { TraceViewer } from './components/TraceViewer';
import { Settings } from './components/Settings';

export default function App() {
  const activeTab = useAppStore(s => s.activeTab);
  const theme = useAppStore(s => s.theme);
  const loadMessagesFromStorage = useAppStore(s => s.loadMessagesFromStorage);

  useEffect(() => {
    loadMessagesFromStorage();
    document.documentElement.setAttribute('data-theme', theme);
  }, [loadMessagesFromStorage, theme]);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'workspace': return <AIWorkspace />;
      case 'knowledge': return <KnowledgeBase />;
      case 'analytics': return <Analytics />;
      case 'traces': return <TraceViewer />;
      case 'settings': return <Settings />;
      default: return <Dashboard />;
    }
  };

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', overflow: 'hidden' }}>
      <Sidebar />
      <main style={{ flex: 1, position: 'relative', overflowY: 'auto' }}>
        {renderContent()}
      </main>
    </div>
  );
}