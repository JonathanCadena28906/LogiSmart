import React from 'react';
import { useNavigate } from 'react-router-dom';
import { PackageSearch, LayoutDashboard } from 'lucide-react';

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem'
    }} className="animate-fade-in">
      
      <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
        <h1 style={{ fontSize: '3rem', fontWeight: '800', marginBottom: '1rem' }}>
          Sistema de <span className="text-gradient">Control V2</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto' }}>
          Gestión y seguimiento inteligente de paquetería automatizada mediante RFID y visión artificial.
        </p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '2rem',
        width: '100%',
        maxWidth: '900px'
      }}>
        
        {/* Tracking Card */}
        <div 
          className="glass-card delay-100 animate-fade-in"
          style={{ padding: '3rem 2rem', textAlign: 'center', cursor: 'pointer' }}
          onClick={() => navigate('/tracking')}
        >
          <div style={{
            background: 'rgba(139, 92, 246, 0.1)',
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1.5rem auto',
            color: 'var(--accent-primary)'
          }}>
            <PackageSearch size={40} />
          </div>
          <h2 style={{ fontSize: '1.8rem', marginBottom: '1rem' }}>Rastrear Pedido</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
            Consulta el estado y la ubicación actual de tu paquete usando el código RFID.
          </p>
          <button className="btn-primary" style={{ width: '100%' }}>
            Consultar Guía
          </button>
        </div>

        {/* Admin Card */}
        <div 
          className="glass-card delay-200 animate-fade-in"
          style={{ padding: '3rem 2rem', textAlign: 'center', cursor: 'pointer' }}
          onClick={() => navigate('/admin')}
        >
          <div style={{
            background: 'rgba(59, 130, 246, 0.1)',
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1.5rem auto',
            color: 'var(--accent-secondary)'
          }}>
            <LayoutDashboard size={40} />
          </div>
          <h2 style={{ fontSize: '1.8rem', marginBottom: '1rem' }}>Administración</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
            Accede al panel de control para gestionar pedidos, clientes y estadísticas.
          </p>
          <button className="btn-secondary" style={{ width: '100%' }}>
            Acceder al Panel
          </button>
        </div>

      </div>
    </div>
  );
}
