declare module 'remoteCatalog/CatalogPanel' {
  import type { ComponentType } from 'react';
  export interface CatalogPanelProps {
    hostNotice?: string;
  }
  const CatalogPanel: ComponentType<CatalogPanelProps>;
  export default CatalogPanel;
}

declare module 'remoteAnalytics/AnalyticsPanel' {
  import type { ComponentType } from 'react';
  const AnalyticsPanel: ComponentType;
  export default AnalyticsPanel;
}
