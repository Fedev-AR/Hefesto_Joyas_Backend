// Iniciar el servidor HTTP

import config from "./src/config/config.js"
import app from "./src/app.js"
import { crearBaseDeDatos, verificarConexion, crearTablas, crearAdministradorProtegido } from "./src/database/db.js"
import { ejecutarSeedInicial } from "./src/database/seed.js"

await crearBaseDeDatos()
await verificarConexion()
await crearTablas()
await crearAdministradorProtegido()
await ejecutarSeedInicial() // inyecciion de datos iniciales

app.listen(config.server.PORT, () => {
    console.log("Servidor iniciado correctamente")
    console.log(`Entorno: ${config.server.NODE_ENV}`)
    console.log(`Servidor disponible en http://localhost:${config.server.PORT}`)
})