// Iniciar el servidor HTTP

import { PORT, NODE_ENV } from "./src/config/config"
import { listen } from "./src/app"

listen(PORT, () => {
    console.log("Servidor iniciador correctamente")
    console.log(`Entorno: ${NODE_ENV}`)
    console.log(`Servidor disponible en http://localhost:${PORT}`)
})