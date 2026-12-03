// Crear y configurar la aplicacion Express

import express, { json, urlencoded } from "express"

const app = express()

app.use(json())
app.use(urlencoded({ extended: true }))

app.get("/", (req, res) => {
    res.json({
        mensaje: "Hefesto Joyas Backend funcionando correctamente"
    })
})

export default app