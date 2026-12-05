// Gestionar la creacion, consulta, cancelacion y actualizacion de pedidos

import { pool } from "../database/db.js"
import * as pedidoModel from "../models/pedidoModel.js"
import * as joyaModel from "../models/joyaModel.js"

const ESTADOS_VALIDOS = ["PENDIENTE", "EN FORJA", "LISTO PARA RETIRAR", "CANCELADO"]
const CATEGORIAS_VALIDAS = ["Anillos", "Collares", "Aros", "Pulseras", "Accesorios"]
const MATERIALES_VALIDOS = ["Oro 18k", "Plata 925", "Bronce"]
const PIEDRAS_VALIDAS = ["Sin piedra", "Obsidiana", "Granate", "Esmeralda"]

const TARIFAS_TALLER = {
    preciosBase: {
        "Plata 925": 65000,
        "Oro 18k": 130000,
        "Bronce": 45000
    },
    extraPiedra: {
        "Sin piedra": 0,
        "Obsidiana": 15000,
        "Granate": 22000,
        "Esmeralda": 35000
    },
    extraGrabado: 8000
}

function calcularPresupuestoPersonalizado(material, piedra, grabado) {
    const base = TARIFAS_TALLER.preciosBase[material] || 0
    const adicionalPiedra = TARIFAS_TALLER.extraPiedra[piedra] || 0
    const adicionalGrabado = grabado && grabado.trim() !== "" ? TARIFAS_TALLER.extraGrabado : 0
    return base + adicionalPiedra + adicionalGrabado
}

export async function listarPedidos(usuario) {
    if (usuario.rol === "ADMINISTRADOR") {
        return await pedidoModel.obtenerTodosLosPedidos()
    }
    return await pedidoModel.obtenerPedidosPorUsuario(usuario.id_usuario)
}

export async function registrarPedido(idUsuario, datos) {
    const { tipo_pedido } = datos

    if (tipo_pedido === "PREDISEÑADO") {
        return await registrarPedidoPredisenado(idUsuario, datos)
    }

    if (tipo_pedido === "PERSONALIZADO") {
        return await registrarPedidoPersonalizado(idUsuario, datos)
    }

    throw { status: 400, message: "Tipo de pedido no valido. Debe ser PREDISEÑADO o PERSONALIZADO." }
}

async function registrarPedidoPredisenado(idUsuario, { id_joya, cantidad = 1 }) {
    const unidades = Number(cantidad)
    if (!id_joya || !Number.isInteger(unidades) || unidades <= 0) {
        throw { status: 400, message: "Indique una joya válida y una cantidad mayor a 0." }
    }

    const joya = await joyaModel.obtenerJoyaPorId(id_joya)
    if (!joya) {
        throw { status: 404, message: "La joya seleccionada no existe." }
    }
    if (joya.stock < unidades) {
        throw { status: 400, message: `Stock insuficiente. Solo quedan ${joya.stock} unidades disponibles` }
    }

    const conexion = await pool.getConnection()
    try {
        await conexion.beginTransaction()

        const stockDescontado = await pedidoModel.ajustarStockJoya(id_joya, -unidades, conexion)
        if (!stockDescontado) {
            throw { status: 400, message: "No se pudo reservar el stock solicitado." }
        }

        const subtotal = Number(joya.precio) * unidades
        const pendienteExistente = await pedidoModel.buscarPedidoPredisenadoPendiente(idUsuario, id_joya, conexion)

        let idPedidoFinal
        if (pendienteExistente) {
            const nuevaCantidad = pendienteExistente.cantidad + unidades
            const nuevoTotal = Number(pendienteExistente.precio_total) + subtotal
            await pedidoModel.acumularPedidoPredisenado(pendienteExistente.id_pedido, nuevaCantidad, nuevoTotal, conexion)
            idPedidoFinal = pendienteExistente.id_pedido
        } else {
            idPedidoFinal = await pedidoModel.crearPedidoPredisenado({
                id_usuario: idUsuario,
                id_joya,
                cantidad: unidades,
                precio_total: subtotal
            }, conexion)
        }

        await conexion.commit()
        return await pedidoModel.obtenerPedidoPorId(idPedidoFinal)
    } catch (error) {
        await conexion.rollback()
        throw error
    } finally {
        conexion.release()
    }
}

async function registrarPedidoPersonalizado(idUsuario, { categoria, material, piedra, grabado }) {
    if (!CATEGORIAS_VALIDAS.includes(categoria)) {
        throw { status: 400, message: `Categoría invalida. Permitidas: ${CATEGORIAS_VALIDAS.join(", ")}.` }
    }
    if (!MATERIALES_VALIDOS.includes(material)) {
        throw { status: 400, message: `Material invalido. Permitidos: ${MATERIALES_VALIDOS.join(", ")}.` }
    }
    if (!PIEDRAS_VALIDAS.includes(piedra)) {
        throw { status: 400, message: `Piedra invalida. Permitidas: ${PIEDRAS_VALIDAS.join(", ")}.` }
    }

    const grabadoLimpio = grabado && grabado.trim() !== "" ? grabado.trim() : null
    const precioTotal = calcularPresupuestoPersonalizado(material, piedra, grabadoLimpio)

    const idPedido = await pedidoModel.crearPedidoPersonalizado({
        id_usuario: idUsuario,
        precio_total: precioTotal,
        categoria,
        material,
        piedra,
        grabado: grabadoLimpio
    })

    return await pedidoModel.obtenerPedidoPorId(idPedido)
}

export async function cambiarEstadoPedido(idPedido, nuevoEstado) {
    if (!ESTADOS_VALIDOS.includes(nuevoEstado)) {
        throw { status: 400, message: `Estado invalido. Permitidos: ${ESTADOS_VALIDOS.join(", ")}.` }
    }

    const pedido = await pedidoModel.obtenerPedidoPorId(idPedido)
    if (!pedido) {
        throw { status: 404, message: "El pedido no existe." }
    }

    if (nuevoEstado === "CANCELADO" && pedido.estado !== "CANCELADO") {
        return await cancelarPedidoConReposicion(pedido)
    }

    await pedidoModel.actualizarEstadoPedido(idPedido, nuevoEstado)
    return await pedidoModel.obtenerPedidoPorId(idPedido)
}

export async function cancelarPedidoUsuario(idPedido, usuario) {
    const pedido = await pedidoModel.obtenerPedidoPorId(idPedido)
    if (!pedido) {
        throw { status: 404, message: "El pedido no existe." }
    }

    if (usuario.rol !== "ADMINISTRADOR" && pedido.id_usuario !== usuario.id_usuario) {
        throw { status: 403, message: "No tenes permisos para cancelar este pedido." }
    }

    if (pedido.estado !== "PENDIENTE") {
        throw { status: 400, message: "Solo se pueden cancelar pedidos que estén en estado PENDIENTE." }
    }

    return await cancelarPedidoConReposicion(pedido)
}

async function cancelarPedidoConReposicion(pedido) {
    const conexion = await pool.getConnection()
    try {
        await conexion.beginTransaction()

        await pedidoModel.actualizarEstadoPedido(pedido.id_pedido, "CANCELADO", conexion)

        if (pedido.tipo_pedido === "PREDISEÑADO" && pedido.id_joya) {
            await pedidoModel.ajustarStockJoya(pedido.id_joya, pedido.cantidad, conexion)
        }

        await conexion.commit()
        return await pedidoModel.obtenerPedidoPorId(pedido.id_pedido)
    } catch (error) {
        await conexion.rollback()
        throw error
    } finally {
        conexion.release()
    }
}