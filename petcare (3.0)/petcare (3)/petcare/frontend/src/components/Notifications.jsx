import React, { createContext, useCallback, useContext, useMemo, useState } from "react";

const NotificationsContext = createContext({ notify: (_n) => {} });

export function useNotifications() {
  return useContext(NotificationsContext);
}

export function NotificationsProvider({ children }) {
  const [items, setItems] = useState([]);

  const notify = useCallback((n) => {
    const id = Math.random().toString(36).slice(2);
    const item = { id, title: n.title || 'Notice', message: n.message || '', variant: n.variant || 'info', timeoutMs: n.timeoutMs ?? 5000 };
    setItems((prev) => [...prev, item]);
    if (item.timeoutMs > 0) {
      setTimeout(() => setItems((prev) => prev.filter((x) => x.id !== id)), item.timeoutMs);
    }
  }, []);

  const value = useMemo(() => ({ notify }), [notify]);

  return (
    <NotificationsContext.Provider value={value}>
      {children}
      <div style={{ position: 'fixed', top: 16, right: 16, display: 'flex', flexDirection: 'column', gap: 10, zIndex: 4000 }}>
        {items.map((n) => (
          <div key={n.id} style={{
            width: 320,
            padding: '12px 14px',
            borderRadius: 12,
            boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
            background: n.variant === 'error' ? '#fee2e2' : n.variant === 'warning' ? '#fff7ed' : '#ecfeff',
            border: `1px solid ${n.variant === 'error' ? '#fecaca' : n.variant === 'warning' ? '#fed7aa' : '#a5f3fc'}`
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <strong style={{ color: '#111827' }}>{n.title}</strong>
              <button onClick={() => setItems((x)=>x.filter(i=>i.id!==n.id))} style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#6b7280' }}>✖</button>
            </div>
            <div style={{ color: '#374151', fontSize: 13 }}>{n.message}</div>
          </div>
        ))}
      </div>
    </NotificationsContext.Provider>
  );
}


