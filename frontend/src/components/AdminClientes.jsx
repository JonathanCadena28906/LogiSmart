import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, Plus, Edit2, Trash2, X, Save } from 'lucide-react';

export default function AdminClientes() {
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ id: null, nombre: '', apellido: '', email: '', telegram_id: '' });

  const fetchClientes = async () => {
    setLoading(true);
    try {
      const res = await axios.get('http://172.20.10.2:3000/api/clientes');
      setClientes(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClientes();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (formData.id) {
        await axios.put(`http://172.20.10.2:3000/api/clientes/${formData.id}`, formData);
      } else {
        await axios.post('http://172.20.10.2:3000/api/clientes', formData);
      }
      setShowForm(false);
      fetchClientes();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = (cliente) => {
    setFormData(cliente);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de eliminar este cliente?')) {
      try {
        await axios.delete(`http://172.20.10.2:3000/api/clientes/${id}`);
        fetchClientes();
      } catch (err) {
        console.error(err);
      }
    }
  };

  return (
    <div className="animate-fade-in">
      <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Users color="var(--accent-primary)" /> Gestión de Clientes
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>Administra la base de datos de tus clientes.</p>
        </div>
        {!showForm && (
          <button className="btn-primary" onClick={() => { setFormData({ id: null, nombre: '', apellido: '', email: '', telegram_id: '' }); setShowForm(true); }}>
            <Plus size={18} /> Nuevo Cliente
          </button>
        )}
      </header>

      {showForm && (
        <div className="glass-panel animate-fade-in" style={{ padding: '2rem', marginBottom: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: '600' }}>{formData.id ? 'Editar Cliente' : 'Nuevo Cliente'}</h3>
            <button style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', cursor: 'pointer' }} onClick={() => setShowForm(false)}>
              <X size={20} />
            </button>
          </div>
          <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Nombre</label>
              <input required type="text" className="modern-input" value={formData.nombre} onChange={e => setFormData({...formData, nombre: e.target.value})} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Apellido</label>
              <input required type="text" className="modern-input" value={formData.apellido || ''} onChange={e => setFormData({...formData, apellido: e.target.value})} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Correo Electrónico</label>
              <input type="email" className="modern-input" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Telegram ID (Opcional)</label>
              <input type="text" className="modern-input" value={formData.telegram_id} onChange={e => setFormData({...formData, telegram_id: e.target.value})} />
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <button type="submit" className="btn-primary" style={{ width: '100%' }}>
                <Save size={18} /> Guardar
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="glass-panel" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'rgba(0,0,0,0.2)' }}>
                <th style={{ padding: '1rem 2rem', color: 'var(--text-secondary)', fontWeight: '500' }}>ID</th>
                <th style={{ padding: '1rem 2rem', color: 'var(--text-secondary)', fontWeight: '500' }}>Nombre</th>
                <th style={{ padding: '1rem 2rem', color: 'var(--text-secondary)', fontWeight: '500' }}>Email</th>
                <th style={{ padding: '1rem 2rem', color: 'var(--text-secondary)', fontWeight: '500' }}>Telegram</th>
                <th style={{ padding: '1rem 2rem', color: 'var(--text-secondary)', fontWeight: '500', textAlign: 'right' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5" style={{ padding: '2rem', textAlign: 'center' }}>Cargando...</td></tr>
              ) : clientes.length === 0 ? (
                <tr><td colSpan="5" style={{ padding: '2rem', textAlign: 'center' }}>No hay clientes registrados.</td></tr>
              ) : (
                clientes.map(c => (
                  <tr key={c.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '1rem 2rem', color: 'var(--text-secondary)' }}>#{c.id}</td>
                    <td style={{ padding: '1rem 2rem', fontWeight: '500' }}>{c.nombre} {c.apellido || ''}</td>
                    <td style={{ padding: '1rem 2rem' }}>{c.email || '-'}</td>
                    <td style={{ padding: '1rem 2rem' }}>{c.telegram_id || '-'}</td>
                    <td style={{ padding: '1rem 2rem', textAlign: 'right', display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                      <button onClick={() => handleEdit(c)} className="btn-secondary" style={{ padding: '6px 12px' }}><Edit2 size={16} /></button>
                      <button onClick={() => handleDelete(c.id)} className="btn-secondary" style={{ padding: '6px 12px', color: 'var(--accent-danger)' }}><Trash2 size={16} /></button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
