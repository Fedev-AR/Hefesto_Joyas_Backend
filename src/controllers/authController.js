// Gestionar las solicitudes de registro, inicio y cierre de sesion

import { registrarUsuario, iniciarSesion, obtenerPerfil } from "../services/authService.js"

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

        const resultado = await iniciarSesion(correo, contrasena)

        return res.status(200).json({
            success: true,
            message: "Sesión iniciada correctamente.",
            data: resultado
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