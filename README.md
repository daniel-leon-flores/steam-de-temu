# GameVault — Sistema de Gestión de Videojuegos

## Descripción

GameVault es una aplicación web CRUD desarrollada para gestionar un catálogo de videojuegos. Permite registrar, consultar, editar y eliminar videojuegos con información de nombre, nivel de dificultad, precio y categoría. La interfaz presenta los niveles de dificultad con badges de colores para una lectura rápida y visual.

---

## Tecnologías utilizadas

### Backend
| Tecnología | Versión |
|---|---|
| Python | 3.11+ |
| Django | 4.2 |
| Django REST Framework | 3.15 |
| django-cors-headers | 4.4 |
| mysqlclient | 2.2 |
| python-dotenv | 1.0 |
| MySQL | 8.0+ |

### Frontend
| Tecnología | Versión |
|---|---|
| React | 18 |
| Vite | 5 |
| Bootstrap | 5.3 |
| Bootstrap Icons | 1.11 |
| Axios | 1.7 |

---

## Funcionalidades

- **Listar** todos los videojuegos registrados en una tabla responsiva.
- **Registrar** nuevos videojuegos mediante un modal con validación de formulario.
- **Editar** videojuegos existentes con sus datos pre-cargados en el formulario.
- **Eliminar** videojuegos con confirmación mediante un modal.
- **Badge de dificultad con colores:**
  - Verde (1–3): Fácil
  - Amarillo (4–7): Moderado
  - Rojo (8–10): Difícil
- Diseño completamente **responsivo** con Bootstrap 5.
- Vista previa del badge de dificultad en tiempo real dentro del formulario.
- Manejo de errores de conexión con alertas informativas.

---

## Instrucciones para ejecutar el proyecto

### Prerrequisitos

- Python 3.11 o superior
- Node.js 18 o superior
- MySQL 8.0 o superior
- pip

---

### Backend

1. Abre una terminal y navega a la carpeta `backend/`:
   ```bash
   cd backend
   ```

2. Crea un entorno virtual:
   ```bash
   python -m venv venv
   ```

3. Activa el entorno virtual:
   - **Windows:**
     ```bash
     venv\Scripts\activate
     ```
   - **Linux / macOS:**
     ```bash
     source venv/bin/activate
     ```

4. Instala las dependencias:
   ```bash
   pip install -r requirements.txt
   ```

5. Crea la base de datos en MySQL (si aún no existe):
   ```sql
   CREATE DATABASE videojuegos CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

6. Verifica el archivo `.env` con tus credenciales (ya incluido con los valores por defecto):
   ```env
   SECRET_KEY=...
   DEBUG=True
   DB_HOST=localhost
   DB_PORT=3306
   DB_NAME=videojuegos
   DB_USER=root
   DB_PASSWORD=root
   ```

7. Aplica las migraciones para crear las tablas:
   ```bash
   python manage.py migrate
   ```

8. (Opcional) Crea un superusuario para acceder al panel de administración:
   ```bash
   python manage.py createsuperuser
   ```

9. Inicia el servidor de desarrollo:
   ```bash
   python manage.py runserver
   ```
   El backend quedará disponible en `http://localhost:8000`.

---

### Frontend

1. Abre **otra terminal** y navega a la carpeta `frontend/`:
   ```bash
   cd frontend
   ```

2. Instala las dependencias:
   ```bash
   npm install
   ```

3. Inicia el servidor de desarrollo:
   ```bash
   npm run dev
   ```

4. Abre el navegador en:
   ```
   http://localhost:5173
   ```

---

## Endpoints de la API

| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/api/videojuegos/` | Listar todos los videojuegos |
| POST | `/api/videojuegos/` | Crear un videojuego |
| GET | `/api/videojuegos/{id}/` | Obtener un videojuego |
| PUT | `/api/videojuegos/{id}/` | Actualizar un videojuego |
| DELETE | `/api/videojuegos/{id}/` | Eliminar un videojuego |

---

## Evidencias / Capturas de pantalla

### Registrar videojuego

| Modal de registro | Confirmación (toast) |
|---|---|
| ![Modal de registro](evidences/create/create-modal.png) | ![Toast de registro exitoso](evidences/create/create-action.png) |

### Editar videojuego

| Modal de edición | Confirmación (toast) |
|---|---|
| ![Modal de edición](evidences/update/update-modal.png) | ![Toast de edición exitosa](evidences/update/update-action.png) |

### Eliminar videojuego

| Modal de confirmación | Confirmación (toast) |
|---|---|
| ![Modal de eliminación](evidences/delete/delete-modal.png) | ![Toast de eliminación exitosa](evidences/delete/delete-action.png) |

---

## Uso de Inteligencia Artificial

Este proyecto fue desarrollado con asistencia de **GitHub Copilot (modelo Claude Sonnet 4.6)**.

La IA fue utilizada para:

- Generar la estructura completa del proyecto (backend y frontend).
- Escribir el código del backend: modelos, serializers, vistas y URLs de Django REST Framework.
- Desarrollar el frontend con React: componentes, lógica CRUD, manejo de estado y modales de Bootstrap.
- Configurar la conexión segura a MySQL mediante variables de entorno (`.env`).
- Redactar este archivo `README.md`.

El código fue revisado y validado para garantizar su correcto funcionamiento y la ausencia de vulnerabilidades de seguridad (credenciales fuera del control de versiones, validación en frontend y backend, CORS restringido).
