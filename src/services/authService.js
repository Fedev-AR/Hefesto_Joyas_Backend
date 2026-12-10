// Gestionar el registro y la autenticacion de usuarios

import jwt from "jsonwebtoken"
import config from "../config/config.js"

import { crearUsuario, obtenerUsuarioPorCorreo, obtenerUsuarioPorId } from "../models/usuarioModel.js"
import { hashearContrasena, verificarContrasena } from "../helpers/passwordHelper.js"
import { AppError } from "../helpers/appError.js"

export async function registrarUsuario(nombreCompleto, correo, contrasena) {
    if (typeof nombreCompleto !== "string" || typeof correo !== "string" || typeof contrasena !== "string") {
        throw new AppError("Los datos ingresados no son válidos.", 400)
    }

    nombreCompleto = nombreCompleto.trim()
    correo = correo.trim().toLowerCase()

    if (!nombreCompleto || !correo || !contrasena.trim()) {
        throw new AppError("Todos los campos son obligatorios.", 400)
    }

    if (nombreCompleto.length > 100) {
        throw new AppError("El nombre no puede superar los 100 carácteres.", 400)
    }

    if (correo.length > 100) {
        throw new AppError("El correo no puede superar los 100 carácteres.", 400)
    }

    const formatoCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!formatoCorreo.test(correo)) {
        throw new AppError("El formato del correo no es válido.", 400)
    }

    if (contrasena.length < 8) {
        throw new AppError("La contraseña debe tener al menos 8 carácteres.", 400)
    }

    if (Buffer.byteLength(contrasena, "utf-8") > 72) {
        throw new AppError("La contraseña supera la longitud permitida.", 400)
    }

    const usuarioExistente = await obtenerUsuarioPorCorreo(correo)

    if (usuarioExistente) {
        throw new AppError("El correo ya se encuentra registrado.", 409)
    }

    const contrasenaHash = await hashearContrasena(contrasena)

    try {
        const idUsuario = await crearUsuario(
            nombreCompleto,
            correo,
            contrasenaHash
        )
    
        return await obtenerUsuarioPorId(idUsuario)
    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            throw new AppError("El correo ya se encuentra registrado.", 409)
        }

        throw error
    }
}

export async function iniciarSesion(correo, contrasena) {
    if (typeof correo !== "string" || typeof contrasena !== "string") {
        throw new AppError("Los datos ingresados no son válidos.", 400)
    }

    correo = correo.trim().toLowerCase()

    if (!correo || !contrasena.trim()) {
        throw new AppError("Todos los campos son obligatorios.", 400)
    }

    if (Buffer.byteLength(contrasena, "utf-8") > 72) {
        throw new AppError("Credenciales incorrectas.", 401)
    }

    const usuario = await obtenerUsuarioPorCorreo(correo)

    if (!usuario) {
        throw new AppError("Credenciales incorrectas.", 401)
    }

    const contrasenaValida = await verificarContrasena(contrasena, usuario.contrasena_hash)

    if (!contrasenaValida) {
        throw new AppError("Credenciales incorrectas.", 401)
    }

    if (!usuario.activo) {
        throw new AppError("La cuenta se encuentra desactivada.", 403)
    }

    const token = jwt.sign(
        {
            id_usuario: usuario.id_usuario
        },
        config.jwt.secret,
        {
            expiresIn: config.jwt.expiresIn,
            algorithm: "HS256"
        }
    )

    return {
        token,
        usuario: await obtenerUsuarioPorId(usuario.id_usuario)
    }
}

export async function obtenerPerfil(idUsuario) {
    const usuario = await obtenerUsuarioPorId(idUsuario)

    if (!usuario) {
        throw new AppError("Usuario no encontrado.", 404)
    }

    if (!usuario.activo) {
        throw new AppError("La cuenta se encuentra desactivada.", 403)
    }

    return usuario
}