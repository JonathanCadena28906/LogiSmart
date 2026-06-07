const express = require('express');
const cors = require('cors');
const db = require('./database');

const obtenerHoraColombia = () => {
    const date = new Date();
    const formatter = new Intl.DateTimeFormat('es-CO', {
        timeZone: 'America/Bogota',
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit',
        hour12: false
    });
    const parts = formatter.formatToParts(date);
    const getPart = (type) => parts.find(p => p.type === type).value;
    return `${getPart('year')}-${getPart('month')}-${getPart('day')} ${getPart('hour')}:${getPart('minute')}:${getPart('second')}`;
};

const app = express();
app.use(cors());
app.use(express.json());

// Endpoint para recibir datos del ESP8266
app.post('/api/actualizar', (req, res) => {
    let { rfid, color } = req.body;
    console.log(`\n[POST /api/actualizar] 📥 Petición recibida del ESP8266 - Datos:`, req.body);

    if (!rfid || !color) {
        console.log(`[POST /api/actualizar] ❌ Respuesta 400: Faltan datos (rfid o color)`);
        return res.status(400).json({ error: 'Faltan datos (rfid o color)' });
    }

    // 1. Eliminar espacios del código RFID
    const rfidLimpio = rfid.replace(/\s+/g, '');

    // 2. Determinar la zona y estado según el color
    // color 1 -> Zona Norte (ID 1)
    // color 2 -> Zona Sur (ID 2)
    let zonaId = color === 1 ? 1 : (color === 2 ? 2 : null);

    if (!zonaId) {
        console.log(`[POST /api/actualizar] ❌ Respuesta 400: Color no válido (${color})`);
        return res.status(400).json({ error: 'Color no válido' });
    }

    const nuevoEstado = 'En bodega';

    // 3. Iniciar transacción o ejecutar consultas secuenciales
    db.serialize(() => {
        // Verificar si el pedido ya existe
        db.get(`SELECT estado FROM pedidos WHERE rfid = ?`, [rfidLimpio], (err, row) => {
            if (err) {
                console.error('Error al consultar pedido:', err);
                console.log(`[POST /api/actualizar] ❌ Respuesta 500: Error de base de datos`);
                return res.status(500).json({ error: 'Error de base de datos' });
            }

            if (row) {
                // El pedido ya existe, actualizamos su estado y zona
                const estadoAnterior = row.estado;
                
                db.run(`UPDATE pedidos SET zona_id = ?, estado = ? WHERE rfid = ?`, 
                    [zonaId, nuevoEstado, rfidLimpio], function(err) {
                        if (err) console.error('Error al actualizar pedido:', err);
                        
                        // Insertar en historial
                        db.run(`INSERT INTO historial (pedido_rfid, estado_anterior, estado_nuevo, fecha_actualizacion) VALUES (?, ?, ?, ?)`,
                            [rfidLimpio, estadoAnterior, nuevoEstado, obtenerHoraColombia()]);
                });
            } else {
                // El pedido es nuevo
                db.run(`INSERT INTO pedidos (rfid, zona_id, estado, fecha_registro) VALUES (?, ?, ?, ?)`,
                    [rfidLimpio, zonaId, nuevoEstado, obtenerHoraColombia()], function(err) {
                        if (err) console.error('Error al insertar pedido:', err);
                        
                        // Insertar en historial
                        db.run(`INSERT INTO historial (pedido_rfid, estado_anterior, estado_nuevo, fecha_actualizacion) VALUES (?, ?, ?, ?)`,
                            [rfidLimpio, 'Creado', nuevoEstado, obtenerHoraColombia()]);
                });
            }

            // Incrementar contador
            db.run(`UPDATE contador SET total = total + 1 WHERE id = 1`);

            // Responder éxito (el ESP8266 no espera datos, solo código 200 OK)
            console.log(`[POST /api/actualizar] ✅ Respuesta 200: Actualización exitosa para RFID ${rfidLimpio}`);
            res.status(200).json({ success: true, message: 'Actualización exitosa' });
        });
    });
});

// Endpoint para obtener todos los pedidos (útil para el frontend)
app.get('/api/pedidos', (req, res) => {
    const query = `
        SELECT p.rfid, p.estado, p.fecha_registro, z.nombre as zona, (c.nombre || ' ' || COALESCE(c.apellido, '')) as cliente
        FROM pedidos p
        LEFT JOIN zonas z ON p.zona_id = z.id
        LEFT JOIN clientes c ON p.cliente_id = c.id
        ORDER BY p.fecha_registro DESC
    `;
    db.all(query, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Endpoint para obtener el contador
app.get('/api/contador', (req, res) => {
    db.get(`SELECT total FROM contador WHERE id = 1`, [], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ total: row ? row.total : 0 });
    });
});

// Endpoint para obtener historial de un pedido
app.get('/api/historial/:rfid', (req, res) => {
    db.all(`SELECT * FROM historial WHERE pedido_rfid = ? ORDER BY fecha_actualizacion DESC`, [req.params.rfid], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/historial', (req, res) => {
    const { pedido_rfid, estado_anterior, estado_nuevo, fecha_actualizacion } = req.body;
    db.run(`INSERT INTO historial (pedido_rfid, estado_anterior, estado_nuevo, fecha_actualizacion) VALUES (?, ?, ?, ?)`,
        [pedido_rfid, estado_anterior, estado_nuevo, fecha_actualizacion || obtenerHoraColombia()], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ id: this.lastID, message: 'Evento creado' });
    });
});

app.put('/api/historial/:id', (req, res) => {
    const { estado_anterior, estado_nuevo, fecha_actualizacion } = req.body;
    db.run(`UPDATE historial SET estado_anterior = ?, estado_nuevo = ?, fecha_actualizacion = ? WHERE id = ?`,
        [estado_anterior, estado_nuevo, fecha_actualizacion, req.params.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Evento actualizado' });
    });
});

app.delete('/api/historial/:id', (req, res) => {
    db.run(`DELETE FROM historial WHERE id = ?`, [req.params.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Evento eliminado' });
    });
});

// --- CRUD CLIENTES ---

app.get('/api/clientes', (req, res) => {
    db.all(`SELECT * FROM clientes ORDER BY nombre ASC`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/clientes', (req, res) => {
    const { nombre, apellido, email, telegram_id } = req.body;
    db.run(`INSERT INTO clientes (nombre, apellido, email, telegram_id) VALUES (?, ?, ?, ?)`, 
        [nombre, apellido, email, telegram_id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ id: this.lastID, message: 'Cliente creado' });
    });
});

app.put('/api/clientes/:id', (req, res) => {
    const { nombre, apellido, email, telegram_id } = req.body;
    db.run(`UPDATE clientes SET nombre = ?, apellido = ?, email = ?, telegram_id = ? WHERE id = ?`, 
        [nombre, apellido, email, telegram_id, req.params.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Cliente actualizado' });
    });
});

app.delete('/api/clientes/:id', (req, res) => {
    db.run(`DELETE FROM clientes WHERE id = ?`, [req.params.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        db.run(`UPDATE pedidos SET cliente_id = NULL WHERE cliente_id = ?`, [req.params.id]);
        res.json({ message: 'Cliente eliminado' });
    });
});

// --- CRUD PEDIDOS (Complementos manuales) ---

app.post('/api/pedidos', (req, res) => {
    let { rfid, cliente_id, zona_id, estado } = req.body;
    zona_id = zona_id === '' ? null : zona_id;
    const rfidLimpio = rfid.replace(/\s+/g, '');
    const fecha = obtenerHoraColombia();
    
    db.run(`INSERT INTO pedidos (rfid, cliente_id, zona_id, estado, fecha_registro) VALUES (?, ?, ?, ?, ?)`,
        [rfidLimpio, cliente_id, zona_id, estado, fecha], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            
            db.run(`INSERT INTO historial (pedido_rfid, estado_anterior, estado_nuevo, fecha_actualizacion) VALUES (?, ?, ?, ?)`,
                [rfidLimpio, 'Creado', estado, fecha]);
                
            db.run(`UPDATE contador SET total = total + 1 WHERE id = 1`);
            res.status(201).json({ message: 'Pedido creado manualmente' });
    });
});

app.put('/api/pedidos/:rfid', (req, res) => {
    let { cliente_id, zona_id, estado } = req.body;
    zona_id = zona_id === '' ? null : zona_id;
    const rfid = req.params.rfid;
    const fecha = obtenerHoraColombia();

    db.get(`SELECT estado FROM pedidos WHERE rfid = ?`, [rfid], (err, row) => {
        if (err || !row) return res.status(404).json({ error: 'Pedido no encontrado' });
        
        const estadoAnterior = row.estado;
        
        db.run(`UPDATE pedidos SET cliente_id = ?, zona_id = ?, estado = ? WHERE rfid = ?`,
            [cliente_id, zona_id, estado, rfid], function(err) {
                if (err) return res.status(500).json({ error: err.message });
                
                if (estadoAnterior !== estado) {
                    db.run(`INSERT INTO historial (pedido_rfid, estado_anterior, estado_nuevo, fecha_actualizacion) VALUES (?, ?, ?, ?)`,
                        [rfid, estadoAnterior, estado, fecha]);
                }
                res.json({ message: 'Pedido actualizado' });
        });
    });
});

app.delete('/api/pedidos/:rfid', (req, res) => {
    const rfid = req.params.rfid;
    db.run(`DELETE FROM historial WHERE pedido_rfid = ?`, [rfid], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        db.run(`DELETE FROM pedidos WHERE rfid = ?`, [rfid], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Pedido eliminado' });
        });
    });
});

const PORT = 3000;
const HOST = '172.20.10.2';

app.listen(PORT, HOST, () => {
    console.log(`Servidor backend corriendo en http://${HOST}:${PORT}`);
});
