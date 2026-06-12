import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { sendOrderReceived } from '../services/whatsapp';
import PhotoCapture from '../components/PhotoCapture';

export default function NewOrderPage() {
  const { user } = useAuth();
  const { createOrder, addLog } = useApp();
  const navigate = useNavigate();

  const [form, setForm] = useState({ customerName: '', phone: '+965 ', description: '' });
  const [photo, setPhoto] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(null);

  const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!form.customerName.trim()) e.customerName = 'Customer name is required';
    if (!form.phone.trim() || form.phone.trim() === '+965') e.phone = 'Phone number is required';
    if (!form.description.trim()) e.description = 'Description is required';
    if (!photo) e.photo = 'Photo is required';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setSubmitting(true);

    const order = createOrder({
      customerName: form.customerName.trim(),
      phone: form.phone.trim(),
      description: form.description.trim(),
      photo,
      workerId: user.id,
      workerName: user.name,
    });

    const result = await sendOrderReceived(order.phone, order.customerName, order.serial);
    addLog({
      orderId: order.id,
      serial: order.serial,
      customerName: order.customerName,
      phone: order.phone,
      type: 'Order Received',
      message: result.message,
      status: result.success ? 'sent' : 'failed',
    });

    setSubmitting(false);
    setSuccess(order);
  };

  if (success) {
    return (
      <div className="page" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '80dvh', textAlign: 'center' }}>
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 20 }}
        >
          <div style={{
            width: 80, height: 80,
            borderRadius: '50%',
            background: '#DCFCE7',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 20px',
          }}>
            <svg width="40" height="40" fill="none" stroke="var(--success)" strokeWidth="2.5" viewBox="0 0 24 24">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </div>
          <h2 style={{ marginBottom: 8 }}>Order Created</h2>
          <div style={{ color: 'var(--gray-600)', marginBottom: 24 }}>WhatsApp notification sent</div>
          <div className="serial-number" style={{ fontSize: 36, marginBottom: 8 }}>{success.serial}</div>
          <div style={{ color: 'var(--gray-600)', marginBottom: 8, fontWeight: 600 }}>{success.customerName}</div>
          <div style={{ color: 'var(--gray-400)', fontSize: 14, marginBottom: 32 }}>{success.description}</div>
          <button className="btn btn-primary" style={{ maxWidth: 320, margin: '0 auto' }} onClick={() => navigate('/dashboard')}>
            Back to Dashboard
          </button>
          <button className="btn btn-ghost" style={{ maxWidth: 320, margin: '12px auto 0' }} onClick={() => { setSuccess(null); setForm({ customerName: '', phone: '+965 ', description: '' }); setPhoto(null); }}>
            New Order
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-header">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
        </button>
        <h2>New Order</h2>
      </div>

      <motion.form
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="form-group">
          <label>Customer Name</label>
          <input
            type="text"
            placeholder="Full name"
            value={form.customerName}
            onChange={set('customerName')}
          />
          {errors.customerName && <div className="error-text">{errors.customerName}</div>}
        </div>

        <div className="form-group">
          <label>Phone (WhatsApp)</label>
          <input
            type="tel"
            placeholder="+965 XXXX XXXX"
            value={form.phone}
            onChange={set('phone')}
          />
          {errors.phone && <div className="error-text">{errors.phone}</div>}
        </div>

        <div className="form-group">
          <label>Description</label>
          <textarea
            rows={3}
            placeholder="e.g. 2 shoes, 1 bag, 3 shoes + 1 bag"
            value={form.description}
            onChange={set('description')}
            style={{ resize: 'none' }}
          />
          {errors.description && <div className="error-text">{errors.description}</div>}
        </div>

        <div className="form-group">
          <PhotoCapture photo={photo} onPhoto={setPhoto} error={errors.photo} />
        </div>

        <button className="btn btn-primary" type="submit" disabled={submitting} style={{ height: 60, fontSize: 18 }}>
          {submitting ? 'Creating Order...' : 'Create Order'}
        </button>
      </motion.form>
    </div>
  );
}
