// Gestionar el acceso a los datos de los refresh tokens

import { pool } from "../database/db.js"

export async function crearRefreshToken(idUsuario, idSesion, tokenHash, fechaExpiracion, conexion = pool) {
    const [resultado] = await conexion.execute(`
        INSERT INTO refresh_token (
            id_usuario,
            id_sesion,
            token_hash,
            fecha_expiracion
        )
        VALUES (?, ?, ?, ?)
    `, [idUsuario, idSesion, tokenHash, fechaExpiracion])

    return resultado.insertId
}

export async function obtenerRefreshTokenPorHash(tokenHash, conexion = pool) {
    const [filas] = await conexion.execute(`
        SELECT *
        FROM refresh_token
        WHERE token_hash = ?
    `, [tokenHash])

    return filas[0] || null
}

export async function obtenerRefreshTokenPorHashParaActualizar(tokenHash, conexion) {
    const [filas] = await conexion.execute(`
        SELECT *
        FROM refresh_token
        WHERE token_hash = ?
        FOR UPDATE
    `, [tokenHash])

    return filas[0] || null
}

export async function revocarRefreshToken(idRefreshToken, conexion = pool) {
    const [resultado] = await conexion.execute(`
        UPDATE refresh_token
        SET fecha_revocacion = CURRENT_TIMESTAMP
        WHERE id_refresh_token = ?
        AND fecha_revocacion IS NULL
    `, [idRefreshToken])

    return resultado.affectedRows
}

export async function revocarTokensPorSesion(idSesion, conexion = pool) {
    const [resultado] = await conexion.execute(`
        UPDATE refresh_token
        SET fecha_revocacion = CURRENT_TIMESTAMP
        WHERE id_sesion = ?
        AND fecha_revocacion IS NULL
    `, [idSesion])

    return resultado.affectedRows
}

export async function revocarTokensPorUsuario(idUsuario, conexion = pool) {
    const [resultado] = await conexion.execute(`
        UPDATE refresh_token
        SET fecha_revocacion = CURRENT_TIMESTAMP
        WHERE id_usuario = ?
        AND fecha_revocacion IS NULL
    `, [idUsuario])

    return resultado.affectedRows
}