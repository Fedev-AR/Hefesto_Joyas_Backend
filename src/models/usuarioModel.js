// Se encarga del acceso a los datos y de ejecutar las consultas SQL.

import { pool } from "../database/db.js"

export async function crearUsuario(nombreCompleto, correo, contrasenaHash) {
    const [resultado] = await pool.execute(`
        INSERT INTO usuario (
            nombre_completo,
            correo,
            contrasena_hash
        )
        VALUES (?, ?, ?)
    `, [nombreCompleto, correo, contrasenaHash])

    return resultado.insertId
}

export async function obtenerUsuarioPorCorreo(correo) {
    const [filas] = await pool.execute(`
        SELECT *
        FROM usuario
        WHERE correo = ?
    `, [correo])

    return filas[0] || null
}

export async function obtenerUsuarioPorId(idUsuario) {
    const [filas] = await pool.execute(`
        SELECT
            id_usuario,
            nombre_completo,
            correo,
            rol,
            es_protegido,
            activo
        FROM usuario
        WHERE id_usuario = ?
    `, [idUsuario])

    return filas[0] || null
}

export async function obtenerUsuarioPorIdParaActualizar(idUsuario, conexion) {
    const [filas] = await conexion.execute(`
        SELECT
            id_usuario,
            nombre_completo,
            correo,
            rol,
            es_protegido,
            activo
        FROM usuario
        WHERE id_usuario = ?
        FOR UPDATE
    `, [idUsuario])

    return filas[0] || null
}

export async function obtenerUsuarios() {
    const [filas] = await pool.execute(`
        SELECT
            id_usuario,
            nombre_completo,
            correo,
            rol,
            es_protegido,
            activo
        FROM usuario
        ORDER BY id_usuario ASC
    `)

    return filas
}

export async function actualizarRolUsuario(idUsuario, rol) {
    const [resultado] = await pool.execute(`
        UPDATE usuario
        SET rol = ?
        WHERE id_usuario = ?
        AND es_protegido = FALSE
    `, [rol, idUsuario])

    return resultado.affectedRows
}

export async function actualizarEstadoUsuario(idUsuario, activo, conexion = pool) {
    const [resultado] = await conexion.execute(`
        UPDATE usuario
        SET activo = ?
        WHERE id_usuario = ?
        AND es_protegido = FALSE
    `, [activo, idUsuario])

    return resultado.affectedRows
}