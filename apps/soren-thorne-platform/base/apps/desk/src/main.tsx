import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import '@st/ui/styles.css';
import { DeskApp } from './DeskApp.tsx';
import { routes } from './routes.ts';
import './styles.css';

const desk = <DeskApp />;

createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={new QueryClient()}>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={desk} />
        {Object.values(routes.paths).map((path) => (
          <Route key={path} path={path} element={desk} />
        ))}
        <Route path="*" element={desk} />
      </Routes>
    </BrowserRouter>
  </QueryClientProvider>,
);
