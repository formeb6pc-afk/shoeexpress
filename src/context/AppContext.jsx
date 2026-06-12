import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AppContext = createContext(null);

const getNextSerial = () => {
  const current = parseInt(localStorage.getItem('se_serial') || '0', 10);
  const next = current + 1;
  localStorage.setItem('se_serial', String(next));
  return `SE-${String(next).padStart(4, '0')}`;
};

const loadOrders = () => {
  try {
    return JSON.parse(localStorage.getItem('se_orders') || '[]');
  } catch { return []; }
};

const loadLogs = () => {
  try {
    return JSON.parse(localStorage.getItem('se_logs') || '[]');
  } catch { return []; }
};

export function AppProvider({ children }) {
  const [orders, setOrders] = useState(loadOrders);
  const [logs, setLogs] = useState(loadLogs);

  const saveOrders = (data) => {
    setOrders(data);
    localStorage.setItem('se_orders', JSON.stringify(data));
  };

  const saveLogs = (data) => {
    setLogs(data);
    localStorage.setItem('se_logs', JSON.stringify(data));
  };

  const createOrder = useCallback(({ customerName, phone, description, photo, workerId, workerName }) => {
    const serial = getNextSerial();
    const order = {
      id: crypto.randomUUID(),
      serial,
      customerName,
      phone,
      description,
      photo,
      workerId,
      workerName,
      status: 'in_progress',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const updated = [order, ...loadOrders()];
    saveOrders(updated);
    return order;
  }, []);

  const markReady = useCallback((orderId) => {
    const updated = loadOrders().map(o =>
      o.id === orderId ? { ...o, status: 'ready', updatedAt: new Date().toISOString() } : o
    );
    saveOrders(updated);
    setOrders(updated);
    return updated.find(o => o.id === orderId);
  }, []);

  const markDelivered = useCallback((orderId) => {
    const updated = loadOrders().map(o =>
      o.id === orderId ? { ...o, status: 'delivered', updatedAt: new Date().toISOString() } : o
    );
    saveOrders(updated);
    setOrders(updated);
    return updated.find(o => o.id === orderId);
  }, []);

  const addLog = useCallback((log) => {
    const entry = {
      id: crypto.randomUUID(),
      ...log,
      sentAt: new Date().toISOString(),
      status: 'sent',
    };
    const updated = [entry, ...loadLogs()];
    saveLogs(updated);
    setLogs(updated);
    return entry;
  }, []);

  const refreshOrders = () => setOrders(loadOrders());
  const refreshLogs = () => setLogs(loadLogs());

  return (
    <AppContext.Provider value={{ orders, logs, createOrder, markReady, markDelivered, addLog, refreshOrders, refreshLogs }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
