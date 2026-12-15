import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import AnalyticsPanel from './AnalyticsPanel';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <div style={{ maxWidth: 680, margin: '0 auto' }}>
      <p style={{ marginBottom: 12, color: '#475569', fontSize: 13 }}>
        独立运行模式（Standalone Remote B · remote-analytics）
      </p>
      <AnalyticsPanel />
    </div>
  </StrictMode>,
);
