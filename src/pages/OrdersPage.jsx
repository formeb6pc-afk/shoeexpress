import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import OrderCard from '../components/OrderCard';
import SearchBar from '../components/SearchBar';

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'ready', label: 'Ready' },
  { key: 'delivered', label: 'Delivered' },
];

export default function OrdersPage() {
  const { user } = useAuth();
  const { orders, refreshOrders } = useApp();
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('all');

  const base = user.role === 'admin' ? orders : orders.filter(o => o.workerId === user.id);

  const filtered = base.filter(o => {
    const matchTab = tab === 'all' || o.status === tab;
    const q = search.toLowerCase();
    const matchSearch = !q ||
      o.customerName.toLowerCase().includes(q) ||
      o.phone.includes(q) ||
      o.serial.toLowerCase().includes(q);
    return matchTab && matchSearch;
  });

  return (
    <div className="page">
      <h2 style={{ marginBottom: 16 }}>Orders</h2>

      <SearchBar
        value={search}
        onChange={setSearch}
        placeholder="Search by name, phone, or serial..."
      />

      <div style={{ display: 'flex', gap: 8, marginBottom: 16, overflowX: 'auto', paddingBottom: 4 }}>
        {TABS.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            style={{
              padding: '8px 16px',
              borderRadius: 20,
              border: 'none',
              fontSize: 14,
              fontWeight: 600,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              background: tab === t.key ? 'var(--primary)' : 'var(--gray-100)',
              color: tab === t.key ? 'var(--white)' : 'var(--gray-600)',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <svg width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <div style={{ fontSize: 16, fontWeight: 600, marginTop: 8 }}>No orders found</div>
        </div>
      ) : (
        filtered.map((order, i) => (
          <OrderCard key={order.id} order={order} index={i} onUpdated={refreshOrders} />
        ))
      )}
    </div>
  );
}
