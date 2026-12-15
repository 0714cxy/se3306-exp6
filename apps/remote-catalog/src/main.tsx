import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import CatalogPanel from './CatalogPanel';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <div style={{ maxWidth: 680, margin: '0 auto' }}>
      <p style={{ marginBottom: 12, color: '#475569', fontSize: 13 }}>
        独立运行模式（Standalone Remote A · remote-catalog）
      </p>
      <CatalogPanel />
    </div>
  </StrictMode>,
);
