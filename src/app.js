// Crear y configurar la aplicacion Express

import express, { json, urlencoded } from "express"
import joyaRoutes from "./routes/joyaRoutes.js"
import pedidoRoutes from "./routes/pedidoRoutes.js"


const app = express()

app.use(json())
app.use(urlencoded({ extended: true }))

//API REST
app.use("/api", joyaRoutes)
app.use("/api", pedidoRoutes)

//inicializacion
app.get("/", (req, res) => {
    res.status(200).send(
        "Bienvenido a la página de inicio"
    )
})

export default app