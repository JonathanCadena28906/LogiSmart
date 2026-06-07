import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Package, Plus, Edit2, Trash2, X, Save, History, CheckCircle2 } from 'lucide-react';

export default function AdminPedidos() {
  const [pedidos, setPedidos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ rfid: '', cliente_id: '', zona_id: '', estado: 'Creado' });
  
  // History Modal States
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [selectedPedido, setSelectedPedido] = useState(null);
  const [historial, setHistorial] = useState([]);
  const [editingHistoryId, setEditingHistoryId] = useState(null);
  const [historyFormData, setHistoryFormData] = useState({ estado_anterior: '', estado_nuevo: '', fecha_actualizacion: '' });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [pedidosRes, clientesRes] = await Promise.all([
        axios.get('http://172.20.10.2:3000/api/pedidos'),
        axios.get('http://172.20.10.2:3000/api/clientes')
      ]);
      setPedidos(pedidosRes.data);
      setClientes(clientesRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) {
        await axios.put(`http://172.20.10.2:3000/api/pedidos/${formData.rfid}`, formData);
      } else {
        await axios.post('http://172.20.10.2:3000/api/pedidos', formData);
      }
      setShowForm(false);
      fetchData();
    } catch (err) {
      console.error(err);
      alert('Error al guardar el pedido');
    }
  };

  const handleEdit = (pedido) => {
    const cliente = clientes.find(c => c.nombre === pedido.cliente);
    setFormData({
      rfid: pedido.rfid,
      cliente_id: cliente ? cliente.id : '',
      zona_id: pedido.zona === 'Zona Sur' ? 2 : (pedido.zona === 'Zona Norte' ? 1 : ''),
      estado: pedido.estado
    });
    setIsEditing(true);
    setShowForm(true);
  };

  const handleDelete = async (rfid) => {
    if (window.confirm('¿Estás seguro de eliminar este pedido y todo su historial?')) {
      try {
        await axios.delete(`http://172.20.10.2:3000/api/pedidos/${rfid}`);
        fetchData();
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Historial Functions
  const fetchHistory = async (rfid) => {
    try {
      const res = await axios.get(`http://172.20.10.2:3000/api/historial/${rfid}`);
      setHistorial(res.data);
    } catch(err) { console.error(err); }
  };

  const handleOpenHistory = (pedido) => {
    setSelectedPedido(pedido);
    fetchHistory(pedido.rfid);
    setShowHistoryModal(true);
    setEditingHistoryId(null);
  };

  const handleSaveHistory = async (e) => {
    e.preventDefault();
    try {
      if (editingHistoryId === 'new') {
        await axios.post('http://172.20.10.2:3000/api/historial', { ...historyFormData, pedido_rfid: selectedPedido.rfid });
      } else {
        await axios.put(`http://172.20.10.2:3000/api/historial/${editingHistoryId}`, historyFormData);
      }
      setEditingHistoryId(null);
      fetchHistory(selectedPedido.rfid);
    } catch(err) { console.error(err); }
  };

  const handleDeleteHistory = async (id) => {
    if (window.confirm('¿Eliminar evento del historial?')) {
      try {
        await axios.delete(`http://172.20.10.2:3000/api/historial/${id}`);
        fetchHistory(selectedPedido.rfid);
      } catch(err) { console.error(err); }
    }
  };

  return (
    <div className="animate-fade-in">
      <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Package color="var(--accent-secondary)" /> Gestión de Pedidos
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>Administra los paquetes y reasigna clientes o estados manualmente.</p>
        </div>
        {!showForm && (
          <button className="btn-primary" onClick={() => { 
            setFormData({ rfid: '', cliente_id: '', zona_id: '', estado: 'Creado' }); 
            setIsEditing(false);
            setShowForm(true); 
          }}>
            <Plus size={18} /> Crear Pedido Manual
          </button>
        )}
      </header>

      {showForm && (
        <div className="glass-panel animate-fade-in" style={{ padding: '2rem', marginBottom: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: '600' }}>{isEditing ? 'Editar Pedido' : 'Nuevo Pedido'}</h3>
            <button style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', cursor: 'pointer' }} onClick={() => setShowForm(false)}>
              <X size={20} />
            </button>
          </div>
          <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Código RFID</label>
              <input required type="text" className="modern-input" value={formData.rfid} onChange={e => setFormData({...formData, rfid: e.target.value})} disabled={isEditing} style={{ opacity: isEditing ? 0.5 : 1 }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Asignar a Cliente</label>
              <select className="modern-input" value={formData.cliente_id} onChange={e => setFormData({...formData, cliente_id: e.target.value})}>
                <option value="">-- Sin asignar --</option>
                {clientes.map(c => (
                  <option key={c.id} value={c.id}>{c.nombre} (ID: {c.id})</option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Zona</label>
              <select className="modern-input" value={formData.zona_id} onChange={e => setFormData({...formData, zona_id: e.target.value})}>
                <option value="">-- Sin asignar --</option>
                <option value="1">Zona Norte (1)</option>
                <option value="2">Zona Sur (2)</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Estado</label>
              <select className="modern-input" value={formData.estado} onChange={e => setFormData({...formData, estado: e.target.value})}>
                <option value="Creado">Creado</option>
                <option value="En bodega">En bodega</option>
                <option value="En despacho">En despacho</option>
                <option value="Enviado">Enviado</option>
                <option value="Entregado">Entregado</option>
              </select>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', gridColumn: '1 / -1', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn-primary" style={{ width: '200px' }}>
                <Save size={18} /> {isEditing ? 'Guardar Cambios' : 'Crear Pedido'}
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
                <th style={{ padding: '1rem 2rem', color: 'var(--text-secondary)', fontWeight: '500' }}>RFID</th>
                <th style={{ padding: '1rem 2rem', color: 'var(--text-secondary)', fontWeight: '500' }}>Cliente</th>
                <th style={{ padding: '1rem 2rem', color: 'var(--text-secondary)', fontWeight: '500' }}>Zona</th>
                <th style={{ padding: '1rem 2rem', color: 'var(--text-secondary)', fontWeight: '500' }}>Estado</th>
                <th style={{ padding: '1rem 2rem', color: 'var(--text-secondary)', fontWeight: '500', textAlign: 'right' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5" style={{ padding: '2rem', textAlign: 'center' }}>Cargando...</td></tr>
              ) : pedidos.length === 0 ? (
                <tr><td colSpan="5" style={{ padding: '2rem', textAlign: 'center' }}>No hay pedidos registrados.</td></tr>
              ) : (
                pedidos.map(p => (
                  <tr key={p.rfid} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '1rem 2rem', fontFamily: 'monospace' }}>{p.rfid}</td>
                    <td style={{ padding: '1rem 2rem', fontWeight: '500' }}>{p.cliente || <span style={{color: 'var(--text-secondary)'}}>Sin asignar</span>}</td>
                    <td style={{ padding: '1rem 2rem' }}>
                      <span style={{ 
                        color: p.zona === 'Zona Norte' ? 'var(--accent-danger)' : p.zona === 'Zona Sur' ? 'var(--accent-secondary)' : 'inherit',
                        fontWeight: p.zona ? 'bold' : 'normal'
                      }}>
                        {p.zona || '-'}
                      </span>
                    </td>
                    <td style={{ padding: '1rem 2rem' }}><span className={`badge ${p.estado.toLowerCase().replace(' ', '')}`}>{p.estado}</span></td>
                    <td style={{ padding: '1rem 2rem', textAlign: 'right', display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                      <button onClick={() => handleOpenHistory(p)} className="btn-secondary" style={{ padding: '6px 12px', color: 'var(--accent-secondary)' }} title="Ver Historial"><History size={16} /></button>
                      <button onClick={() => handleEdit(p)} className="btn-secondary" style={{ padding: '6px 12px' }} title="Editar Pedido"><Edit2 size={16} /></button>
                      <button onClick={() => handleDelete(p.rfid)} className="btn-secondary" style={{ padding: '6px 12px', color: 'var(--accent-danger)' }} title="Eliminar Pedido"><Trash2 size={16} /></button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* History Modal */}
      {showHistoryModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' }}>
          <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '700px', maxHeight: '90vh', overflowY: 'auto', padding: '2rem', background: 'var(--bg-secondary)' }}>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: '700' }}>Historial del Pedido: {selectedPedido?.rfid}</h2>
              <button style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', cursor: 'pointer' }} onClick={() => setShowHistoryModal(false)}>
                <X size={24} />
              </button>
            </div>

            <div style={{ marginBottom: '2rem' }}>
              <button className="btn-primary" onClick={() => {
                const now = new Date();
                const pad = (n) => n.toString().padStart(2, '0');
                const isoLocal = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
                setHistoryFormData({ estado_anterior: '', estado_nuevo: 'Creado', fecha_actualizacion: isoLocal });
                setEditingHistoryId('new');
              }}>
                <Plus size={16} /> Añadir Evento
              </button>
            </div>

            {editingHistoryId === 'new' && (
              <form onSubmit={handleSaveHistory} style={{ background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: '150px' }}>
                  <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Estado Anterior</label>
                  <input type="text" className="modern-input" value={historyFormData.estado_anterior} onChange={e => setHistoryFormData({...historyFormData, estado_anterior: e.target.value})} />
                </div>
                <div style={{ flex: 1, minWidth: '150px' }}>
                  <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Estado Nuevo</label>
                  <input required type="text" className="modern-input" value={historyFormData.estado_nuevo} onChange={e => setHistoryFormData({...historyFormData, estado_nuevo: e.target.value})} />
                </div>
                <div style={{ flex: 1, minWidth: '180px' }}>
                  <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Fecha (YYYY-MM-DD HH:MM:SS)</label>
                  <input required type="text" className="modern-input" value={historyFormData.fecha_actualizacion} onChange={e => setHistoryFormData({...historyFormData, fecha_actualizacion: e.target.value})} />
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button type="button" className="btn-secondary" onClick={() => setEditingHistoryId(null)}>Cancelar</button>
                  <button type="submit" className="btn-primary">Guardar</button>
                </div>
              </form>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {historial.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)', textAlign: 'center' }}>No hay eventos en el historial.</p>
              ) : (
                historial.map(h => (
                  <div key={h.id} style={{ background: 'rgba(255,255,255,0.03)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                    
                    {editingHistoryId === h.id ? (
                      <form onSubmit={handleSaveHistory} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
                        <div style={{ flex: 1, minWidth: '120px' }}>
                          <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Anterior</label>
                          <input type="text" className="modern-input" value={historyFormData.estado_anterior} onChange={e => setHistoryFormData({...historyFormData, estado_anterior: e.target.value})} />
                        </div>
                        <div style={{ flex: 1, minWidth: '120px' }}>
                          <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Nuevo</label>
                          <input required type="text" className="modern-input" value={historyFormData.estado_nuevo} onChange={e => setHistoryFormData({...historyFormData, estado_nuevo: e.target.value})} />
                        </div>
                        <div style={{ flex: 1, minWidth: '180px' }}>
                          <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Fecha</label>
                          <input required type="text" className="modern-input" value={historyFormData.fecha_actualizacion} onChange={e => setHistoryFormData({...historyFormData, fecha_actualizacion: e.target.value})} />
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button type="button" className="btn-secondary" onClick={() => setEditingHistoryId(null)} style={{ padding: '8px' }}><X size={16}/></button>
                          <button type="submit" className="btn-primary" style={{ padding: '8px' }}><Save size={16}/></button>
                        </div>
                      </form>
                    ) : (
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <div style={{ marginBottom: '0.5rem' }}>
                            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{h.estado_anterior}</span>
                            <span style={{ margin: '0 8px', color: 'var(--border-color)' }}>➔</span>
                            <strong style={{ color: 'var(--accent-primary)' }}>{h.estado_nuevo}</strong>
                          </div>
                          <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '5px' }}>
                            <CheckCircle2 size={12} /> {h.fecha_actualizacion}
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button className="btn-secondary" style={{ padding: '6px' }} onClick={() => { setEditingHistoryId(h.id); setHistoryFormData({ estado_anterior: h.estado_anterior || '', estado_nuevo: h.estado_nuevo || '', fecha_actualizacion: h.fecha_actualizacion || '' }); }}><Edit2 size={14}/></button>
                          <button className="btn-secondary" style={{ padding: '6px', color: 'var(--accent-danger)' }} onClick={() => handleDeleteHistory(h.id)}><Trash2 size={14}/></button>
                        </div>
                      </div>
                    )}

                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
