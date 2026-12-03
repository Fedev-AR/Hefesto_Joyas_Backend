// Crear y configurar la aplicacion Express

import express, { json, urlencoded } from "express"

const app = express()

app.use(json())
app.use(urlencoded({ extended: true }))

app.get("/", (req, res) => {
    res.status(200).send(
        "Bienvenido a la página de inicio"
    )
})

export default app