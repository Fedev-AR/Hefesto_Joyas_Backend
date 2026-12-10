// Gestionar las solicitudes relacionadas con los usuarios y sus roles

import { listarUsuarios, consultarUsuario, cambiarRolUsuario, cambiarEstadoUsuario } from "../services/usuarioService.js"

export async function listar(req, res, next) {
    try {
        const usuarios = await listarUsuarios()

        return res.status(200).json({
            success: true,
            message: "Usuarios obtenidos correctamente.",
            data: usuarios
        })
    } catch (error) {
        next(error)
    }
}

export async function consultar(req, res, next) {
    try {
        const { id } = req.params

        const usuario = await consultarUsuario(id)

        return res.status(200).json({
            success: true,
            message: "Usuario obtenido correctamente.",
            data: usuario
        })
    } catch (error) {
        next(error)
    }
}

export async function cambiarRol(req, res, next) {
    try {
        const { id } = req.params
        const { rol } = req.body ?? {}

        const usuario = await cambiarRolUsuario(id, rol)

        return res.status(200).json({
            success: true,
            message: "Rol del usuario actualizado correctamente.",
            data: usuario
        })
    } catch (error) {
        next(error)
    }
}

export async function cambiarEstado(req, res, next) {
    try {
        const { id } = req.params
        const { activo } = req.body ?? {}

        const usuario = await cambiarEstadoUsuario(id, activo)

        return res.status(200).json({
            success: true,
            message: "Estado del usuario actualizado correctamente.",
            data: usuario
        })
    } catch (error) {
        next(error)
    }
}