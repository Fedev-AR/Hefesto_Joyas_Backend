# Hefesto_Joyas_Backend
El backend está desarrollado con **Node.js y Express**.

# Estructura del proyecto
El proyecto sigue una organizacion modular que separa las responsabilidades de cada componente. A continuación, se explica la función de cada carpeta.

- src: Contiene el código fuente principal del backend.

    - config: Contiene la configuración general de la aplicación.

    - controllers: Reciben las solicitudes HTTP, delegan las operaciones a los servicios y devuelven las respuestas, sin lógica de negocio.

    - database: Contiene la conexión a la base de datos, los scripts para crear y modificar sus tablas.

    - helpers: Contiene funciones auxiliares reutilizables en distintas partes de la aplicación.

    - middlewares: Contiene funciones que intervienen en el procesamiento de las solicitudes HTTP, según su configuración.

    - models: Define la estructura y los atributos de las entidades del sistema.

    - routes: Define las rutas de la aplicación y las vincula con los controladores encargados de atender cada solicitud HTTP.

    - services: Contiene la lógica de negocio de la aplicación y aplica las reglas necesarias para realizar las operaciones del sistema.


    ## Documentación de Endpoints — API REST

**URL Base:** `http://localhost:3000/api`  
**Autenticación:** Las rutas protegidas requieren el encabezado HTTP:
```http
Authorization: Bearer <access_token>
```

---

### 1. Autenticación (`/api/auth`)

#### `POST /api/auth/registro` — Registrar un nuevo cliente
* **Acceso:** Público
* **Body (JSON):**
```json
{
  "nombre_completo": "Lucía Fernández",
  "correo": "lucia@hefesto.com",
  "contrasena": "miPassword123"
}
```

#### `POST /api/auth/login` — Iniciar sesión y obtener token
* **Acceso:** Público
* **Body (JSON):**
```json
{
  "correo": "admin@hefesto.com",
  "contrasena": "1234"
}
```
* **Respuesta (`200 OK`):** Devuelve los datos del usuario y el `token` JWT dentro de `data`.

#### `GET /api/auth/perfil` — Obtener perfil del usuario autenticado
* **Acceso:** Autenticado (`CLIENTE` o `ADMINISTRADOR`)
* **Headers:** `Authorization: Bearer <token>`

---

### 2. Catálogo de Joyas (`/api/joyas`)

* **Valores permitidos (`ENUM`):**
  * `categoria`: `"Anillos"`, `"Collares"`, `"Aros"`, `"Pulseras"`, `"Accesorios"`
  * `material`: `"Oro 18k"`, `"Plata 925"`, `"Bronce"`

#### `GET /api/joyas` — Listar todas las joyas activas
* **Acceso:** Público

#### `GET /api/joyas/:id` — Obtener detalle de una joya por ID
* **Acceso:** Público
* **Ejemplo:** `GET /api/joyas/1`

#### `POST /api/joyas` — Crear una nueva pieza en el catálogo
* **Acceso:** Administrador (`ADMINISTRADOR`)
* **Headers:** `Authorization: Bearer <token>`
* **Body (JSON):**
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
* **Acceso:** Administrador (`ADMINISTRADOR`)
* **Headers:** `Authorization: Bearer <token>`
* **Ejemplo:** `PUT /api/joyas/1`
* **Body (JSON):**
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
* **Acceso:** Administrador (`ADMINISTRADOR`)
* **Headers:** `Authorization: Bearer <token>`
* **Ejemplo:** `DELETE /api/joyas/1`

---

### 3. Pedidos y Taller (`/api/pedidos`)

* **Valores permitidos (`ENUM`):**
  * `tipo_pedido`: `"PREDISEÑADO"` | `"PERSONALIZADO"`
  * `estado`: `"PENDIENTE"` | `"EN FORJA"` | `"LISTO PARA RETIRAR"` | `"CANCELADO"`
  * `piedra` (solo personalizados): `"Sin piedra"`, `"Obsidiana"`, `"Granate"`, `"Esmeralda"`

#### `GET /api/pedidos` — Listar pedidos
* **Acceso:** Autenticado (`CLIENTE` ve solo sus pedidos; `ADMINISTRADOR` ve todos los pedidos del taller).
* **Headers:** `Authorization: Bearer <token>`

#### `POST /api/pedidos` — Crear un pedido (Compra de catálogo o Encargo a medida)
* **Acceso:** Autenticado (`CLIENTE` o `ADMINISTRADOR`)
* **Headers:** `Authorization: Bearer <token>`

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
* **Acceso:** Administrador (`ADMINISTRADOR`)
* **Headers:** `Authorization: Bearer <token>`
* **Ejemplo:** `PUT /api/pedidos/1/estado`
* **Body (JSON):**
```json
{
  "estado": "EN FORJA"
}
```
*(Si se cambia a `"CANCELADO"` en un pedido prediseñado, se repone automáticamente el stock).*

#### `DELETE /api/pedidos/:id` — Cancelar un pedido pendiente
* **Acceso:** Autenticado (dueño del pedido o `ADMINISTRADOR`; solo permite cancelar pedidos en estado `"PENDIENTE"` y restaura el stock si era prediseñado).
* **Headers:** `Authorization: Bearer <token>`
* **Ejemplo:** `DELETE /api/pedidos/1`

---

### 4. Gestión de Usuarios (`/api/usuarios`)

#### `GET /api/usuarios` — Listar todos los usuarios activos
* **Acceso:** Administrador (`ADMINISTRADOR`)
* **Headers:** `Authorization: Bearer <token>`

#### `POST /api/usuarios` — Crear usuario con rol asignado
* **Acceso:** Administrador (`ADMINISTRADOR`)
* **Headers:** `Authorization: Bearer <token>`
* **Body (JSON):**
```json
{
  "nombre_completo": "Martín Orfebre",
  "correo": "martin@hefesto.com",
  "contrasena": "password123",
  "rol": "ADMINISTRADOR"
}
```

#### `PUT /api/usuarios/:id` — Actualizar datos o rol de un usuario
* **Acceso:** Administrador (`ADMINISTRADOR`)
* **Headers:** `Authorization: Bearer <token>`
* **Body (JSON):**
```json
{
  "rol": "CLIENTE"
}
```

#### `DELETE /api/usuarios/:id` — Desactivar / eliminar usuario
* **Acceso:** Administrador (`ADMINISTRADOR`) — *No permite eliminar al administrador protegido ni la propia cuenta en sesión.*
* **Headers:** `Authorization: Bearer <token>`