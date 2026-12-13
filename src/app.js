// Crear y configurar la aplicacion Express

import express, { json, urlencoded } from "express"
import config from "./config/config.js"
import cookieParser from "cookie-parser"
import cors from "cors"

import joyaRoutes from "./routes/joyaRoutes.js"
import pedidoRoutes from "./routes/pedidoRoutes.js"
import authRoutes from "./routes/authRoutes.js"
import usuarioRoutes from "./routes/usuarioRoutes.js"

import { manejarErrores } from "./middlewares/errorMiddleware.js"

const app = express()

app.use(cors(config.cors))
app.use(json())
app.use(urlencoded({ extended: true }))
app.use(cookieParser())

// API REST
app.use("/api/auth", authRoutes)
app.use("/api/usuarios", usuarioRoutes)
app.use("/api/joyas", joyaRoutes)
app.use("/api/pedidos", pedidoRoutes)

// Inicializacion
app.get("/", (req, res) => {
    res.status(200).send(
        "Bienvenido a la página de inicio"
    )
})

app.use(manejarErrores)

export default app