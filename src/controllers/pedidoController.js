// Gestionar las solicitudes de creacion, consulta, cancelacion y actualizacion de pedidos

import * as pedidoService from "../services/pedidoService.js"


function obtenerUsuarioActual(req) {
    if (req.usuario) {
        return req.usuario
    }
    if (req.user) {
        return req.user
    }

    const body = req.body ?? {}
    const query = req.query ?? {}

    return {
        id_usuario: Number(body.id_usuario || query.id_usuario),
        rol: query.rol || body.rol || "ADMINISTRADOR"
    }
}

export async function index(req, res) {
    try {
        const usuario = obtenerUsuarioActual(req)
        const pedidos = await pedidoService.listarPedidos(usuario)
        res.json({ success: true, results: pedidos })
    } catch (error) {
        console.error(error)
        res.status(error.status || 500).json({
            success: false,
            message: error.message || "Error al obtener los pedidos."
        })
    }
}

export async function store(req, res) {
    try {
        const usuario = obtenerUsuarioActual(req)
        if (!usuario.id_usuario) {
            return res.status(401).json({
                success: false,
                message: "Usuario no identificado para registrar el pedido."
            })
        }

        const nuevoPedido = await pedidoService.registrarPedido(usuario.id_usuario, req.body)
        res.status(201).json({
            success: true,
            message: "Pedido registrado correctamente en el taller.",
            result: nuevoPedido
        })
    } catch (error) {
        console.error(error)
        res.status(error.status || 500).json({
            success: false,
            message: error.message || "Error al crear el pedido."
        })
    }
}

export async function updateEstado(req, res) {
    try {
        const { estado } = req.body
        const pedidoActualizado = await pedidoService.cambiarEstadoPedido(req.params.id, estado)
        res.json({
            success: true,
            message: `Estado del pedido #${req.params.id} actualizado a "${estado}".`,
            result: pedidoActualizado
        })
    } catch (error) {
        console.error(error)
        res.status(error.status || 500).json({
            success: false,
            message: error.message || "Error al actualizar el estado del pedido."
        })
    }
}

export async function destroy(req, res) {
    try {
        const usuario = obtenerUsuarioActual(req)
        await pedidoService.cancelarPedidoUsuario(req.params.id, usuario)
        res.json({
            success: true,
            message: "El pedido fue cancelado y el stock fue restaurado."
        })
    } catch (error) {
        console.error(error)
        res.status(error.status || 500).json({
            success: false,
            message: error.message || "Error al cancelar el pedido."
        })
    }
}