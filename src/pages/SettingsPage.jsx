import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="page">
      <h2 style={{ marginBottom: 20 }}>Settings</h2>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="card" style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{
              width: 52, height: 52, borderRadius: '50%',
              background: 'var(--primary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--white)', fontSize: 20, fontWeight: 800,
            }}>
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 18 }}>{user.name}</div>
              <div style={{ color: 'var(--gray-400)', fontSize: 14 }}>@{user.username}</div>
              <span className={`badge ${user.role === 'admin' ? 'badge-gold' : 'badge-blue'}`} style={{ marginTop: 4 }}>
                {user.role === 'admin' ? 'Admin' : 'Worker'}
              </span>
            </div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: 16 }}>
          <div style={{ fontWeight: 600, marginBottom: 12, color: 'var(--gray-600)', fontSize: 13 }}>APP INFO</div>
          <InfoRow label="App" value="ShoeExpress" />
          <InfoRow label="Version" value="1.0.0" />
          <InfoRow label="Storage" value="Local (offline)" />
        </div>

        <button className="btn btn-danger" onClick={handleLogout}>
          Sign Out
        </button>
      </motion.div>
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--gray-200)' }}>
      <span style={{ color: 'var(--gray-600)', fontSize: 15 }}>{label}</span>
      <span style={{ fontWeight: 600, fontSize: 15 }}>{value}</span>
    </div>
  );
}
