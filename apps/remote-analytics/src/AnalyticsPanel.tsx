import React, { useEffect, useState } from 'react';

interface BusEventRecord {
  source: string;
  type: string;
  summary: string;
  at: string;
}

export default function AnalyticsPanel() {
  const [totalModules, setTotalModules] = useState(5);
  const [enrolledModules, setEnrolledModules] = useState(3);
  const [events, setEvents] = useState<BusEventRecord[]>([
    {
      source: 'remote-analytics',
      type: 'MOUNTED',
      summary: '已订阅全局 CustomEvent 跨应用事件总线 (se3306:mfe-event)',
      at: new Date().toLocaleTimeString(),
    },
  ]);

  useEffect(() => {
    const handler = (evt: Event) => {
      const detail = (evt as CustomEvent).detail as
        | { source: string; type: string; payload?: Record<string, unknown>; at: string }
        | undefined;
      if (!detail) return;

      if (detail.type === 'CATALOG_SYNC' && detail.payload) {
        setTotalModules(Number(detail.payload.total ?? 0));
        setEnrolledModules(Number(detail.payload.enrolled ?? 0));
      }

      setEvents((prev) => [
        {
          source: detail.source,
          type: detail.type,
          summary: JSON.stringify(detail.payload ?? {}),
          at: detail.at || new Date().toLocaleTimeString(),
        },
        ...prev.slice(0, 9),
      ]);
    };

    window.addEventListener('se3306:mfe-event', handler);
    return () => window.removeEventListener('se3306:mfe-event', handler);
  }, []);

  const rate = totalModules === 0 ? 0 : Math.round((enrolledModules / totalModules) * 100);
  const hostReact =
    typeof window !== 'undefined'
      ? ((window as unknown as Record<string, unknown>).__HOST_REACT__ as typeof React | undefined)
      : undefined;
  const reactShared = Boolean(hostReact && hostReact.useState === React.useState);

  return (
    <div
      style={{
        background: '#ffffff',
        border: '1px solid #cbd5e1',
        borderTop: '4px solid #1d4ed8',
        borderRadius: 12,
        padding: 18,
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 8,
          marginBottom: 14,
          flexWrap: 'wrap',
        }}
      >
        <div>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: '#1d4ed8',
              background: '#dbeafe',
              padding: '2px 8px',
              borderRadius: 999,
            }}
          >
            REMOTE B · remoteAnalytics/AnalyticsPanel
          </span>
          <h3 style={{ margin: '6px 0 2px', fontSize: 17, color: '#0f172a' }}>
            跨应用实时监控面板（独立构建子应用）
          </h3>
        </div>
        <span
          style={{
            fontSize: 11,
            fontFamily: 'ui-monospace, Consolas, monospace',
            background: reactShared ? '#dcfce7' : '#f1f5f9',
            color: reactShared ? '#166534' : '#334155',
            padding: '3px 8px',
            borderRadius: 999,
          }}
        >
          {reactShared ? 'React Singleton: SHARED ✓' : 'Standalone Mode'}
        </span>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          gap: 10,
          marginBottom: 14,
        }}
      >
        <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: 10 }}>
          <div style={{ fontSize: 12, color: '#64748b' }}>远程模块数</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: '#0f172a' }}>{totalModules}</div>
        </div>
        <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: 10 }}>
          <div style={{ fontSize: 12, color: '#64748b' }}>已启用数</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: '#0f766e' }}>{enrolledModules}</div>
        </div>
        <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: 10 }}>
          <div style={{ fontSize: 12, color: '#64748b' }}>启用覆盖率</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: '#1d4ed8' }}>{rate}%</div>
        </div>
      </div>

      <div style={{ marginBottom: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#475569', marginBottom: 4 }}>
          <span>Remote A → Remote B 实时同步进度条</span>
          <span>{rate}%</span>
        </div>
        <div style={{ height: 10, background: '#e2e8f0', borderRadius: 999, overflow: 'hidden' }}>
          <div
            style={{
              height: '100%',
              width: `${rate}%`,
              background: 'linear-gradient(90deg, #0f766e, #1d4ed8)',
              transition: 'width 0.25s ease',
            }}
          />
        </div>
      </div>

      <div>
        <div style={{ fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 6 }}>
          跨微应用事件总线日志（在左侧点击“启用/发布”或顶部“基座广播”实时联动）
        </div>
        <div
          style={{
            background: '#0f172a',
            color: '#e2e8f0',
            borderRadius: 8,
            padding: 10,
            fontFamily: 'ui-monospace, Consolas, monospace',
            fontSize: 11.5,
            maxHeight: 190,
            overflowY: 'auto',
          }}
        >
          {events.map((ev, i) => (
            <div key={`${ev.at}-${i}`} style={{ marginBottom: 4 }}>
              <span style={{ color: '#94a3b8' }}>[{ev.at}]</span>{' '}
              <span style={{ color: '#5eead4' }}>{ev.source}</span> →{' '}
              <span style={{ color: '#93c5fd' }}>{ev.type}</span> {ev.summary}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
