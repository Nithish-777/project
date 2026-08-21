# Frontend - React RAG UI

Modern React + TypeScript frontend for the Local RAG Workspace.

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Frontend will be available at http://localhost:5173
```

## Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── MessageList.tsx       # Chat message display
│   │   ├── SettingsPanel.tsx     # Configuration panel
│   │   └── UploadPanel.tsx       # Document upload interface
│   ├── hooks/
│   │   ├── useDocuments.ts       # Document fetching & caching
│   │   └── index.ts
│   ├── App.tsx                   # Main app component
│   ├── main.tsx                  # Entry point
│   ├── store.ts                  # Zustand state management
│   └── api.ts                    # Axios API client
├── index.html                    # HTML entry point
├── package.json                  # Dependencies & scripts
├── vite.config.ts                # Vite configuration
├── tsconfig.json                 # TypeScript configuration
└── README.md                     # This file
```

## Available Scripts

```bash
# Development server with hot reload
npm run dev

# Build for production
npm run build

# Preview production build
npm preview
```

## Key Features

### Components

**MessageList.tsx**
- Displays chat messages with markdown support
- Auto-scroll to latest message
- Loading state indicators
- Responsive design

**UploadPanel.tsx**
- Drag-and-drop file upload
- Document list with delete functionality
- Reindex button for vector store
- Upload progress feedback

**SettingsPanel.tsx**
- Temperature adjustment
- Max tokens configuration
- Model selection
- System prompt customization
- Settings persistence

### State Management (store.ts)

Uses Zustand for lightweight state management:
- Messages with localStorage persistence
- Documents list
- Configuration settings
- Loading states
- UI state (panels, modals)

### Data Fetching (hooks/useDocuments.ts)

React Query hooks for efficient data fetching:
- `useDocuments()` - Fetch and cache documents
- `useTraces()` - Fetch and cache query traces
- Auto-refetch with configurable intervals
- Error handling and loading states

### API Client (api.ts)

Axios configured for backend communication:
- Base URL: `http://localhost:8000`
- Error handling
- Request/response interceptors
- Type-safe API methods

## Technologies

- **React 18** - UI library
- **TypeScript** - Type safety and better DX
- **Vite** - Fast build tool and dev server
- **Zustand** - Lightweight state management
- **React Query** - Server state management
- **Axios** - HTTP client
- **React Markdown** - Markdown rendering
- **Remark GFM** - GitHub Flavored Markdown support
- **Lucide React** - Icon library
- **TailwindCSS** - Styling (if configured)

## Development

### Hot Module Replacement (HMR)
Changes to components are reflected instantly in the browser without page refresh.

### TypeScript
All code is type-safe. Run `npx tsc --noEmit` to check for type errors.

### Code Organization
- Components in `src/components/` - Reusable UI components
- Hooks in `src/hooks/` - Custom React hooks
- API client in `src/api.ts` - Backend communication
- State management in `src/store.ts` - Global state

## Building for Production

```bash
npm run build
```

Creates an optimized production build in `dist/`:
- Minified JavaScript and CSS
- Code splitting
- Asset optimization
- Ready to deploy to any static hosting

## Deployment

The `dist/` folder can be deployed to:
- Vercel
- Netlify
- GitHub Pages
- AWS S3 + CloudFront
- Any static hosting service

### Docker Example

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 5173
CMD ["npm", "run", "dev"]
```

## Environment Configuration

Backend API URL is hardcoded to `http://localhost:8000` in `src/api.ts`. To configure for production:

1. Update `src/api.ts`:
```typescript
const API_BASE_URL = process.env.VITE_API_URL || 'http://localhost:8000';
```

2. Create `.env.local`:
```env
VITE_API_URL=https://api.example.com
```

3. Use it in api.ts:
```typescript
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
```

## Troubleshooting

### Backend connection fails
- Verify backend is running on http://localhost:8000
- Check browser Network tab for 404 or CORS errors
- Ensure CORS is enabled in backend (it is by default)

### Hot reload not working
- Restart dev server: `Ctrl+C` then `npm run dev`
- Check Vite config in `vite.config.ts`

### Build errors
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Check TypeScript errors: `npx tsc --noEmit`

### Styling issues
- Check browser DevTools
- Clear browser cache: `Ctrl+Shift+Delete`

## Performance Tips

- Use React DevTools Profiler to identify slow components
- React Query automatically caches data
- Zustand store updates only subscribed components
- Code is automatically split by Vite

## Contributing

When adding new features:
1. Create components in `src/components/`
2. Add hooks in `src/hooks/` if needed
3. Update `src/store.ts` for state changes
4. Use TypeScript for type safety
5. Keep components small and reusable
