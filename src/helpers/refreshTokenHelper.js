// Gestionar la generacion de refresh tokens

import crypto from "node:crypto"
import config from "../config/config.js"

export function generarRefreshToken() {
    return crypto.randomBytes(32).toString("hex")
}

export function generarTokenHash(token) {
    return crypto.createHash("sha256").update(token).digest("hex")
}

export function generarIdSesion() {
    return crypto.randomUUID()
}

export function generarFechaExpiracion() {
    const fechaExpiracion = new Date(
        Date.now() + config.refreshToken.expiresInDays * 24 * 60 * 60 * 1000
    )

    return fechaExpiracion
}