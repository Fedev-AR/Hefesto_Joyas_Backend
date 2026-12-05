// Gestionar las solicitudes de consulta, creacion, modificacion y eliminacion de joyas

import * as joyaService from "../services/joyaService.js"

export async function index(req, res) {
    try {
        const joyas = await joyaService.listarJoyas()
        res.json({ success: true, results: joyas })
    } catch (error) {
        console.error(error)
        res.status(error.status || 500).json({
            success: false,
            message: error.message || "error al obtener el catalogo de joyas"
        })
    }
}

export async function show(req, res) {
    try {
        const joya = await joyaService.buscarJoyaPorId(req.params.id)
        res.json({ success: true, result: joya })
    } catch (error) {
        console.error(error)
        res.status(error.status || 500).json({
            success: false,
            message: error.message || "Error al obtener la joya."
        })
    }
}

export async function store(req, res) {
    try {
        const nuevaJoya = await joyaService.registrarJoya(req.body)
        res.status(201).json({
            success: true,
            message: "nueva joya agregada al catálogo",
            result: nuevaJoya
        })
    } catch (error) {
        console.error(error)
        res.status(error.status || 500).json({
            success: false,
            message: error.message || "Error al crear la joya."
        })
    }
}

export async function update(req, res) {
    try {
        const joyaActualizada = await joyaService.editarJoya(req.params.id, req.body)
        res.json({
            success: true,
            message: "Pieza actualizada en el cat´logo.",
            result: joyaActualizada
        })
    } catch (error) {
        console.error(error)
        res.status(error.status || 500).json({
            success: false,
            message: error.message || "Error al actualizar la joya."
        })
    }
}

export async function destroy(req, res) {
    try {
        await joyaService.eliminarJoya(req.params.id)
        res.json({
            success: true,
            message: "Joya eliminada del catálogo."
        })
    } catch (error) {
        console.error(error)
        res.status(error.status || 500).json({
            success: false,
            message: error.message || "Error al eliminar la joya."
        })
    }
}