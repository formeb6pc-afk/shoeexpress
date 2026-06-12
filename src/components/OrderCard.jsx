import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import ConfirmModal from './ConfirmModal';
import { useApp } from '../context/AppContext';
import { sendOrderReady } from '../services/whatsapp';

const STATUS_LABELS = { in_progress: 'In Progress', ready: 'Ready', delivered: 'Delivered' };
const STATUS_BADGE = { in_progress: 'badge-blue', ready: 'badge-green', delivered: 'badge-gray' };

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export default function OrderCard({ order, index = 0, onUpdated }) {
  const navigate = useNavigate();
  const { markReady, markDelivered, addLog } = useApp();
  const [confirmReady, setConfirmReady] = useState(false);
  const [confirmDelivered, setConfirmDelivered] = useState(false);
  const [photoOpen, setPhotoOpen] = useState(false);

  const handleMarkReady = async () => {
    setConfirmReady(false);
    const updated = markReady(order.id);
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
    onUpdated && onUpdated();
  };

  const handleMarkDelivered = () => {
    setConfirmDelivered(false);
    markDelivered(order.id);
    onUpdated && onUpdated();
  };

  return (
    <>
      <motion.div
        className="card"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.05, duration: 0.25 }}
        style={{ marginBottom: 12, cursor: 'pointer' }}
        onClick={() => navigate(`/orders/${order.id}`)}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
          <div className="serial-number">{order.serial}</div>
          <span className={`badge ${STATUS_BADGE[order.status]}`}>
            {STATUS_LABELS[order.status]}
          </span>
        </div>

        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
          {order.photo && (
            <img
              src={order.photo}
              alt="Order"
              onClick={e => { e.stopPropagation(); setPhotoOpen(true); }}
              style={{
                width: 64,
                height: 64,
                objectFit: 'cover',
                borderRadius: 8,
                flexShrink: 0,
                border: '2px solid var(--gray-200)',
              }}
            />
          )}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 2 }}>{order.customerName}</div>
            <div style={{ color: 'var(--gray-600)', fontSize: 14 }}>{order.phone}</div>
            <div style={{ color: 'var(--gray-600)', fontSize: 14, marginTop: 2 }}>{order.description}</div>
            <div style={{ color: 'var(--gray-400)', fontSize: 12, marginTop: 4 }}>{formatDate(order.createdAt)}</div>
          </div>
        </div>

        {(order.status === 'in_progress' || order.status === 'ready') && (
          <div style={{ display: 'flex', gap: 8, marginTop: 12 }} onClick={e => e.stopPropagation()}>
            {order.status === 'in_progress' && (
              <button className="btn btn-success btn-sm" style={{ flex: 1 }} onClick={() => setConfirmReady(true)}>
                Mark Ready
              </button>
            )}
            {order.status === 'ready' && (
              <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => setConfirmDelivered(true)}>
                Mark Delivered
              </button>
            )}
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
    </>
  );
}
