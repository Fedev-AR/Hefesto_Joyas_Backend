// Gestionar el registro y la autenticacion de usuarios

import jwt from "jsonwebtoken"
import config from "../config/config.js"

import { crearUsuario, obtenerUsuarioPorCorreo, obtenerUsuarioPorId } from "../models/usuarioModel.js"
import { hashearContrasena, verificarContrasena } from "../helpers/passwordHelper.js"

export async function registrarUsuario(nombreCompleto, correo, contrasena) {
    if (typeof nombreCompleto !== "string" || typeof correo !== "string" || typeof contrasena !== "string") {
        throw new Error("Los datos ingresados no son válidos.")
    }

    nombreCompleto = nombreCompleto.trim()
    correo = correo.trim().toLowerCase()

    if (!nombreCompleto || !correo || !contrasena.trim()) {
        throw new Error("Todos los campos son obligatorios.")
    }

    if (nombreCompleto.length > 100) {
        throw new Error("El nombre no puede superar los 100 carácteres.")
    }

    if (correo.length > 100) {
        throw new Error("El correo no puede superar los 100 carácteres.")
    }

    const formatoCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!formatoCorreo.test(correo)) {
        throw new Error("El formato del correo no es válido.")
    }

    if (contrasena.length < 8) {
        throw new Error("La contraseña debe tener al menos 8 carácteres.")
    }

    if (Buffer.byteLength(contrasena, "utf-8") > 72) {
        throw new Error("La contraseña supera la longitud permitida.")
    }

    const usuarioExistente = await obtenerUsuarioPorCorreo(correo)

    if (usuarioExistente) {
        throw new Error("El correo ya se encuentra registrado")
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
            throw new Error("El correo ya se encuentra registrado.")
        }

        throw error
    }
}

export async function iniciarSesion(correo, contrasena) {
    if (typeof correo !== "string" || typeof contrasena !== "string") {
        throw new Error("Los datos ingresados no son válidos.")
    }

    correo = correo.trim().toLowerCase()

    if (!correo || !contrasena.trim()) {
        throw new Error("Todos los campos son obligatorios.")
    }

    if (Buffer.byteLength(contrasena, "utf-8") > 72) {
        throw new Error("Credenciales incorrectas.")
    }

    const usuario = await obtenerUsuarioPorCorreo(correo)

    if (!usuario) {
        throw new Error("Credenciales incorrectas.")
    }

    const contrasenaValida = await verificarContrasena(contrasena, usuario.contrasena_hash)

    if (!contrasenaValida) {
        throw new Error("Credenciales incorrectas.")
    }

    if (!usuario.activo) {
        throw new Error("La cuenta se encuentra desactivada.")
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
        throw new Error("Usuario no encontrado.")
    }

    if (!usuario.activo) {
        throw new Error("La cuenta se encuentra desactivada.");
        
    }

    return usuario
}