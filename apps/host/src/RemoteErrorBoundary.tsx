import React, { Component, ReactNode } from 'react';

interface Props {
  remoteName: string;
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class RemoteErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || '远程模块加载失败' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="fallback-card" role="alert">
          <h4>子应用 {this.props.remoteName} 降级保护已触发</h4>
          <p>错误信息：{this.state.message}</p>
          <p className="muted">
            微前端架构隔离了子应用故障，主基座及其他子应用仍保持正常运行。
          </p>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => this.setState({ hasError: false, message: '' })}
          >
            重试加载
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
