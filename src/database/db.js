// Gestionar la conexion con la base de datos y creacion de tablas

import mysql from "mysql2/promise"
import config from "../config/config.js"
import { hashearContrasena } from "../helpers/passwordHelper.js"

export async function conectarMySQL() {
    const conexion = await mysql.createConnection({
        host: config.database.host,
        port: config.database.port,
        user: config.database.user,
        password: config.database.password
    })

    return conexion
}

export async function crearBaseDeDatos() {
    const conexion = await conectarMySQL()

    try {
        await conexion.query(
            "CREATE DATABASE IF NOT EXISTS ??",
            [config.database.name]
        )

        console.log("Base de datos disponible correctamente")
    } finally {
        await conexion.end()
    }
}

export const pool = mysql.createPool({
    host: config.database.host,
    port: config.database.port,
    user: config.database.user,
    password: config.database.password,
    database: config.database.name,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
})

export async function verificarConexion() {
    const conexion = await pool.getConnection()

    try {
        console.log("Pool de conexiones verificado correctamente")
    } finally {
        conexion.release()
    }
}

// CREACION DE TABLAS
async function crearTablaUsuario() {
    await pool.query(`
        CREATE TABLE IF NOT EXISTS usuario (
            id_usuario INT AUTO_INCREMENT PRIMARY KEY,
            nombre_completo VARCHAR(100) NOT NULL,
            correo VARCHAR(100) NOT NULL UNIQUE,
            contrasena_hash VARCHAR(255) NOT NULL,
            rol ENUM('CLIENTE', 'ADMINISTRADOR') NOT NULL DEFAULT 'CLIENTE',
            es_protegido BOOLEAN NOT NULL DEFAULT FALSE,
            activo BOOLEAN NOT NULL DEFAULT TRUE,
            CHECK (
                es_protegido = FALSE OR
                (rol = 'ADMINISTRADOR' AND activo = TRUE)
            )
        )
    `)
}

async function crearTablaJoya() {
    await pool.query(`
        CREATE TABLE IF NOT EXISTS joya (
            id_joya INT AUTO_INCREMENT PRIMARY KEY,
            nombre VARCHAR(100) NOT NULL,
            categoria ENUM('Anillos', 'Collares', 'Aros', 'Pulseras', 'Accesorios') NOT NULL,
            material ENUM('Oro 18k', 'Plata 925', 'Bronce') NOT NULL,
            precio DECIMAL(10,2) NOT NULL CHECK (precio > 0),
            stock INT NOT NULL DEFAULT 0 CHECK (stock >= 0),
            url_imagen VARCHAR(500),
            descripcion TEXT NOT NULL,
            activo BOOLEAN NOT NULL DEFAULT TRUE
        )
    `)
}

async function crearTablaPedido() {
    await pool.query(`
        CREATE TABLE IF NOT EXISTS pedido (
            id_pedido INT AUTO_INCREMENT PRIMARY KEY,
            id_usuario INT NOT NULL,
            tipo_pedido ENUM('PREDISEÑADO', 'PERSONALIZADO') NOT NULL,
            fecha_pedido DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            cantidad INT NOT NULL DEFAULT 1 CHECK (cantidad > 0),
            precio_total DECIMAL(10,2) NOT NULL CHECK (precio_total > 0),
            estado ENUM('PENDIENTE', 'EN FORJA', 'LISTO PARA RETIRAR', 'CANCELADO') NOT NULL DEFAULT 'PENDIENTE',
            id_joya INT,
            categoria ENUM('Anillos', 'Collares', 'Aros', 'Pulseras', 'Accesorios'),
            material ENUM('Oro 18k', 'Plata 925', 'Bronce'),
            piedra ENUM('Sin piedra', 'Obsidiana', 'Granate', 'Esmeralda'),
            grabado VARCHAR(255),

            FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario),
            FOREIGN KEY (id_joya) REFERENCES joya(id_joya),

            CHECK (
                (
                    tipo_pedido = 'PREDISEÑADO'
                    AND id_joya IS NOT NULL
                    AND categoria IS NULL
                    AND material IS NULL
                    AND piedra IS NULL
                    AND grabado IS NULL
                )
                OR
                (
                    tipo_pedido = 'PERSONALIZADO'
                    AND id_joya IS NULL
                    AND categoria IS NOT NULL
                    AND material IS NOT NULL
                    AND piedra IS NOT NULL
                    AND cantidad = 1
                )
            )
        )
    `)
}

async function crearTablaRefreshToken() {
    await pool.query(`
        CREATE TABLE IF NOT EXISTS refresh_token (
        id_refresh_token INT AUTO_INCREMENT PRIMARY KEY,
        id_usuario INT NOT NULL,
        id_sesion CHAR(50) NOT NULL,
        token_hash CHAR(100) UNIQUE NOT NULL,
        fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        fecha_expiracion DATETIME NOT NULL,
        fecha_revocacion DATETIME NULL,

        FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario),

        INDEX idx_sesion (id_sesion)
        )
    `)
}

export async function crearTablas() {
    await crearTablaUsuario()
    await crearTablaRefreshToken()
    await crearTablaJoya()
    await crearTablaPedido()

    console.log("Tablas disponibles correctamente")
}

// CREACION DEL ADMINISTRADOR
export async function crearAdministradorProtegido() {
    const [usuarios] = await pool.query(
        "SELECT id_usuario FROM usuario WHERE es_protegido = TRUE LIMIT 1"
    )

    if (usuarios.length > 0) {
        return
    }

    const { name, email, password } = config.admin

    if (!name || !email || !password) {
        throw new Error("Faltan las credenciales del administrador protegido")
    }

    const hash = await hashearContrasena(password)

    await pool.execute(`
        INSERT INTO usuario (
            nombre_completo,
            correo,
            contrasena_hash,
            rol,
            es_protegido,
            activo
        )
        VALUES (?, ?, ?, 'ADMINISTRADOR', TRUE, TRUE)
    `, [name, email, hash])

    console.log("Administrador protegido creado correctamente")
}