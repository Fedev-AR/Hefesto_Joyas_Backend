// Generar hashes de contraseñas y verificar contraseñas ingresadas

import bcrypt from "bcrypt"

const SALT_ROUNDS = 12

export async function hashearContrasena(contrasena) {
    return await bcrypt.hash(contrasena, SALT_ROUNDS)
}

export async function verificarContrasena(contrasena, hash) {
    return await bcrypt.compare(contrasena, hash)
}