import React, { FormEvent, useEffect, useState } from 'react';

export interface MicroModule {
  id: string;
  name: string;
  tech: string;
  enrolled: boolean;
}

const DEFAULT_MODULES: MicroModule[] = [
  { id: 'm1', name: '实验一：CSR / SSR / SSG 渲染对比', tech: 'Vite + Express', enrolled: true },
  { id: 'm2', name: '实验二：React 核心机制与 Zustand', tech: 'React 19', enrolled: true },
  { id: 'm3', name: '实验三：Next.js 全栈博客站', tech: 'Next.js 15', enrolled: true },
  { id: 'm4', name: '实验四：Vue3 + Pinia + VueRouter', tech: 'Vue 3.5', enrolled: false },
  { id: 'm5', name: '实验五：测试与 CI/CD 流水线', tech: 'Vitest + Actions', enrolled: false },
];

export interface CatalogPanelProps {
  hostNotice?: string;
}

function emitMfeEvent(type: string, payload: Record<string, unknown>) {
  window.dispatchEvent(
    new CustomEvent('se3306:mfe-event', {
      detail: {
        source: 'remote-catalog',
        type,
        payload,
        at: new Date().toLocaleTimeString(),
      },
    }),
  );
}

export default function CatalogPanel({ hostNotice }: CatalogPanelProps) {
  const [modules, setModules] = useState<MicroModule[]>(DEFAULT_MODULES);
  const [name, setName] = useState('');
  const [tech, setTech] = useState('Module Federation');
  const [lastHostMsg, setLastHostMsg] = useState(hostNotice ?? '');

  useEffect(() => {
    if (hostNotice) setLastHostMsg(hostNotice);
  }, [hostNotice]);

  useEffect(() => {
    emitMfeEvent('CATALOG_SYNC', {
      total: modules.length,
      enrolled: modules.filter((m) => m.enrolled).length,
    });
  }, [modules]);

  useEffect(() => {
    const onHostBroadcast = (evt: Event) => {
      const detail = (evt as CustomEvent).detail;
      if (detail?.source === 'host' && detail?.type === 'HOST_BROADCAST') {
        setLastHostMsg(String(detail.payload?.message ?? ''));
      }
    };
    window.addEventListener('se3306:mfe-event', onHostBroadcast);
    return () => window.removeEventListener('se3306:mfe-event', onHostBroadcast);
  }, []);

  const toggleEnroll = (id: string) => {
    setModules((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const next = { ...item, enrolled: !item.enrolled };
        emitMfeEvent('MODULE_TOGGLED', { name: next.name, enrolled: next.enrolled });
        return next;
      }),
    );
  };

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const item: MicroModule = {
      id: `m-${Date.now().toString(36)}`,
      name: name.trim(),
      tech: tech.trim() || 'Micro-Frontend',
      enrolled: true,
    };
    setModules((prev) => [item, ...prev]);
    emitMfeEvent('MODULE_ADDED', { name: item.name, tech: item.tech });
    setName('');
  };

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
        borderTop: '4px solid #0f766e',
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
          marginBottom: 12,
          flexWrap: 'wrap',
        }}
      >
        <div>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: '#0f766e',
              background: '#ccfbf1',
              padding: '2px 8px',
              borderRadius: 999,
            }}
          >
            REMOTE A · remoteCatalog/CatalogPanel
          </span>
          <h3 style={{ margin: '6px 0 2px', fontSize: 17, color: '#0f172a' }}>
            课程模块市场（独立构建子应用）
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

      {lastHostMsg && (
        <div
          style={{
            background: '#f0fdfa',
            border: '1px solid #99f6e4',
            color: '#115e59',
            borderRadius: 8,
            padding: '8px 10px',
            fontSize: 13,
            marginBottom: 12,
          }}
        >
          来自基座广播：{lastHostMsg}
        </div>
      )}

      <form
        onSubmit={handleAdd}
        style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}
      >
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="新增远程实验模块名称…"
          style={{
            flex: 1,
            minWidth: 180,
            padding: '8px 10px',
            borderRadius: 8,
            border: '1px solid #cbd5e1',
            fontSize: 13,
          }}
        />
        <input
          value={tech}
          onChange={(e) => setTech(e.target.value)}
          placeholder="技术栈"
          style={{
            width: 140,
            padding: '8px 10px',
            borderRadius: 8,
            border: '1px solid #cbd5e1',
            fontSize: 13,
          }}
        />
        <button
          type="submit"
          style={{
            padding: '8px 14px',
            borderRadius: 8,
            border: 'none',
            background: '#0f766e',
            color: '#fff',
            fontWeight: 600,
            cursor: 'pointer',
            fontSize: 13,
          }}
        >
          发布模块
        </button>
      </form>

      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 8 }}>
        {modules.map((m) => (
          <li
            key={m.id}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 10,
              padding: '10px 12px',
              borderRadius: 8,
              border: '1px solid #e2e8f0',
              background: m.enrolled ? '#f0fdfa' : '#f8fafc',
            }}
          >
            <div>
              <div style={{ fontWeight: 600, fontSize: 14, color: '#0f172a' }}>{m.name}</div>
              <div style={{ fontSize: 12, color: '#64748b' }}>技术栈：{m.tech}</div>
            </div>
            <button
              type="button"
              onClick={() => toggleEnroll(m.id)}
              style={{
                padding: '5px 11px',
                borderRadius: 999,
                border: '1px solid',
                borderColor: m.enrolled ? '#0f766e' : '#cbd5e1',
                background: m.enrolled ? '#0f766e' : '#ffffff',
                color: m.enrolled ? '#ffffff' : '#334155',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {m.enrolled ? '已启用 ✓' : '点击启用'}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
