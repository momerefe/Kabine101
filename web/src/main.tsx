import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthApp } from './auth/AuthApp';
import { useLanguage } from './i18n';
import '../../styles.css';
import './foundation.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false, refetchOnWindowFocus: false },
    mutations: { gcTime: 0 },
  },
});

// Switching language remounts the interface so every text is rendered again;
// the query cache lives above it and is kept.
function LanguageRoot() {
  const language = useLanguage();
  return <AuthApp key={language} />;
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <LanguageRoot />
    </QueryClientProvider>
  </React.StrictMode>,
);

import '../../admin.css';
import './management.css';
import './calendar.css';
import './theme.css';
