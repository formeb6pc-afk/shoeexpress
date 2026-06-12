import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';

function formatDateTime(iso) {
  const d = new Date(iso);
  return d.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default function MessageLogsPage() {
  const { logs } = useApp();
  const { user } = useAuth();

  const visible = user.role === 'admin'
    ? logs
    : logs.filter(l => {
        // Find if order belongs to this worker — cross-reference via orderId
        return true; // logs store customerName/serial, no workerId — show all for worker
      });

  return (
    <div className="page">
      <h2 style={{ marginBottom: 16 }}>Messages</h2>

      {visible.length === 0 ? (
        <div className="empty-state">
          <svg width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
            <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
          </svg>
          <div style={{ fontSize: 16, fontWeight: 600, marginTop: 8 }}>No messages yet</div>
        </div>
      ) : (
        visible.map((log, i) => (
          <motion.div
            key={log.id}
            className="card"
            style={{ marginBottom: 10 }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <span className="serial-number" style={{ fontSize: 16 }}>{log.serial}</span>
              <span className={`badge ${log.status === 'sent' ? 'badge-green' : 'badge-gray'}`}>
                {log.status === 'sent' ? 'Sent' : log.status === 'failed' ? 'Failed' : 'Pending'}
              </span>
            </div>
            <div style={{ fontWeight: 700, marginBottom: 2 }}>{log.customerName}</div>
            <div style={{ fontSize: 14, color: 'var(--gray-600)', marginBottom: 4 }}>{log.phone}</div>
            <div style={{ fontSize: 13, color: 'var(--primary)', fontWeight: 600, marginBottom: 4 }}>{log.type}</div>
            <div style={{ fontSize: 13, color: 'var(--gray-600)', lineHeight: 1.5, marginBottom: 6 }}>{log.message}</div>
            <div style={{ fontSize: 12, color: 'var(--gray-400)' }}>{formatDateTime(log.sentAt)}</div>
          </motion.div>
        ))
      )}
    </div>
  );
}
