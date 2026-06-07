# LogiSmart 📦🤖

LogiSmart es un sistema logístico automatizado e integral que combina hardware y software para la clasificación, gestión y seguimiento de paquetes. Este proyecto integra una banda transportadora inteligente con un panel administrativo y de consulta en tiempo real.

---

## 📂 Estructura del Proyecto

El repositorio está dividido en tres módulos principales:

### 1. `/arduino` (Hardware y Control)
Contiene el código fuente en C++ para el microcontrolador Arduino.
* **Funcionalidad:** Controla la lógica de la banda transportadora. Utiliza un sensor ultrasónico para detectar paquetes, sensores RFID y de color para leer la información de la carga, y servomotores para desviar (clasificar) el paquete según su color.
* **Componentes:** Sensor Ultrasónico (HC-SR04), Módulo RFID (MFRC522), Sensor de Color (TCS3200), Relé y Servomotores.

### 2. `/backend` (Lógica de Negocio y Base de Datos)
API que sirve como puente entre el hardware, la base de datos y la interfaz de usuario.
* **Funcionalidad:** Recepción de datos JSON desde el hardware, gestión del CRUD completo de pedidos y actualización del estado logístico.
* **Base de Datos:** SQLite. Ligera y autoconTenida, ideal para el registro de los pedidos y la gestión de los clientes.
* **Tecnologías:**  Node.js

### 3. `/frontend` (Interfaz de Usuario)
Aplicación web diseñada para dos tipos de usuarios:
* **Administradores:** Permite la gestión del sistema, revisión del inventario, administración de clientes y visualización en vivo de los paquetes procesados por la banda.
* **Clientes:** Interfaz de consulta para rastrear el estado actual de sus pedidos.

---

## 🚀 Instalación y Configuración Local

### Requisitos Previos
* Arduino IDE (para cargar el código a la placa).
* Node.js instalado en el equipo local.
* Navegador Web moderno.

### Pasos de ejecución
1. **Hardware:** Abre la carpeta `/arduino`, carga el archivo `.ino` a tu placa y verifica las conexiones de los pines según las directivas del código.
2. **Backend:** Navega a la carpeta `/backend`, instala las dependencias `npm install` e inicia el servidor. La base de datos SQLite se inicializará automáticamente.
3. **Frontend:** Navega a la carpeta `/frontend` y levanta el entorno de desarrollo (o abre el archivo `index.html` si es un proyecto estático).

---

## 🛠️ Autores y Contribuciones
Desarrollado por [Jonathan Cadena](https://github.com/JonathanCadena28906).