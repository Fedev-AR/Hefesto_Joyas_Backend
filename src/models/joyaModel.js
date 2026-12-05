//resuelve las consultas SQL de joyas
import { pool } from "../database/db.js"

export async function obtenerTodasLasJoyas() {
    const [rows] = await pool.query(`
        SELECT id_joya, nombre, categoria, material, precio, stock, url_imagen, descripcion
        FROM joya
        WHERE activo = TRUE
        ORDER BY id_joya DESC
    `)
    return rows
}

export async function obtenerJoyaPorId(idJoya) {
    const [rows] = await pool.query(`
        SELECT id_joya, nombre, categoria, material, precio, stock, url_imagen, descripcion
        FROM joya
        WHERE id_joya = ? AND activo = TRUE
    `, [idJoya])

    return rows.length > 0 ? rows[0] : null
}

export async function crearJoya({ nombre, categoria, material, precio, stock, url_imagen, descripcion }) {
    const [result] = await pool.execute(`
        INSERT INTO joya (nombre, categoria, material, precio, stock, url_imagen, descripcion, activo)
        VALUES (?, ?, ?, ?, ?, ?, ?, TRUE)
    `, [nombre, categoria, material, precio, stock, url_imagen || null, descripcion])

    return result.insertId
}

export async function actualizarJoya(idJoya, { nombre, categoria, material, precio, stock, url_imagen, descripcion }) {
    const [result] = await pool.execute(`
        UPDATE joya
        SET nombre = ?,
            categoria = ?,
            material = ?,
            precio = ?,
            stock = ?,
            url_imagen = ?,
            descripcion = ?
        WHERE id_joya = ? AND activo = TRUE
    `, [nombre, categoria, material, precio, stock, url_imagen || null, descripcion, idJoya])

    return result.affectedRows > 0
}

export async function desactivarJoya(idJoya) {
    const [result] = await pool.execute(`
        UPDATE joya
        SET activo = FALSE
        WHERE id_joya = ? AND activo = TRUE
    `, [idJoya])

    return result.affectedRows > 0
}
