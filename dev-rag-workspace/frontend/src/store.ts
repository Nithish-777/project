import { create } from 'zustand';

interface Message {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: number;
}

interface Document {
  name: string;
  size: number;
  indexed: boolean;
}

interface AppConfig {
  temperature: number;
  maxTokens: number;
  model: string;
  systemPrompt: string;
}

interface AppState {
  // Input
  input: string;
  setInput: (input: string) => void;

  // Messages
  messages: Message[];
  addMessage: (msg: Omit<Message, 'id' | 'timestamp'>) => void;
  clearMessages: () => void;
  loadMessagesFromStorage: () => void;

  // Documents
  documents: Document[];
  setDocuments: (docs: Document[]) => void;
  addDocument: (doc: Document) => void;
  removeDocument: (name: string) => void;

  // Settings
  config: AppConfig;
  updateConfig: (config: Partial<AppConfig>) => void;

  // UI State
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  showSettings: boolean;
  setShowSettings: (show: boolean) => void;
  showUpload: boolean;
  setShowUpload: (show: boolean) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  theme: string;
  setTheme: (theme: string) => void;
}

export const useAppStore = create<AppState>((set) => ({
  // Input
  input: '',
  setInput: (input) => set({ input }),

  // Messages
  messages: [],
  addMessage: (msg) => {
    const newMsg: Message = {
      ...msg,
      id: Date.now().toString(),
      timestamp: Date.now(),
    };
    set((state) => {
      const updated = [...state.messages, newMsg];
      localStorage.setItem('chatHistory', JSON.stringify(updated));
      return { messages: updated };
    });
  },
  clearMessages: () => {
    set({ messages: [] });
    localStorage.removeItem('chatHistory');
  },
  loadMessagesFromStorage: () => {
    const stored = localStorage.getItem('chatHistory');
    if (stored) {
      try {
        set({ messages: JSON.parse(stored) });
      } catch (e) {
        console.error('Failed to load chat history:', e);
      }
    }
  },

  // Documents
  documents: [],
  setDocuments: (docs) => set({ documents: docs }),
  addDocument: (doc) => set((state) => ({
    documents: [...state.documents, doc],
  })),
  removeDocument: (name) => set((state) => ({
    documents: state.documents.filter((d) => d.name !== name),
  })),

  // Settings
  config: {
    temperature: 0.2,
    maxTokens: 1000,
    model: 'gpt-4o',
    systemPrompt: 'You are a helpful assistant.',
  },
  updateConfig: (newConfig) => set((state) => ({
    config: { ...state.config, ...newConfig },
  })),

  // UI State
  isLoading: false,
  setIsLoading: (loading) => set({ isLoading: loading }),
  showSettings: false,
  setShowSettings: (show) => set({ showSettings: show }),
  showUpload: false,
  setShowUpload: (show) => set({ showUpload: show }),
  activeTab: 'dashboard',
  setActiveTab: (tab) => set({ activeTab: tab }),
  theme: localStorage.getItem('app_theme') || 'dark',
  setTheme: (theme) => {
    localStorage.setItem('app_theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
    set({ theme });
  },
}));
