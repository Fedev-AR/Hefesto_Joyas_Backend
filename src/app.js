// Crear y configurar la aplicacion Express

const express = require("express")

const app = express()

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.get("/", (req, res) => {
    res.json({
        mensaje: "Hefesto Joyas Backend funcionando correctamente"
    })
})

module.exports = app