import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import ConfirmModal from '../components/ConfirmModal';
import { sendOrderReady } from '../services/whatsapp';

const STATUS_LABELS = { in_progress: 'In Progress', ready: 'Ready', delivered: 'Delivered' };
const STATUS_BADGE = { in_progress: 'badge-blue', ready: 'badge-green', delivered: 'badge-gray' };

function formatDateTime(iso) {
  const d = new Date(iso);
  return d.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default function OrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { orders, logs, markReady, markDelivered, addLog, refreshOrders } = useApp();
  const [confirmReady, setConfirmReady] = useState(false);
  const [confirmDelivered, setConfirmDelivered] = useState(false);
  const [photoOpen, setPhotoOpen] = useState(false);

  const order = orders.find(o => o.id === id);

  if (!order) {
    return (
      <div className="page" style={{ textAlign: 'center', paddingTop: 80 }}>
        <div style={{ color: 'var(--gray-400)', fontSize: 16 }}>Order not found</div>
        <button className="btn btn-ghost" style={{ marginTop: 16, maxWidth: 200 }} onClick={() => navigate(-1)}>Go Back</button>
      </div>
    );
  }

  const orderLogs = logs.filter(l => l.orderId === order.id);

  const handleMarkReady = async () => {
    setConfirmReady(false);
    markReady(order.id);
    refreshOrders();
    const result = await sendOrderReady(order.phone, order.customerName, order.serial);
    addLog({
      orderId: order.id,
      serial: order.serial,
      customerName: order.customerName,
      phone: order.phone,
      type: 'Order Ready',
      message: result.message,
      status: result.success ? 'sent' : 'failed',
    });
  };

  const handleMarkDelivered = () => {
    setConfirmDelivered(false);
    markDelivered(order.id);
    refreshOrders();
  };

  const currentOrder = orders.find(o => o.id === id);

  return (
    <div className="page">
      <div className="page-header">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
        </button>
        <h2>Order Detail</h2>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="card" style={{ marginBottom: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div className="serial-number" style={{ fontSize: 30 }}>{currentOrder?.serial || order.serial}</div>
            <span className={`badge ${STATUS_BADGE[currentOrder?.status || order.status]}`}>
              {STATUS_LABELS[currentOrder?.status || order.status]}
            </span>
          </div>

          <div className="divider" />

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
            <Row label="Customer" value={order.customerName} />
            <Row label="Phone" value={order.phone} />
            <Row label="Description" value={order.description} />
            <Row label="Worker" value={order.workerName} />
            <Row label="Received" value={formatDateTime(order.createdAt)} />
          </div>
        </div>

        {order.photo && (
          <div className="card" style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--gray-600)', marginBottom: 8 }}>Photo</div>
            <img
              src={order.photo}
              alt="Order"
              onClick={() => setPhotoOpen(true)}
              style={{ width: '100%', borderRadius: 10, objectFit: 'cover', maxHeight: 260, cursor: 'pointer' }}
            />
          </div>
        )}

        {(currentOrder?.status === 'in_progress' || currentOrder?.status === 'ready') && (
          <div style={{ marginBottom: 12 }}>
            {currentOrder.status === 'in_progress' && (
              <button className="btn btn-success" style={{ height: 60 }} onClick={() => setConfirmReady(true)}>
                Mark Ready
              </button>
            )}
            {currentOrder.status === 'ready' && (
              <button className="btn btn-primary" style={{ height: 60 }} onClick={() => setConfirmDelivered(true)}>
                Mark Delivered
              </button>
            )}
          </div>
        )}

        {orderLogs.length > 0 && (
          <div className="card">
            <div style={{ fontWeight: 700, marginBottom: 12 }}>Messages Sent</div>
            {orderLogs.map(log => (
              <div key={log.id} style={{ marginBottom: 12, paddingBottom: 12, borderBottom: '1px solid var(--gray-200)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--primary)' }}>{log.type}</span>
                  <span className={`badge ${log.status === 'sent' ? 'badge-green' : 'badge-gray'}`} style={{ fontSize: 11 }}>
                    {log.status}
                  </span>
                </div>
                <div style={{ fontSize: 13, color: 'var(--gray-600)', lineHeight: 1.5 }}>{log.message}</div>
                <div style={{ fontSize: 12, color: 'var(--gray-400)', marginTop: 4 }}>{formatDateTime(log.sentAt)}</div>
              </div>
            ))}
          </div>
        )}
      </motion.div>

      <ConfirmModal
        open={confirmReady}
        title="Mark as Ready?"
        message="This will notify the customer that their order is ready for pickup."
        confirmLabel="Mark Ready"
        confirmClass="btn-success"
        onConfirm={handleMarkReady}
        onCancel={() => setConfirmReady(false)}
      />
      <ConfirmModal
        open={confirmDelivered}
        title="Mark as Delivered?"
        message="Confirm the customer has picked up their order."
        confirmLabel="Mark Delivered"
        confirmClass="btn-primary"
        onConfirm={handleMarkDelivered}
        onCancel={() => setConfirmDelivered(false)}
      />

      {photoOpen && (
        <div
          className="overlay"
          style={{ alignItems: 'center', justifyContent: 'center', padding: 16 }}
          onClick={() => setPhotoOpen(false)}
        >
          <img
            src={order.photo}
            alt="Full size"
            style={{ maxWidth: '100%', maxHeight: '90dvh', borderRadius: 12, objectFit: 'contain' }}
          />
        </div>
      )}
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div style={{ display: 'flex', gap: 8 }}>
      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--gray-400)', width: 90, flexShrink: 0 }}>{label}</div>
      <div style={{ fontSize: 15, fontWeight: 500, color: 'var(--dark)', flex: 1 }}>{value}</div>
    </div>
  );
}
