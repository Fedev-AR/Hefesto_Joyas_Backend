// Verificar que el usuario este autenticado antes de acceder a rutas protegidas

import jwt from "jsonwebtoken"
import config from "../config/config.js"

import { obtenerUsuarioPorId } from "../models/usuarioModel.js"
import { AppError } from "../helpers/appError.js"

export async function autenticarUsuario(req, res, next) {
    const authorization = req.headers.authorization

    if (!authorization) {
        return next(new AppError("Token de autenticación requerido.", 401))
    }

    const [tipo, token, extra] = authorization.split(" ")

    if (tipo.toLowerCase() !== "bearer" || !token || extra !== undefined) {
        return next(new AppError("Formato de autenticación no válido.", 401))
    }

    let payload

    try {
        payload = jwt.verify(token, config.jwt.secret, {
            algorithms: ["HS256"]
        })
    } catch (error) {
        return next(new AppError("Token inválido o expirado.", 401))
    }

    try {
        const idUsuario = payload.id_usuario

        if (!Number.isSafeInteger(idUsuario) || idUsuario < 0) {
            return next(new AppError("Token inválido."), 401)
        }

        const usuario = await obtenerUsuarioPorId(idUsuario)

        if (!usuario) {
            return next(new AppError("Usuario no encontrado."), 401)
        }

        if (!usuario.activo) {
            return next(new AppError("La cuenta se encuentra desactivada."), 403)
        }

        req.usuario = usuario

        return next()
    } catch (error) {
        next(error)
    }
}