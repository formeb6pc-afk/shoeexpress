import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import StatsCard from '../components/StatsCard';

export default function AdminDashboard() {
  const { orders, logs } = useApp();
  const navigate = useNavigate();

  const stats = {
    total: orders.length,
    inProgress: orders.filter(o => o.status === 'in_progress').length,
    ready: orders.filter(o => o.status === 'ready').length,
    delivered: orders.filter(o => o.status === 'delivered').length,
  };

  return (
    <div className="page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h1>Admin Panel</h1>
        <span className="badge badge-gold">Admin</span>
      </div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
          <StatsCard label="Total Orders" value={stats.total} color="var(--primary)" />
          <StatsCard label="In Progress" value={stats.inProgress} color="var(--primary-light)" delay={0.05} />
          <StatsCard label="Ready" value={stats.ready} color="var(--success)" delay={0.1} />
          <StatsCard label="Delivered" value={stats.delivered} color="var(--gray-400)" delay={0.15} />
        </div>

        <button className="btn btn-outline" style={{ marginBottom: 12 }} onClick={() => navigate('/admin/workers')}>
          Manage Workers
        </button>
        <button className="btn btn-ghost" onClick={() => navigate('/messages')}>
          View All Messages ({logs.length})
        </button>
      </motion.div>
    </div>
  );
}
