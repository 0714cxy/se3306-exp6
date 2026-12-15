# 实验六：微前端与模块联邦（se3306-exp6）

## 项目架构与技术栈

- **架构模式**：Monorepo（npm workspaces）+ Vite 6 + `@originjs/vite-plugin-federation`（ESM 运行时模块联邦）
- **三个独立应用**：
  - `apps/host`（基座 `hostShell`）：动态加载两个远程子应用，提供 `RemoteErrorBoundary` 故障降级隔离、基座事件广播与视图切换
  - `apps/remote-catalog`（子应用 A `remoteCatalog`）：暴露 `./CatalogPanel` 与 `remoteEntry.js`，支持模块增删与启用切换，可独立运行于 `:5001`
  - `apps/remote-analytics`（子应用 B `remoteAnalytics`）：暴露 `./AnalyticsPanel` 与 `remoteEntry.js`，实时订阅跨应用事件总线并绘制同步进度与日志，可独立运行于 `:5002`
- **依赖共享验证**：三个应用共同声明 `shared: ['react', 'react-dom']`，并在运行时检测 `window.__HOST_REACT__.useState === React.useState` 显示 `React Singleton: SHARED ✓`，证明 React 运行时单例共享未重复打包。
- **在线部署地址**：https://0714cxy.github.io/se3306-exp6/
  - Remote A 独立预览：https://0714cxy.github.io/se3306-exp6/remotes/catalog/
  - Remote B 独立预览：https://0714cxy.github.io/se3306-exp6/remotes/analytics/
- **公开仓库**：https://github.com/0714cxy/se3306-exp6 （Gitee 同步目标：https://gitee.com/zdh0714/se3306-exp6）

## 本地运行方式

### 方式一：一键聚合构建（同生产部署架构）
```bash
npm install
npm run build   # 依次独立打包 Remote A、Remote B、Host 并组装至 dist/
npx serve dist  # 打开后在 DevTools Network 可观察到 remoteEntry.js 运行时动态拉取
```

### 方式二：多端口独立进程运行（5000 / 5001 / 5002）
```bash
npm run build:remotes
npm run preview:catalog    # http://localhost:5001/remoteEntry.js
npm run preview:analytics  # http://localhost:5002/remoteEntry.js
# 设置环境变量 VITE_REMOTE_CATALOG_URL 与 VITE_REMOTE_ANALYTICS_URL 后打包并启动 host (:5000)
```

## 核心实验结论

1. **独立构建与运行时集成**：修改 `remote-catalog` 并重新构建其 `remoteEntry.js` 后，主应用无需重新打包即可在下次加载时获得最新远程组件。
2. **故障边界隔离**：主基座通过 `RemoteErrorBoundary` 包裹每个联邦子应用，单个远程模块不可用时仅该子区域降级，不影响主壳及其他子应用。
3. **跨应用低耦合通信**：通过浏览器原生 `CustomEvent('se3306:mfe-event')` 实现 Host、Remote A、Remote B 之间的解耦状态联动，不引入强耦合全局对象。
