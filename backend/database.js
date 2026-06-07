const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'distribucion.db');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error conectando a la base de datos:', err.message);
    } else {
        console.log('Conectado a la base de datos SQLite.');
        db.serialize(() => {
            // Tabla Clientes
            db.run(`CREATE TABLE IF NOT EXISTS clientes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                nombre TEXT,
                apellido TEXT,
                email TEXT,
                telegram_id TEXT
            )`);
            
            // Migración automática por si la tabla ya existía sin apellido
            db.run(`ALTER TABLE clientes ADD COLUMN apellido TEXT`, (err) => {
                // Si da error, significa que la columna ya existe, lo cual está bien.
            });

            // Tabla Zonas
            db.run(`CREATE TABLE IF NOT EXISTS zonas (
                id INTEGER PRIMARY KEY,
                nombre TEXT,
                color_id INTEGER
            )`);

            // Insertar zonas por defecto si no existen
            db.run(`INSERT OR IGNORE INTO zonas (id, nombre, color_id) VALUES (1, 'Zona Norte', 1)`); // Rojo
            db.run(`INSERT OR IGNORE INTO zonas (id, nombre, color_id) VALUES (2, 'Zona Sur', 2)`);   // Azul

            // Tabla Pedidos
            db.run(`CREATE TABLE IF NOT EXISTS pedidos (
                rfid TEXT PRIMARY KEY,
                cliente_id INTEGER,
                zona_id INTEGER,
                estado TEXT,
                fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(cliente_id) REFERENCES clientes(id),
                FOREIGN KEY(zona_id) REFERENCES zonas(id)
            )`);

            // Tabla Historial
            db.run(`CREATE TABLE IF NOT EXISTS historial (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                pedido_rfid TEXT,
                estado_anterior TEXT,
                estado_nuevo TEXT,
                fecha_actualizacion DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(pedido_rfid) REFERENCES pedidos(rfid)
            )`);

            // Tabla Contador
            db.run(`CREATE TABLE IF NOT EXISTS contador (
                id INTEGER PRIMARY KEY CHECK (id = 1),
                total INTEGER DEFAULT 0
            )`);
            
            // Inicializar contador si no existe
            db.run(`INSERT OR IGNORE INTO contador (id, total) VALUES (1, 0)`);
        });
    }
});

module.exports = db;
