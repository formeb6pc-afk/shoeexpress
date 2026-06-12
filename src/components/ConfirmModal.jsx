import { motion, AnimatePresence } from 'framer-motion';

export default function ConfirmModal({ open, title, message, confirmLabel = 'Confirm', confirmClass = 'btn-primary', onConfirm, onCancel }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onCancel}
        >
          <motion.div
            className="card"
            style={{ width: '100%', maxWidth: 440, margin: '0 auto' }}
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }}
            transition={{ type: 'spring', damping: 25 }}
            onClick={e => e.stopPropagation()}
          >
            <h3 style={{ marginBottom: 8 }}>{title}</h3>
            {message && <p style={{ color: 'var(--gray-600)', marginBottom: 20 }}>{message}</p>}
            <div style={{ display: 'flex', gap: 12 }}>
              <button className="btn btn-ghost" onClick={onCancel}>Cancel</button>
              <button className={`btn ${confirmClass}`} onClick={onConfirm}>{confirmLabel}</button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
