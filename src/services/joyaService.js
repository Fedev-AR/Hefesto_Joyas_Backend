// Gestionar las joyas del catalogo, su disponibilidad y stock

import * as joyaModel from "../models/joyaModel.js"

const CATEGORIAS_VALIDAS = ["Anillos", "Collares", "Aros", "Pulseras", "Accesorios"]
const MATERIALES_VALIDOS = ["Oro 18k", "Plata 925", "Bronce"]
const IMAGEN_POR_DEFECTO = "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=600&q=80"

function validarDatosJoya(datos) {
    const { nombre, categoria, material, precio, stock } = datos

    if (!nombre || !nombre.trim()) {
        throw { status: 400, message: "El nombre de la pieza es obligatorio." }
    }
    if (!CATEGORIAS_VALIDAS.includes(categoria)) {
        throw { status: 400, message: `Categoría invalida. Permitidas: ${CATEGORIAS_VALIDAS.join(", ")}.` }
    }
    if (!MATERIALES_VALIDOS.includes(material)) {
        throw { status: 400, message: `Material invalido. Permitidos: ${MATERIALES_VALIDOS.join(", ")}.` }
    }
    if (precio === undefined || Number(precio) <= 0) {
        throw { status: 400, message: "El precio debe ser mayor a 0." }
    }
    if (stock === undefined || Number(stock) < 0 || !Number.isInteger(Number(stock))) {
        throw { status: 400, message: "El stock debe ser un número entero mayor o igual a 0." }
    }
}

export async function listarJoyas() {
    return await joyaModel.obtenerTodasLasJoyas()
}

export async function buscarJoyaPorId(idJoya) {
    const joya = await joyaModel.obtenerJoyaPorId(idJoya)
    if (!joya) {
        throw { status: 404, message: "La joya solicitada no existe." }
    }
    return joya
}

export async function registrarJoya(datos) {
    validarDatosJoya(datos)

    const payload = {
        nombre: datos.nombre.trim(),
        categoria: datos.categoria,
        material: datos.material,
        precio: Number(datos.precio),
        stock: Number(datos.stock),
        url_imagen: datos.url_imagen && datos.url_imagen.trim() !== "" ? datos.url_imagen.trim() : IMAGEN_POR_DEFECTO,
        descripcion: datos.descripcion && datos.descripcion.trim() !== "" ? datos.descripcion.trim() : "Pieza artesanal forjada en taller."
    }

    const idInsertado = await joyaModel.crearJoya(payload)
    return await joyaModel.obtenerJoyaPorId(idInsertado)
}

export async function editarJoya(idJoya, datos) {
    await buscarJoyaPorId(idJoya)
    validarDatosJoya(datos)

    const payload = {
        nombre: datos.nombre.trim(),
        categoria: datos.categoria,
        material: datos.material,
        precio: Number(datos.precio),
        stock: Number(datos.stock),
        url_imagen: datos.url_imagen && datos.url_imagen.trim() !== "" ? datos.url_imagen.trim() : IMAGEN_POR_DEFECTO,
        descripcion: datos.descripcion && datos.descripcion.trim() !== "" ? datos.descripcion.trim() : "Pieza artesanal forjada en taller."
    }

    await joyaModel.actualizarJoya(idJoya, payload)
    return await joyaModel.obtenerJoyaPorId(idJoya)
}

export async function eliminarJoya(idJoya) {
    const eliminada = await joyaModel.desactivarJoya(idJoya)
    if (!eliminada) {
        throw { status: 404, message: "La joya no existe o ya fue eliminada." }
    }
}