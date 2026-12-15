import React, { lazy, Suspense, useEffect, useState } from 'react';
import { RemoteErrorBoundary } from './RemoteErrorBoundary';

// Expose Host React instance so federated Remotes can prove singleton sharing at runtime
(window as unknown as Record<string, unknown>).__HOST_REACT__ = React;

const RemoteCatalogPanel = lazy(() => import('remoteCatalog/CatalogPanel'));
const RemoteAnalyticsPanel = lazy(() => import('remoteAnalytics/AnalyticsPanel'));

type ViewMode = 'federated' | 'catalog' | 'analytics' | 'architecture';

export default function App() {
  const [view, setView] = useState<ViewMode>('federated');
  const [broadcastInput, setBroadcastInput] = useState('欢迎体验 SE3306 模块联邦联合运行！');
  const [hostNotice, setHostNotice] = useState('基座已通过 remoteEntry.js 动态挂载两个独立子应用');
  const [busCount, setBusCount] = useState(0);

  useEffect(() => {
    const onBus = () => setBusCount((n) => n + 1);
    window.addEventListener('se3306:mfe-event', onBus);
    return () => window.removeEventListener('se3306:mfe-event', onBus);
  }, []);

  const sendBroadcast = () => {
    const msg = broadcastInput.trim() || '来自基座的一条广播通知';
    setHostNotice(msg);
    window.dispatchEvent(
      new CustomEvent('se3306:mfe-event', {
        detail: {
          source: 'host',
          type: 'HOST_BROADCAST',
          payload: { message: msg },
          at: new Date().toLocaleTimeString(),
        },
      }),
    );
  };

  return (
    <div className="host-shell">
      <header className="host-header">
        <div className="header-inner">
          <div>
            <span className="eyebrow">SE3306 · 实验六 · 微前端与模块联邦（Module Federation）</span>
            <h1>Micro-Frontend Host Shell · 运行时联邦基座</h1>
            <p>
              基于 <code>@originjs/vite-plugin-federation</code>：主基座在浏览器运行时动态加载两个独立构建子应用的{' '}
              <code>remoteEntry.js</code>，共享单一 <code>React 19</code> 运行时实例，并通过 CustomEvent 总线跨应用联动。
            </p>
          </div>
          <div className="runtime-badges">
            <span>Host: hostShell</span>
            <span>Remotes: 2 Active</span>
            <span>总线事件：{busCount}</span>
          </div>
        </div>

        <nav className="nav-tabs" aria-label="微前端视图切换">
          <button
            type="button"
            className={view === 'federated' ? 'tab active' : 'tab'}
            onClick={() => setView('federated')}
          >
            联合工作台（双 Remote 联动）
          </button>
          <button
            type="button"
            className={view === 'catalog' ? 'tab active' : 'tab'}
            onClick={() => setView('catalog')}
          >
            仅子应用 A（Catalog）
          </button>
          <button
            type="button"
            className={view === 'analytics' ? 'tab active' : 'tab'}
            onClick={() => setView('analytics')}
          >
            仅子应用 B（Analytics）
          </button>
          <button
            type="button"
            className={view === 'architecture' ? 'tab active' : 'tab'}
            onClick={() => setView('architecture')}
          >
            微前端架构对比与清单
          </button>
        </nav>
      </header>

      <main className="host-main">
        <section className="control-strip">
          <div className="broadcast-group">
            <input
              type="text"
              value={broadcastInput}
              onChange={(e) => setBroadcastInput(e.target.value)}
              placeholder="输入基座广播消息，实时下发给两个子应用…"
            />
            <button type="button" className="btn-primary" onClick={sendBroadcast}>
              向子应用广播事件
            </button>
          </div>
          <div className="standalone-links">
            <a href="./remotes/catalog/" target="_blank" rel="noreferrer">
              独立打开 Remote A ↗
            </a>
            <a href="./remotes/analytics/" target="_blank" rel="noreferrer">
              独立打开 Remote B ↗
            </a>
          </div>
        </section>

        {view === 'federated' && (
          <div className="federated-grid">
            <RemoteErrorBoundary remoteName="remoteCatalog">
              <Suspense fallback={<div className="loading-card">正在动态加载 remoteCatalog/remoteEntry.js…</div>}>
                <RemoteCatalogPanel hostNotice={hostNotice} />
              </Suspense>
            </RemoteErrorBoundary>

            <RemoteErrorBoundary remoteName="remoteAnalytics">
              <Suspense fallback={<div className="loading-card">正在动态加载 remoteAnalytics/remoteEntry.js…</div>}>
                <RemoteAnalyticsPanel />
              </Suspense>
            </RemoteErrorBoundary>
          </div>
        )}

        {view === 'catalog' && (
          <RemoteErrorBoundary remoteName="remoteCatalog">
            <Suspense fallback={<div className="loading-card">正在加载 Remote A…</div>}>
              <RemoteCatalogPanel hostNotice={hostNotice} />
            </Suspense>
          </RemoteErrorBoundary>
        )}

        {view === 'analytics' && (
          <RemoteErrorBoundary remoteName="remoteAnalytics">
            <Suspense fallback={<div className="loading-card">正在加载 Remote B…</div>}>
              <RemoteAnalyticsPanel />
            </Suspense>
          </RemoteErrorBoundary>
        )}

        {view === 'architecture' && (
          <section className="arch-panel">
            <h2>运行时联邦模块清单与微前端方案对比</h2>
            <div className="manifest-grid">
              <div className="manifest-card">
                <strong>remoteCatalog</strong>
                <p>暴露模块：<code>./CatalogPanel</code></p>
                <p>入口文件：<code>./remotes/catalog/assets/remoteEntry.js</code></p>
                <p>共享依赖：<code>react</code>, <code>react-dom</code>（单例复用）</p>
              </div>
              <div className="manifest-card">
                <strong>remoteAnalytics</strong>
                <p>暴露模块：<code>./AnalyticsPanel</code></p>
                <p>入口文件：<code>./remotes/analytics/assets/remoteEntry.js</code></p>
                <p>共享依赖：<code>react</code>, <code>react-dom</code>（单例复用）</p>
              </div>
            </div>

            <table className="compare-table">
              <thead>
                <tr>
                  <th>方案</th>
                  <th>核心机制</th>
                  <th>依赖共享</th>
                  <th>样式/JS 隔离</th>
                  <th>典型适用场景</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Module Federation（本实验）</strong></td>
                  <td>构建期声明 exposes/remotes，运行时 ESM 动态拉取 remoteEntry.js</td>
                  <td>原生支持单例共享（避免重复加载 React）</td>
                  <td>共享同一运行时，配合 ErrorBoundary 故障降级</td>
                  <td>多团队独立部署、同技术栈中大型中后台与组件市场</td>
                </tr>
                <tr>
                  <td>qiankun / single-spa</td>
                  <td>HTML Entry 解析 + JS 沙箱（Proxy）+ 样式隔离</td>
                  <td>较弱（通常各自打包或依赖 external）</td>
                  <td>较强（Proxy 沙箱 + Scoped CSS / Shadow DOM）</td>
                  <td>异构老项目（Vue2 + React + jQuery）渐进式整合</td>
                </tr>
                <tr>
                  <td>iframe</td>
                  <td>浏览器原生文档级完全隔离</td>
                  <td>无共享</td>
                  <td>最强（天然完全隔离）</td>
                  <td>低信任第三方页面嵌入，交互与路由同步成本高</td>
                </tr>
              </tbody>
            </table>
          </section>
        )}
      </main>

      <footer className="host-footer">
        SE3306 实验六（se3306-exp6）· 打开 DevTools Network 面板可观察 remoteEntry.js 运行时动态加载
      </footer>
    </div>
  );
}
