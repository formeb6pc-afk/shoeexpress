import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import StatsCard from '../components/StatsCard';
import OrderCard from '../components/OrderCard';

export default function Dashboard() {
  const { user } = useAuth();
  const { orders, refreshOrders } = useApp();
  const navigate = useNavigate();

  const myOrders = user.role === 'admin'
    ? orders
    : orders.filter(o => o.workerId === user.id);

  const stats = {
    total: myOrders.length,
    inProgress: myOrders.filter(o => o.status === 'in_progress').length,
    ready: myOrders.filter(o => o.status === 'ready').length,
    delivered: myOrders.filter(o => o.status === 'delivered').length,
  };

  const recent = myOrders.slice(0, 5);

  return (
    <div className="page">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div>
            <h1>Dashboard</h1>
            <div style={{ color: 'var(--gray-600)', fontSize: 14, marginTop: 2 }}>
              Welcome, {user.name}
            </div>
          </div>
          {user.role === 'admin' && (
            <span className="badge badge-gold">Admin</span>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
          <StatsCard label="Total Orders" value={stats.total} color="var(--primary)" delay={0} />
          <StatsCard label="In Progress" value={stats.inProgress} color="var(--primary-light)" delay={0.05} />
          <StatsCard label="Ready" value={stats.ready} color="var(--success)" delay={0.1} />
          <StatsCard label="Delivered" value={stats.delivered} color="var(--gray-400)" delay={0.15} />
        </div>

        <motion.button
          className="btn btn-primary"
          style={{ marginBottom: 24, fontSize: 18, height: 60 }}
          onClick={() => navigate('/new-order')}
          whileTap={{ scale: 0.97 }}
        >
          + New Order
        </motion.button>

        {recent.length > 0 && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3>Recent Orders</h3>
              <button
                onClick={() => navigate('/orders')}
                style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: 600, fontSize: 14, cursor: 'pointer' }}
              >
                View All
              </button>
            </div>
            {recent.map((order, i) => (
              <OrderCard key={order.id} order={order} index={i} onUpdated={refreshOrders} />
            ))}
          </>
        )}

        {myOrders.length === 0 && (
          <div className="empty-state">
            <svg width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
              <rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>
            </svg>
            <div style={{ fontSize: 16, fontWeight: 600, marginTop: 8 }}>No orders yet</div>
            <div style={{ fontSize: 14, marginTop: 4 }}>Tap New Order to get started</div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
