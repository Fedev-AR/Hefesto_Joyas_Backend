# Hefesto Joyas — Backend API REST

API REST desarrollada con **Node.js**, **Express** y **MySQL (`mysql2`)** para la gestión del e-commerce y taller de orfebrería **Hefesto Joyas**.

Cuenta con autenticación basada en **JWT (Access Token + Refresh Token)**, encriptación de contraseñas con **bcrypt**, control de acceso por roles (`CLIENTE` y `ADMINISTRADOR`), gestión transaccional de stock en pedidos y carga automática de datos iniciales (*seeding*) al iniciar el servidor.

---

## Tecnologías utilizadas

- **Node.js** & **Express**
- **MySQL** (`mysql2/promise`)
- **JSON Web Tokens (`jsonwebtoken`)** — Autenticación y sesiones
- **bcrypt** — Hash seguro de contraseñas
- **dotenv** — Gestión de variables de entorno
- **cors** — Habilitación de peticiones desde el frontend

---

## Estructura del proyecto

El proyecto sigue una arquitectura modular en capas que separa las responsabilidades de cada componente:

```text
Hefesto_Joyas_Backend/
├── src/
│   ├── config/
│   │   └── config.js                  # Configuración general y variables de entorno
│   ├── controllers/
│   │   ├── authController.js          # Registro, login y perfil
│   │   ├── joyaController.js          # ABM del catálogo de joyas
│   │   ├── pedidoController.js        # Gestión de pedidos y estados
│   │   └── usuarioController.js       # Administración de usuarios
│   ├── database/
│   │   ├── db.js                      # Pool de conexión MySQL y creación de tablas
│   │   └── seed.js                    # Datos iniciales automáticos (joyas, cliente, pedidos)
│   ├── helpers/
│   │   ├── appError.js                # Manejo centralizado de errores
│   │   ├── dateHelper.js              # Formateo de fechas para MySQL
│   │   ├── jwtHelper.js               # Firma y verificación de Access Tokens
│   │   ├── passwordHelper.js          # Hash y comparación con bcrypt
│   │   └── refreshTokenHelper.js      # Utilidades para Refresh Tokens
│   ├── middlewares/
│   │   ├── authMiddleware.js          # Verificación del token JWT (req.usuario)
│   │   ├── errorMiddleware.js         # Captura global de errores HTTP
│   │   └── roleMiddleware.js          # Validación de roles (ADMINISTRADOR / CLIENTE)
│   ├── models/
│   │   ├── joyaModel.js               # Consultas SQL de tabla joya
│   │   ├── pedidoModel.js             # Consultas SQL y transacciones de tabla pedido
│   │   ├── refreshTokenModel.js       # Persistencia de refresh tokens
│   │   └── usuarioModel.js            # Consultas SQL de tabla usuario
│   ├── routes/
│   │   ├── authRoutes.js              # Rutas /api/auth
│   │   ├── joyaRoutes.js              # Rutas /api/joyas
│   │   ├── pedidoRoutes.js            # Rutas /api/pedidos
│   │   └── usuarioRoutes.js           # Rutas /api/usuarios
│   ├── services/
│   │   ├── authService.js             # Lógica de negocio de autenticación
│   │   ├── joyaService.js             # Validaciones y reglas de joyas
│   │   ├── pedidoService.js           # Reglas de stock, presupuestos y transacciones
│   │   └── usuarioService.js          # Reglas de administración de usuarios
│   └── app.js                         # Configuración de Express, CORS y rutas
├── .env                               # Variables de entorno locales (ignorado por Git)
├── .env.example                       # Plantilla de variables de entorno
├── .gitattributes
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
└── server.js                          # Punto de entrada y arranque del servidor
```

---

## Instalación y puesta en marcha

### 1. Requisitos previos
- **Node.js** (v20.6 o superior recomendado)
- **MySQL** en ejecución localmente (XAMPP, MySQL Workbench, etc.)

### 2. Instalar dependencias
Desde la raíz del proyecto, ejecutar:
```bash
npm install
```

### 3. Generar claves secretas para JWT
Ejecutar este comando en la consola (dos veces si se desean claves distintas para `ACCESS` y `REFRESH`):
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 4. Configurar variables de entorno (`.env`)
Crear un archivo `.env` en la raíz del proyecto tomando como base `.env.example` (no subir `.env` al repositorio):
```env
PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=tu_password_mysql
DB_NAME=hefesto_joyas_db

ADMIN_NAME=Administrador Hefesto
ADMIN_EMAIL=admin@hefesto.com
ADMIN_PASSWORD=tu_admin_password

JWT_ACCESS_TOKEN_SECRET=tu_clave_secreta_access
JWT_REFRESH_TOKEN_SECRET=tu_clave_secreta_refresh
```

### 5. Iniciar el servidor
- **Modo desarrollo (con recarga automática):**
  ```bash
  npm run dev
  ```
- **Modo producción / estándar:**
  ```bash
  npm start
  ```

---

## Inicialización automática y datos de prueba (Seed)

Al iniciar el servidor por primera vez, el sistema ejecuta automáticamente:
1. Creación de la base de datos (`hefesto_joyas_db`) y las tablas (`usuario`, `joya`, `pedido`).
2. Creación del usuario `ADMINISTRADOR` protegido utilizando las variables definidas en el archivo `.env`.
3. Inyección idempotente de datos iniciales mediante `src/database/seed.js` (**18 joyas**, **1 cliente de prueba** y **3 pedidos de muestra**). Si las tablas ya contienen registros, el seeder no duplica información ni sobrescribe cambios existentes.

### Credenciales de acceso
| Rol | Correo | Contraseña |
| :--- | :--- | :--- |
| **ADMINISTRADOR** | Configurado en `.env` (`ADMIN_EMAIL`) | Configurado en `.env` (`ADMIN_PASSWORD`) |
| **CLIENTE (prueba)** | `cliente@hefesto.com` | `cliente123` |

---

## Cómo obtener y usar el token JWT (Postman / Cliente HTTP)

1. Hacer una petición **`POST`** a `http://localhost:3000/api/auth/login`.
2. En **Body → raw → JSON**, enviar:
   ```json
   {
     "correo": "tu_admin_email@hefesto.com",
     "contrasena": "tu_admin_password"
   }
   ```
3. De la respuesta JSON, copiar el valor del token JWT que llega dentro de `data`.
4. En cualquier endpoint protegido, ir a la pestaña **Authorization**, seleccionar **`Bearer Token`** y pegar el token (o enviarlo manualmente como header):
   ```http
   Authorization: Bearer <access_token>
   ```

---

## Documentación de Endpoints — API REST

**URL Base:** `http://localhost:3000/api`

### 1. Autenticación (`/api/auth`)

#### `POST /api/auth/registro` — Registrar un nuevo cliente
- **Acceso:** Público
- **Body (JSON):**
```json
{
  "nombre_completo": "Lucía Fernández",
  "correo": "lucia@hefesto.com",
  "contrasena": "miPassword123"
}
```

#### `POST /api/auth/login` — Iniciar sesión y obtener token
- **Acceso:** Público
- **Body (JSON):**
```json
{
  "correo": "tu_admin_email@hefesto.com",
  "contrasena": "tu_admin_password"
}
```
- **Respuesta (`200 OK`):** Devuelve los datos del usuario y el `token` JWT dentro de `data`.

#### `GET /api/auth/perfil` — Obtener perfil del usuario autenticado
- **Acceso:** Autenticado (`CLIENTE` o `ADMINISTRADOR`)
- **Headers:** `Authorization: Bearer <token>`

---

### 2. Catálogo de Joyas (`/api/joyas`)

- **Valores permitidos (`ENUM`):**
  - `categoria`: `"Anillos"`, `"Collares"`, `"Aros"`, `"Pulseras"`, `"Accesorios"`
  - `material`: `"Oro 18k"`, `"Plata 925"`, `"Bronce"`

#### `GET /api/joyas` — Listar todas las joyas activas
- **Acceso:** Público

#### `GET /api/joyas/:id` — Obtener detalle de una joya por ID
- **Acceso:** Público
- **Ejemplo:** `GET /api/joyas/1`

#### `POST /api/joyas` — Crear una nueva pieza en el catálogo
- **Acceso:** Administrador (`ADMINISTRADOR`)
- **Headers:** `Authorization: Bearer <token>`
- **Body (JSON):**
```json
{
  "nombre": "Anillo Corona Solar",
  "categoria": "Anillos",
  "material": "Oro 18k",
  "precio": 175000,
  "stock": 5,
  "url_imagen": "[https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=600&q=80](https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=600&q=80)",
  "descripcion": "Anillo forjado a mano con relieve solar satinado."
}
```
*(Nota: `url_imagen` y `descripcion` son opcionales; si se omiten, se asignan valores por defecto).*

#### `PUT /api/joyas/:id` — Editar una joya existente
- **Acceso:** Administrador (`ADMINISTRADOR`)
- **Headers:** `Authorization: Bearer <token>`
- **Ejemplo:** `PUT /api/joyas/1`
- **Body (JSON):**
```json
{
  "nombre": "Anillo Corona Solar Edición Taller",
  "categoria": "Anillos",
  "material": "Oro 18k",
  "precio": 182000,
  "stock": 4,
  "url_imagen": "[https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=600&q=80](https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=600&q=80)",
  "descripcion": "Acabado pulido espejo."
}
```

#### `DELETE /api/joyas/:id` — Eliminar una joya (baja lógica)
- **Acceso:** Administrador (`ADMINISTRADOR`)
- **Headers:** `Authorization: Bearer <token>`
- **Ejemplo:** `DELETE /api/joyas/1`

---

### 3. Pedidos y Taller (`/api/pedidos`)

- **Valores permitidos (`ENUM`):**
  - `tipo_pedido`: `"PREDISEÑADO"` | `"PERSONALIZADO"`
  - `estado`: `"PENDIENTE"` | `"EN FORJA"` | `"LISTO PARA RETIRAR"` | `"CANCELADO"`
  - `piedra` (solo personalizados): `"Sin piedra"`, `"Obsidiana"`, `"Granate"`, `"Esmeralda"`

#### `GET /api/pedidos` — Listar pedidos
- **Acceso:** Autenticado (`CLIENTE` ve solo sus pedidos; `ADMINISTRADOR` ve todos los pedidos del taller).
- **Headers:** `Authorization: Bearer <token>`

#### `POST /api/pedidos` — Crear un pedido (Compra de catálogo o Encargo a medida)
- **Acceso:** Autenticado (`CLIENTE` o `ADMINISTRADOR`)
- **Headers:** `Authorization: Bearer <token>`

**Opción A — Pedido Prediseñado (Compra de catálogo):**
*Descuenta stock automáticamente y acumula unidades si ya existe un pedido `PENDIENTE` de la misma pieza para el usuario.*
```json
{
  "tipo_pedido": "PREDISEÑADO",
  "id_joya": 2,
  "cantidad": 1
}
```

**Opción B — Pedido Personalizado (Encargo a medida):**
*Calcula el presupuesto automáticamente en el servidor según material, piedra y grabado.*
```json
{
  "tipo_pedido": "PERSONALIZADO",
  "categoria": "Anillos",
  "material": "Plata 925",
  "piedra": "Obsidiana",
  "grabado": "H&J"
}
```
*(Nota: `grabado` es opcional; si no lleva grabado, omitirlo o enviarlo como `""`).*

#### `PUT /api/pedidos/:id/estado` — Actualizar estado del pedido en taller
- **Acceso:** Administrador (`ADMINISTRADOR`)
- **Headers:** `Authorization: Bearer <token>`
- **Ejemplo:** `PUT /api/pedidos/1/estado`
- **Body (JSON):**
```json
{
  "estado": "EN FORJA"
}
```
*(Si se cambia a `"CANCELADO"` en un pedido prediseñado, se repone automáticamente el stock).*

#### `DELETE /api/pedidos/:id` — Cancelar un pedido pendiente
- **Acceso:** Autenticado (dueño del pedido o `ADMINISTRADOR`; solo permite cancelar pedidos en estado `"PENDIENTE"` y restaura el stock si era prediseñado).
- **Headers:** `Authorization: Bearer <token>`
- **Ejemplo:** `DELETE /api/pedidos/1`

---

### 4. Gestión de Usuarios (`/api/usuarios`)

#### `GET /api/usuarios` — Listar todos los usuarios activos
- **Acceso:** Administrador (`ADMINISTRADOR`)
- **Headers:** `Authorization: Bearer <token>`

#### `POST /api/usuarios` — Crear usuario con rol asignado
- **Acceso:** Administrador (`ADMINISTRADOR`)
- **Headers:** `Authorization: Bearer <token>`
- **Body (JSON):**
```json
{
  "nombre_completo": "Martín Orfebre",
  "correo": "martin@hefesto.com",
  "contrasena": "password123",
  "rol": "ADMINISTRADOR"
}
```

#### `PUT /api/usuarios/:id` — Actualizar datos o rol de un usuario
- **Acceso:** Administrador (`ADMINISTRADOR`)
- **Headers:** `Authorization: Bearer <token>`
- **Body (JSON):**
```json
{
  "rol": "CLIENTE"
}
```

#### `DELETE /api/usuarios/:id` — Desactivar / eliminar usuario
- **Acceso:** Administrador (`ADMINISTRADOR`) — *No permite eliminar al administrador protegido ni la propia cuenta en sesión.*
- **Headers:** `Authorization: Bearer <token>`