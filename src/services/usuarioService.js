// Gestionar los usuarios y sus roles

import { obtenerUsuarios, obtenerUsuarioPorId, obtenerUsuarioPorIdParaActualizar, actualizarRolUsuario, actualizarEstadoUsuario } from "../models/usuarioModel.js"

import { revocarTokensPorUsuario } from "../models/refreshTokenModel.js"
import { pool } from "../database/db.js"
import { AppError } from "../helpers/appError.js"

export async function listarUsuarios() {
    return await obtenerUsuarios()
}

export async function consultarUsuario(idUsuario) {
    idUsuario = Number(idUsuario)

    if (!Number.isSafeInteger(idUsuario) || idUsuario <= 0) {
        throw new AppError("El ID del usuario no es válido.", 400)
    }

    const usuario = await obtenerUsuarioPorId(idUsuario)

    if (!usuario) {
        throw new AppError("Usuario no encontrado.", 404)
    }

    return usuario
}

export async function cambiarRolUsuario(idUsuario, rol) {
    if (rol !== "CLIENTE" && rol !== "ADMINISTRADOR") {
        throw new AppError("El rol ingresado no es válido.", 400)
    }

    const usuario = await consultarUsuario(idUsuario)

    if (usuario.es_protegido) {
        throw new AppError("No se puede modificar el rol del administrador protegido.", 403)
    }

    if (usuario.rol === rol) {
        throw new AppError("El usuario ya posee el rol indicado.", 409)
    }

    const filasAfectadas = await actualizarRolUsuario(usuario.id_usuario, rol)

    if (filasAfectadas === 0) {
        throw new Error("No se pudo actualizar el rol del usuario.") // NO
    }

    return await obtenerUsuarioPorId(usuario.id_usuario)
}

export async function cambiarEstadoUsuario(idUsuario, activo) {
    if (typeof activo !== "boolean") {
        throw new AppError("El estado ingresado no es válido.", 400)
    }

    idUsuario = Number(idUsuario)

    if (!Number.isSafeInteger(idUsuario) || idUsuario <= 0) {
        throw new AppError("El ID del usuario no es válido.", 400)
    }

    const conexion = await pool.getConnection()
    let transaccionActiva = false

    try {
        await conexion.beginTransaction()
        transaccionActiva = true

        const usuario = await obtenerUsuarioPorIdParaActualizar(idUsuario, conexion)

        if (!usuario) {
            throw new AppError("Usuario no encontrado.", 404)
        }
    
        if (usuario.es_protegido) {
            throw new AppError("No se puede modificar el estado del administrador protegido.", 403)
        }
    
        if (Boolean(usuario.activo) === activo) {
            throw new AppError("El usuario ya posee el estado indicado.", 409)
        }
    
        const filasAfectadas = await actualizarEstadoUsuario(usuario.id_usuario, activo, conexion)
    
        if (filasAfectadas === 0) {
            throw new Error("No se pudo actualizar el estado del usuario.") // NO
        }

        if (!activo) {
            await revocarTokensPorUsuario(usuario.id_usuario, conexion)
        }
    
        const usuarioActualizado = await obtenerUsuarioPorIdParaActualizar(usuario.id_usuario, conexion)

        await conexion.commit()
        transaccionActiva = false

        return usuarioActualizado
    } catch (error) {
        if (transaccionActiva) {
            await conexion.rollback()
        }

        throw error
    } finally {
        conexion.release()
    }
}