// Gestionar de manera centralizada los errores y devolver las respuestas HTTP correspondientes

import { AppError } from "../helpers/appError.js"

export function manejarErrores(error, req, res, next) {
    if (res.headersSent) {
        return next(error)
    }

    if (error instanceof AppError) {
        return res.status(error.statusCode).json({
            success: false,
            message: error.message
        })
    }

    if (error.type === "entity.parse.failed") {
        return res.status(400).json({
            success: false,
            message: "El formato JSON no es válido."
        })
    }

    console.error(error)

    return res.status(500).json({
        success: false,
        message: "Error interno del servidor."
    })
}