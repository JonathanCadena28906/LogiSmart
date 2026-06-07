import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Search, Clock, CheckCircle2, AlertCircle } from 'lucide-react';

export default function Tracking() {
  const navigate = useNavigate();
  const [rfid, setRfid] = useState('');
  const [history, setHistory] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!rfid.trim()) return;

    setLoading(true);
    setError('');
    setHistory(null);

    try {
      const response = await axios.get(`http://172.20.10.2:3000/api/historial/${rfid}`);
      if (response.data.length === 0) {
        setError('No se encontraron registros para este código RFID.');
      } else {
        setHistory(response.data);
      }
    } catch (err) {
      setError('Hubo un error al consultar el servidor.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }} className="animate-fade-in">
      
      {/* Header */}
      <button 
        className="btn-secondary" 
        style={{ marginBottom: '2rem', padding: '8px 16px' }}
        onClick={() => navigate('/')}
      >
        <ArrowLeft size={18} /> Volver
      </button>

      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: '700', marginBottom: '1rem' }}>
          Rastrear <span className="text-gradient">Pedido</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Ingresa el código RFID de tu paquete para conocer su estado.
        </p>
      </div>

      {/* Search Box */}
      <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem' }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '1rem' }}>
          <input 
            type="text" 
            className="modern-input" 
            placeholder="Ej: 2E68AA00"
            value={rfid}
            onChange={(e) => setRfid(e.target.value)}
            style={{ flex: 1 }}
          />
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? <Clock className="animate-spin" /> : <Search size={20} />} 
            Buscar
          </button>
        </form>
      </div>

      {/* Error Message */}
      {error && (
        <div className="glass-panel animate-fade-in" style={{ padding: '1.5rem', borderLeft: '4px solid var(--accent-danger)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <AlertCircle color="var(--accent-danger)" />
          <p>{error}</p>
        </div>
      )}

      {/* Results Timeline */}
      {history && history.length > 0 && (
        <div className="glass-panel animate-fade-in delay-100" style={{ padding: '2rem' }}>
          <h3 style={{ fontSize: '1.5rem', marginBottom: '2rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
            Historial del paquete
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {history.map((event, index) => (
              <div key={event.id} style={{ display: 'flex', gap: '1.5rem', position: 'relative' }}>
                
                {/* Timeline Line */}
                {index !== history.length - 1 && (
                  <div style={{
                    position: 'absolute',
                    left: '11px',
                    top: '24px',
                    bottom: '-24px',
                    width: '2px',
                    background: 'var(--border-color)'
                  }} />
                )}

                {/* Timeline Dot */}
                <div style={{
                  width: '24px',
                  height: '24px',
                  borderRadius: '50%',
                  background: index === 0 ? 'var(--accent-primary)' : 'var(--bg-secondary)',
                  border: `2px solid ${index === 0 ? 'var(--accent-primary)' : 'var(--border-color)'}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 1
                }}>
                  {index === 0 && <CheckCircle2 size={14} color="white" />}
                </div>

                {/* Event Data */}
                <div style={{ flex: 1, paddingBottom: index !== history.length - 1 ? '1.5rem' : '0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                    <span className={`badge ${event.estado_nuevo.toLowerCase()}`}>
                      {event.estado_nuevo}
                    </span>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                      {new Date(event.fecha_actualizacion).toLocaleString('es-CO')}
                    </span>
                  </div>
                  <p style={{ color: 'var(--text-secondary)' }}>
                    El estado cambió de <strong style={{ color: 'var(--text-primary)' }}>{event.estado_anterior}</strong> a <strong style={{ color: 'var(--text-primary)' }}>{event.estado_nuevo}</strong>.
                  </p>
                </div>

              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
