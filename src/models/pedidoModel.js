// consultas a sql para pedidos

import { pool } from "../database/db.js"

export async function obtenerTodosLosPedidos() {
    const [rows] = await pool.query(`
        SELECT 
            p.id_pedido,
            p.id_usuario,
            u.nombre_completo AS cliente_nombre,
            p.tipo_pedido,
            p.fecha_pedido,
            p.cantidad,
            p.precio_total,
            p.estado,
            p.id_joya,
            j.nombre AS joya_nombre,
            p.categoria,
            p.material,
            p.piedra,
            p.grabado
        FROM pedido p
        INNER JOIN usuario u ON p.id_usuario = u.id_usuario
        LEFT JOIN joya j ON p.id_joya = j.id_joya
        ORDER BY p.fecha_pedido DESC, p.id_pedido DESC
    `)
    return rows
}

export async function obtenerPedidosPorUsuario(idUsuario) {
    const [rows] = await pool.query(`
        SELECT 
            p.id_pedido,
            p.id_usuario,
            u.nombre_completo AS cliente_nombre,
            p.tipo_pedido,
            p.fecha_pedido,
            p.cantidad,
            p.precio_total,
            p.estado,
            p.id_joya,
            j.nombre AS joya_nombre,
            p.categoria,
            p.material,
            p.piedra,
            p.grabado
        FROM pedido p
        INNER JOIN usuario u ON p.id_usuario = u.id_usuario
        LEFT JOIN joya j ON p.id_joya = j.id_joya
        WHERE p.id_usuario = ?
        ORDER BY p.fecha_pedido DESC, p.id_pedido DESC
    `, [idUsuario])
    return rows
}

export async function obtenerPedidoPorId(idPedido, conexion = pool) {
    const [rows] = await conexion.query(`
        SELECT 
            p.*,
            u.nombre_completo AS cliente_nombre,
            j.nombre AS joya_nombre
        FROM pedido p
        INNER JOIN usuario u ON p.id_usuario = u.id_usuario
        LEFT JOIN joya j ON p.id_joya = j.id_joya
        WHERE p.id_pedido = ?
    `, [idPedido])

    return rows.length > 0 ? rows[0] : null
}

export async function buscarPedidoPredisenadoPendiente(idUsuario, idJoya, conexion = pool) {
    const [rows] = await conexion.query(`
        SELECT id_pedido, cantidad, precio_total
        FROM pedido
        WHERE id_usuario = ?
          AND id_joya = ?
          AND tipo_pedido = 'PREDISEÑADO'
          AND estado = 'PENDIENTE'
        LIMIT 1
    `, [idUsuario, idJoya])

    return rows.length > 0 ? rows[0] : null
}

export async function crearPedidoPredisenado({ id_usuario, id_joya, cantidad, precio_total }, conexion = pool) {
    const [result] = await conexion.execute(`
        INSERT INTO pedido (
            id_usuario, tipo_pedido, cantidad, precio_total, estado,
            id_joya, categoria, material, piedra, grabado
        )
        VALUES (?, 'PREDISEÑADO', ?, ?, 'PENDIENTE', ?, NULL, NULL, NULL, NULL)
    `, [id_usuario, cantidad, precio_total, id_joya])

    return result.insertId
}

export async function acumularPedidoPredisenado(idPedido, nuevaCantidad, nuevoTotal, conexion = pool) {
    await conexion.execute(`
        UPDATE pedido
        SET cantidad = ?, precio_total = ?
        WHERE id_pedido = ?
    `, [nuevaCantidad, nuevoTotal, idPedido])
}

export async function crearPedidoPersonalizado({ id_usuario, precio_total, categoria, material, piedra, grabado }, conexion = pool) {
    const [result] = await conexion.execute(`
        INSERT INTO pedido (
            id_usuario, tipo_pedido, cantidad, precio_total, estado,
            id_joya, categoria, material, piedra, grabado
        )
        VALUES (?, 'PERSONALIZADO', 1, ?, 'PENDIENTE', NULL, ?, ?, ?, ?)
    `, [id_usuario, precio_total, categoria, material, piedra, grabado || null])

    return result.insertId
}

export async function actualizarEstadoPedido(idPedido, nuevoEstado, conexion = pool) {
    const [result] = await conexion.execute(`
        UPDATE pedido
        SET estado = ?
        WHERE id_pedido = ?
    `, [nuevoEstado, idPedido])

    return result.affectedRows > 0
}

export async function ajustarStockJoya(idJoya, deltaCantidad, conexion = pool) {
    const [result] = await conexion.execute(`
        UPDATE joya
        SET stock = stock + ?
        WHERE id_joya = ? AND (stock + ?) >= 0
    `, [deltaCantidad, idJoya, deltaCantidad])

    return result.affectedRows > 0
}