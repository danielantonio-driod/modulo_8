# Node & Express API — Módulos 6, 7 y 8

> **Repositorio:** [github.com/danielantonio-driod/modulo_8](https://github.com/danielantonio-driod/modulo_8)

Aplicación web backend desarrollada con **Node.js**, **Express**, **Sequelize** y **SQLite3**. Incluye autenticación JWT, operaciones CRUD completas, subida de archivos con Multer y una API RESTful documentada.

---

## Instalación

```bash
# 1. Clonar el repositorio
git clone https://github.com/danielantonio-driod/modulo_8
cd modulo_8

# 2. Activar el entorno de Node.js aislado (nvm)
#    Si no tenés nvm instalado: https://github.com/nvm-sh/nvm#install--update-script
nvm use          # lee .nvmrc y selecciona Node v22 automáticamente

# 3. Instalar dependencias (quedan en ./node_modules, no en el sistema)
npm install

# 4. Configurar variables de entorno
cp .env.example .env
# Editar .env y cambiar JWT_SECRET por una cadena segura

# 5. Iniciar el servidor
npm run dev      # modo desarrollo (nodemon, recarga automática)
npm start        # modo producción
```

El servidor corre en `http://localhost:3000` por defecto.  
La base de datos SQLite se crea automáticamente en `database/app.db`.

---

## Estructura del proyecto

```
modulo_8/
├── server.js                  # Entry point
├── .env                       # Variables de entorno (no subir a git)
├── .env.example               # Plantilla de variables
├── database/                  # Archivo SQLite generado automáticamente
├── uploads/                   # Archivos subidos
├── logs/                      # Logs de la aplicación (app.log)
├── public/css/style.css       # Estilos de la vista web
└── src/
    ├── config/database.js     # Conexión Sequelize + SQLite
    ├── models/
    │   ├── index.js           # Inicialización y asociaciones
    │   ├── User.js            # Modelo Usuario (rol, avatar, hash de contraseña)
    │   ├── UserProfile.js     # Perfil extendido — relación 1:1 con User
    │   ├── Product.js         # Producto — relación N:1 con User, N:M con Category
    │   └── Category.js        # Categoría — relación N:M con Product
    ├── middlewares/
    │   ├── authMiddleware.js  # Verificación JWT + autorización por rol
    │   ├── uploadMiddleware.js# Multer (imágenes, máx 5 MB)
    │   └── errorMiddleware.js # Manejador global de errores
    ├── services/
    │   ├── authService.js     # Generación y verificación de JWT
    │   └── logService.js      # Persistencia en archivo plano (logs/app.log)
    ├── controllers/
    │   ├── authController.js
    │   ├── userController.js
    │   ├── productController.js
    │   └── categoryController.js
    ├── routes/
    │   ├── index.js
    │   ├── authRoutes.js
    │   ├── userRoutes.js
    │   ├── productRoutes.js
    │   └── categoryRoutes.js
    └── views/index.ejs        # Vista principal con tabla de endpoints
```

---

## Autenticación

La API usa **JSON Web Tokens (JWT)**. Para acceder a rutas protegidas:

1. Obtén un token via `POST /api/auth/register` o `POST /api/auth/login`
2. Incluye el token en el header de cada petición protegida:

```
Authorization: Bearer <tu_token_aquí>
```

---

## Endpoints de la API

### Auth (público)

| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/api/auth/register` | Registrar usuario. Body: `{ name, email, password }` |
| POST | `/api/auth/login` | Login. Body: `{ email, password }`. Devuelve JWT. |

### Usuarios (protegidos)

| Método | Ruta | Acceso | Descripción |
|--------|------|--------|-------------|
| GET | `/api/users` | Admin | Listar todos los usuarios |
| GET | `/api/users/:id` | Autenticado | Obtener usuario por ID |
| PUT | `/api/users/:id` | Propio / Admin | Actualizar nombre o email |
| DELETE | `/api/users/:id` | Admin | Eliminar usuario |
| POST | `/api/users/:id/avatar` | Propio / Admin | Subir avatar (campo: `avatar`) |
| GET | `/api/users/:id/profile` | Autenticado | Ver perfil extendido (1:1) |
| PUT | `/api/users/:id/profile` | Propio / Admin | Actualizar perfil (bio, phone, address) |

### Productos

| Método | Ruta | Acceso | Descripción |
|--------|------|--------|-------------|
| GET | `/api/products` | Público | Listar productos. Filtros: `?search=&minPrice=&maxPrice=&categoryId=&userId=` |
| GET | `/api/products/:id` | Público | Obtener producto por ID |
| POST | `/api/products` | Autenticado | Crear producto. Body: `{ name, price, description?, stock?, categoryIds? }` |
| PUT | `/api/products/:id` | Dueño / Admin | Actualizar producto |
| DELETE | `/api/products/:id` | Dueño / Admin | Eliminar producto |
| POST | `/api/products/:id/image` | Dueño / Admin | Subir imagen (campo: `image`) |

### Categorías

| Método | Ruta | Acceso | Descripción |
|--------|------|--------|-------------|
| GET | `/api/categories` | Público | Listar categorías con sus productos |
| GET | `/api/categories/:id` | Público | Obtener categoría por ID |
| POST | `/api/categories` | Admin | Crear categoría. Body: `{ name, description? }` |
| PUT | `/api/categories/:id` | Admin | Actualizar categoría |
| DELETE | `/api/categories/:id` | Admin | Eliminar categoría |

### Upload general

| Método | Ruta | Acceso | Descripción |
|--------|------|--------|-------------|
| POST | `/api/upload` | Autenticado | Subir archivo (form-data, campo: `file`). Máx 5 MB. Tipos: jpeg, jpg, png, gif, webp |

---

## Relaciones entre entidades

- **User 1:1 UserProfile** — cada usuario tiene un perfil extendido único
- **User 1:N Product** — un usuario puede tener muchos productos
- **Product N:M Category** — un producto puede pertenecer a varias categorías (tabla intermedia `ProductCategory`)

---

## Formato de respuesta

Todas las respuestas siguen este esquema consistente:

```json
{
  "status": "success" | "error",
  "message": "Descripción del resultado",
  "data": { ... } | null
}
```

---

## Crear un usuario administrador

Registra un usuario normal y luego actualiza el campo `role` directamente en la base de datos SQLite (`database/app.db`), o modifica el modelo para que el primer usuario creado sea admin.

---

## Tecnologías

- **Node.js** v18+
- **Express** v4
- **Sequelize** v6 (ORM)
- **SQLite3** (base de datos)
- **bcryptjs** (hash de contraseñas)
- **jsonwebtoken** (autenticación JWT)
- **multer** (subida de archivos)
- **express-validator** (validación de inputs)
- **EJS** (motor de plantillas)
- **morgan** (logs HTTP)
- **nodemon** (recarga automática en desarrollo)
