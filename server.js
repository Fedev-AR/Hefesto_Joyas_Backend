// Iniciar el servidor HTTP

const config = require("./src/config/config")
const app = require("./src/app")

app.listen(config.PORT, () => {
    console.log("Servidor iniciador correctamente")
    console.log(`Entorno: ${config.NODE_ENV}`)
    console.log(`Servidor disponible en http://localhost:${config.PORT}`)
})