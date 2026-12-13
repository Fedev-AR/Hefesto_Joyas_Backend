// Gestionar las solicitudes de registro, inicio y cierre de sesion

import { registrarUsuario, iniciarSesion, renovarSesion, cerrarSesion, obtenerPerfil } from "../services/authService.js"
import config from "../config/config.js"

const cookieOptions = {
    httpOnly: config.refreshToken.cookie.httpOnly,
    secure: config.refreshToken.cookie.secure,
    sameSite: config.refreshToken.cookie.sameSite,
    path: config.refreshToken.cookie.path
}

const cookieMaxAge = config.refreshToken.expiresInDays * 24 * 60 * 60 * 1000

export async function registro(req, res, next) {
    try {
        const { nombre_completo, correo, contrasena } = req.body ?? {}

        const usuario = await registrarUsuario(
            nombre_completo,
            correo,
            contrasena
        )

        return res.status(201).json({
            success: true,
            message: "Usuario registrado correctamente.",
            data: usuario
        })
    } catch (error) {
        next(error)
    }
}

export async function login(req, res, next) {
    try {
        const { correo, contrasena } = req.body ?? {}

        const { token, refreshToken, usuario } = await iniciarSesion(correo, contrasena)

        res.cookie(
            config.refreshToken.cookie.name,
            refreshToken,
            {
                ...cookieOptions,
                maxAge: cookieMaxAge
            }
        )

        res.setHeader("Cache-Control", "no-store")

        return res.status(200).json({
            success: true,
            message: "Sesión iniciada correctamente.",
            data: {
                token,
                usuario
            }
        })
    } catch (error) {
        next(error)
    }
}

export async function refresh(req, res, next) {
    try {
        const refreshToken = req.cookies?.[config.refreshToken.cookie.name]

        const { token, refreshToken: nuevoRefreshToken, usuario } = await renovarSesion(refreshToken)

        res.cookie(
            config.refreshToken.cookie.name,
            nuevoRefreshToken,
            {
                ...cookieOptions,
                maxAge: cookieMaxAge
            }
        )

        res.setHeader("Cache-Control", "no-store")

        return res.status(200).json({
            success: true,
            message: "Sesión renovada correctamente.",
            data: {
                token,
                usuario
            }
        })
    } catch (error) {
        next(error)
    }
}

export async function logout(req, res, next) {
    try {
        const refreshToken = req.cookies?.[config.refreshToken.cookie.name]

        await cerrarSesion(refreshToken)

        res.clearCookie(
            config.refreshToken.cookie.name,
            cookieOptions
        )

        return res.status(200).json({
            success: true,
            message: "Sesión cerrada correctamente."
        })
    } catch (error) {
        next(error)
    }
}

export async function perfil(req, res, next) {
    try {
        const idUsuario = req.usuario.id_usuario

        const usuario = await obtenerPerfil(idUsuario)

        return res.status(200).json({
            success: true,
            message: "Perfil obtenido correctamente.",
            data: usuario
        })
    } catch (error) {
        next(error)
    }
}