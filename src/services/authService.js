// Gestionar el registro y la autenticacion de usuarios

import { crearUsuario, obtenerUsuarioPorCorreo, obtenerUsuarioPorId, obtenerUsuarioPorIdParaActualizar } from "../models/usuarioModel.js"
import { hashearContrasena, verificarContrasena } from "../helpers/passwordHelper.js"
import { generarAccessToken } from "../helpers/jwtHelper.js"
import { AppError } from "../helpers/appError.js"
import { pool } from "../database/db.js"

import { crearRefreshToken, obtenerRefreshTokenPorHash, obtenerRefreshTokenPorHashParaActualizar, revocarRefreshToken, revocarTokensPorSesion } from "../models/refreshTokenModel.js"
import { generarRefreshToken, generarTokenHash, generarIdSesion, generarFechaExpiracion } from "../helpers/refreshTokenHelper.js"

export async function registrarUsuario(nombreCompleto, correo, contrasena) {
    if (typeof nombreCompleto !== "string" || typeof correo !== "string" || typeof contrasena !== "string") {
        throw new AppError("Los datos ingresados no son válidos.", 400)
    }

    nombreCompleto = nombreCompleto.trim()
    correo = correo.trim().toLowerCase()

    if (!nombreCompleto || !correo || !contrasena.trim()) {
        throw new AppError("Todos los campos son obligatorios.", 400)
    }

    if (nombreCompleto.length > 100) {
        throw new AppError("El nombre no puede superar los 100 carácteres.", 400)
    }

    if (correo.length > 100) {
        throw new AppError("El correo no puede superar los 100 carácteres.", 400)
    }

    const formatoCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!formatoCorreo.test(correo)) {
        throw new AppError("El formato del correo no es válido.", 400)
    }

    if (contrasena.length < 8) {
        throw new AppError("La contraseña debe tener al menos 8 carácteres.", 400)
    }

    if (Buffer.byteLength(contrasena, "utf-8") > 72) {
        throw new AppError("La contraseña supera la longitud permitida.", 400)
    }

    const usuarioExistente = await obtenerUsuarioPorCorreo(correo)

    if (usuarioExistente) {
        throw new AppError("El correo ya se encuentra registrado.", 409)
    }

    const contrasenaHash = await hashearContrasena(contrasena)

    try {
        const idUsuario = await crearUsuario(
            nombreCompleto,
            correo,
            contrasenaHash
        )
    
        return await obtenerUsuarioPorId(idUsuario)
    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            throw new AppError("El correo ya se encuentra registrado.", 409)
        }

        throw error
    }
}

export async function iniciarSesion(correo, contrasena) {
    if (typeof correo !== "string" || typeof contrasena !== "string") {
        throw new AppError("Los datos ingresados no son válidos.", 400)
    }

    correo = correo.trim().toLowerCase()

    if (!correo || !contrasena.trim()) {
        throw new AppError("Todos los campos son obligatorios.", 400)
    }

    if (Buffer.byteLength(contrasena, "utf-8") > 72) {
        throw new AppError("Credenciales incorrectas.", 401)
    }

    const usuario = await obtenerUsuarioPorCorreo(correo)

    if (!usuario) {
        throw new AppError("Credenciales incorrectas.", 401)
    }

    const contrasenaValida = await verificarContrasena(contrasena, usuario.contrasena_hash)

    if (!contrasenaValida) {
        throw new AppError("Credenciales incorrectas.", 401)
    }

    if (!usuario.activo) {
        throw new AppError("La cuenta se encuentra desactivada.", 403)
    }

    const conexion = await pool.getConnection()

    let transaccionActiva = false

    try {
        await conexion.beginTransaction()

        transaccionActiva = true

        const usuarioActual = await obtenerUsuarioPorIdParaActualizar(
            usuario.id_usuario,
            conexion
        )

        if (!usuarioActual) {
            throw new AppError("Usuario no encontrado.", 404)
        }

        if (!usuarioActual.activo) {
            throw new AppError("La cuenta se encuentra desactivada.", 403)
        }

        const token = generarAccessToken({
            id_usuario: usuarioActual.id_usuario
        })

        const refreshToken = generarRefreshToken()
        const tokenHash = generarTokenHash(refreshToken)
        const idSesion = generarIdSesion()
        const fechaExpiracion = generarFechaExpiracion()

        await crearRefreshToken(
            usuarioActual.id_usuario,
            idSesion,
            tokenHash,
            fechaExpiracion,
            conexion
        )

        await conexion.commit()
        transaccionActiva = false

        return {
            token,
            refreshToken,
            usuario: usuarioActual
        }
    } catch (error) {
        if (transaccionActiva) {
            await conexion.rollback()
        }

        throw error
    } finally {
        conexion.release()
    }
}

export async function renovarSesion(refreshToken) {
    if (typeof refreshToken !== "string" || !/^[a-f0-9]{64}$/.test(refreshToken)) {
        throw new AppError("Refresh Token no válido.", 401)
    }

    const tokenHash = generarTokenHash(refreshToken)

    const tokenEncontrado = await obtenerRefreshTokenPorHash(tokenHash)

    if (!tokenEncontrado) {
        throw new AppError("Refresh Token no válido.", 401)
    }

    const conexion = await pool.getConnection()

    let transaccionActiva = false

    try {
        await conexion.beginTransaction()

        transaccionActiva = true

        const usuario = await obtenerUsuarioPorIdParaActualizar(
            tokenEncontrado.id_usuario,
            conexion
        )

        if (!usuario) {
            throw new AppError("Usuario no encontrado.", 404)
        }

        const tokenRegistrado = await obtenerRefreshTokenPorHashParaActualizar(
            tokenHash,
            conexion
        )

        if (!tokenRegistrado) {
            throw new AppError("Refresh Token no válido.", 401)
        }

        if (tokenRegistrado.fecha_revocacion !== null) {
            await revocarTokensPorSesion(
                tokenRegistrado.id_sesion,
                conexion
            )

            await conexion.commit()
            transaccionActiva = false

            throw new AppError("La sesión ha sido revocada.", 401)
        }

        if (new Date(tokenRegistrado.fecha_expiracion).getTime() <= Date.now()) {
            throw new AppError("Refresh Token expirado.", 401)
        }

        if (!usuario.activo) {
            throw new AppError("La cuenta se encuentra desactivada.", 403)
        }

        const filasAfectadas = await revocarRefreshToken(
            tokenRegistrado.id_refresh_token,
            conexion
        )

        if (filasAfectadas !== 1) {
            throw new AppError("No se pudo renovar la sesión.", 401)
        }

        const nuevoRefreshToken = generarRefreshToken()
        const nuevoTokenHash = generarTokenHash(nuevoRefreshToken)
        const fechaExpiracion = generarFechaExpiracion()

        await crearRefreshToken(
            usuario.id_usuario,
            tokenRegistrado.id_sesion,
            nuevoTokenHash,
            fechaExpiracion,
            conexion
        )

        const token = generarAccessToken({
            id_usuario: usuario.id_usuario
        })

        await conexion.commit()
        transaccionActiva = false

        return {
            token,
            refreshToken: nuevoRefreshToken,
            usuario
        }
    } catch (error) {
        if (transaccionActiva) {
            await conexion.rollback()
        }

        throw error
    } finally {
        conexion.release()
    }
}

export async function cerrarSesion(refreshToken) {
    if (typeof refreshToken !== "string" || !/^[a-f0-9]{64}$/.test(refreshToken)) {
        return
    }

    const tokenHash = generarTokenHash(refreshToken)

    const tokenEncontrado = await obtenerRefreshTokenPorHash(tokenHash)

    if (!tokenEncontrado) {
        return
    }

    const conexion = await pool.getConnection()

    let transaccionActiva = false

    try {
        await conexion.beginTransaction()

        transaccionActiva = true

        const usuario = await obtenerUsuarioPorIdParaActualizar(
            tokenEncontrado.id_usuario,
            conexion
        )

        if (!usuario) {
            await conexion.rollback()
            transaccionActiva = false

            return
        }

        const tokenRegistrado = await obtenerRefreshTokenPorHashParaActualizar(
            tokenHash,
            conexion
        )

        if (!tokenRegistrado) {
            await conexion.rollback()
            transaccionActiva = false

            return
        }

        await revocarTokensPorSesion(
            tokenRegistrado.id_sesion,
            conexion
        )

        await conexion.commit()
        transaccionActiva = false
    } catch (error) {
        if (transaccionActiva) {
            await conexion.rollback()
        }

        throw error
    } finally {
        conexion.release()
    }
}

export async function obtenerPerfil(idUsuario) {
    const usuario = await obtenerUsuarioPorId(idUsuario)

    if (!usuario) {
        throw new AppError("Usuario no encontrado.", 404)
    }

    if (!usuario.activo) {
        throw new AppError("La cuenta se encuentra desactivada.", 403)
    }

    return usuario
}