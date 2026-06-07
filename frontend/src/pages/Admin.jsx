import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, LayoutDashboard, Package, Users, Settings, Activity } from 'lucide-react';
import AdminClientes from '../components/AdminClientes';
import AdminPedidos from '../components/AdminPedidos';

export default function Admin() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(() => localStorage.getItem('adminActiveTab') || 'dashboard');

  useEffect(() => {
    localStorage.setItem('adminActiveTab', activeTab);
  }, [activeTab]);
  
  // Dashboard states
  const [pedidos, setPedidos] = useState([]);
  const [contador, setContador] = useState(0);

  useEffect(() => {
    if (activeTab === 'dashboard') {
      const fetchData = async () => {
        try {
          const [pedidosRes, contadorRes] = await Promise.all([
            axios.get('http://172.20.10.2:3000/api/pedidos'),
            axios.get('http://172.20.10.2:3000/api/contador')
          ]);
          setPedidos(pedidosRes.data);
          setContador(contadorRes.data.total);
        } catch (err) {
          console.error('Error fetching admin data', err);
        }
      };
      fetchData();
    }
  }, [activeTab]);

  const navItemStyle = (tabId) => ({
    display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', 
    background: activeTab === tabId ? 'rgba(139, 92, 246, 0.1)' : 'transparent', 
    color: activeTab === tabId ? 'var(--accent-primary)' : 'var(--text-secondary)',
    borderRadius: '8px', cursor: 'pointer', fontWeight: activeTab === tabId ? '600' : '500',
    transition: 'all 0.2s'
  });

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }} className="animate-fade-in">
      
      {/* Sidebar */}
      <aside style={{
        width: '260px',
        background: 'var(--bg-secondary)',
        borderRight: '1px solid var(--border-color)',
        padding: '2rem 1.5rem',
        display: 'flex',
        flexDirection: 'column'
      }}>
        <div style={{ marginBottom: '3rem', cursor: 'pointer' }} onClick={() => navigate('/')}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '800' }}>
            Panel <span className="text-gradient">Admin</span>
          </h2>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
          <div style={navItemStyle('dashboard')} onClick={() => setActiveTab('dashboard')}>
            <LayoutDashboard size={20} /> Dashboard
          </div>
          <div style={navItemStyle('pedidos')} onClick={() => setActiveTab('pedidos')}>
            <Package size={20} /> Pedidos
          </div>
          <div style={navItemStyle('clientes')} onClick={() => setActiveTab('clientes')}>
            <Users size={20} /> Clientes
          </div>
        </nav>

        <button className="btn-secondary" onClick={() => navigate('/')} style={{ marginTop: 'auto' }}>
          <ArrowLeft size={18} /> Salir
        </button>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, padding: '2rem 3rem', overflowY: 'auto' }}>
        
        {activeTab === 'dashboard' && (
          <div className="animate-fade-in">
            <header style={{ marginBottom: '3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h1 style={{ fontSize: '2rem', fontWeight: '700', marginBottom: '0.5rem' }}>Visión General</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Resumen de la actividad del sistema de clasificación.</p>
              </div>
            </header>

            {/* Stats Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
              <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                <div style={{ background: 'rgba(16, 185, 129, 0.1)', padding: '1rem', borderRadius: '12px', color: 'var(--accent-success)' }}>
                  <Activity size={28} />
                </div>
                <div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.2rem' }}>Paquetes Procesados</p>
                  <h3 style={{ fontSize: '2rem', fontWeight: '700' }}>{contador}</h3>
                </div>
              </div>

              <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                <div style={{ background: 'rgba(59, 130, 246, 0.1)', padding: '1rem', borderRadius: '12px', color: 'var(--accent-secondary)' }}>
                  <Package size={28} />
                </div>
                <div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.2rem' }}>Total en Base de Datos</p>
                  <h3 style={{ fontSize: '2rem', fontWeight: '700' }}>{pedidos.length}</h3>
                </div>
              </div>
            </div>

            {/* Recent Orders Table */}
            <div className="glass-panel" style={{ overflow: 'hidden' }}>
              <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid var(--border-color)' }}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: '600' }}>Últimos 5 Registros</h3>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ background: 'rgba(0,0,0,0.2)' }}>
                    <th style={{ padding: '1rem 2rem', color: 'var(--text-secondary)', fontWeight: '500' }}>RFID</th>
                    <th style={{ padding: '1rem 2rem', color: 'var(--text-secondary)', fontWeight: '500' }}>Estado</th>
                    <th style={{ padding: '1rem 2rem', color: 'var(--text-secondary)', fontWeight: '500' }}>Zona</th>
                    <th style={{ padding: '1rem 2rem', color: 'var(--text-secondary)', fontWeight: '500' }}>Fecha</th>
                  </tr>
                </thead>
                <tbody>
                  {pedidos.slice(0, 5).map(p => (
                    <tr key={p.rfid} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td style={{ padding: '1rem 2rem', fontFamily: 'monospace' }}>{p.rfid}</td>
                      <td style={{ padding: '1rem 2rem' }}>
                        <span className={`badge ${p.estado.toLowerCase().replace(' ', '')}`}>{p.estado}</span>
                      </td>
                      <td style={{ padding: '1rem 2rem' }}>
                        <span style={{ 
                          color: p.zona === 'Zona Norte' ? 'var(--accent-danger)' : p.zona === 'Zona Sur' ? 'var(--accent-secondary)' : 'inherit',
                          fontWeight: p.zona ? 'bold' : 'normal'
                        }}>
                          {p.zona || 'Sin asignar'}
                        </span>
                      </td>
                      <td style={{ padding: '1rem 2rem', color: 'var(--text-secondary)' }}>
                        {new Date(p.fecha_registro).toLocaleString('es-CO')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'clientes' && <AdminClientes />}
        {activeTab === 'pedidos' && <AdminPedidos />}

      </main>
    </div>
  );
}
