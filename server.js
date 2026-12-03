// Iniciar el servidor HTTP

import config from "./src/config/config.js"
import app from "./src/app.js"

app.listen(config.server.PORT, () => {
    console.log("Servidor iniciado correctamente")
    console.log(`Entorno: ${config.server.NODE_ENV}`)
    console.log(`Servidor disponible en http://localhost:${config.server.PORT}`)
})