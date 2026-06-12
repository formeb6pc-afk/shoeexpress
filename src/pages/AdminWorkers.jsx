import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

const DEFAULT_USERS_KEY = 'se_users';

function loadUsers() {
  try { return JSON.parse(localStorage.getItem(DEFAULT_USERS_KEY) || '[]'); }
  catch { return []; }
}

function saveUsers(users) {
  localStorage.setItem(DEFAULT_USERS_KEY, JSON.stringify(users));
}

export default function AdminWorkers() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState(loadUsers);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', username: '', password: '' });
  const [error, setError] = useState('');

  const refresh = () => setUsers(loadUsers());

  const toggleActive = (id) => {
    const updated = users.map(u => u.id === id ? { ...u, active: !u.active } : u);
    saveUsers(updated);
    setUsers(updated);
  };

  const handleCreate = (e) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim() || !form.username.trim() || !form.password.trim()) {
      setError('All fields are required');
      return;
    }
    if (users.find(u => u.username === form.username.trim())) {
      setError('Username already exists');
      return;
    }
    const newUser = {
      id: `worker_${Date.now()}`,
      username: form.username.trim(),
      password: form.password.trim(),
      name: form.name.trim(),
      role: 'worker',
      active: true,
    };
    const updated = [...users, newUser];
    saveUsers(updated);
    setUsers(updated);
    setForm({ name: '', username: '', password: '' });
    setShowForm(false);
  };

  const workers = users.filter(u => u.role === 'worker');

  return (
    <div className="page">
      <h2 style={{ marginBottom: 20 }}>Workers</h2>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        {workers.map((w, i) => (
          <motion.div
            key={w.id}
            className="card"
            style={{ marginBottom: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{
                width: 44, height: 44, borderRadius: '50%',
                background: w.active ? 'var(--primary)' : 'var(--gray-200)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: w.active ? 'var(--white)' : 'var(--gray-400)',
                fontWeight: 800, fontSize: 16,
              }}>
                {w.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <div style={{ fontWeight: 700 }}>{w.name}</div>
                <div style={{ color: 'var(--gray-400)', fontSize: 13 }}>@{w.username}</div>
              </div>
            </div>
            <button
              onClick={() => toggleActive(w.id)}
              style={{
                padding: '8px 16px',
                borderRadius: 8,
                border: 'none',
                cursor: 'pointer',
                fontSize: 13,
                fontWeight: 700,
                background: w.active ? '#FEE2E2' : '#DCFCE7',
                color: w.active ? 'var(--danger)' : 'var(--success)',
              }}
            >
              {w.active ? 'Disable' : 'Enable'}
            </button>
          </motion.div>
        ))}

        {!showForm ? (
          <button className="btn btn-primary" style={{ marginTop: 8 }} onClick={() => setShowForm(true)}>
            + Add Worker
          </button>
        ) : (
          <motion.div
            className="card"
            style={{ marginTop: 12 }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h3 style={{ marginBottom: 14 }}>New Worker</h3>
            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label>Name</label>
                <input type="text" placeholder="Full name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
              </div>
              <div className="form-group">
                <label>Username</label>
                <input type="text" autoCapitalize="none" placeholder="username" value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value }))} />
              </div>
              <div className="form-group">
                <label>Password</label>
                <input type="text" placeholder="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
              </div>
              {error && <div className="error-text" style={{ marginBottom: 12 }}>{error}</div>}
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="btn btn-ghost" onClick={() => { setShowForm(false); setError(''); }}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create</button>
              </div>
            </form>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
