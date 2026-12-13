import { pool } from "./db.js"
import { hashearContrasena } from "../helpers/passwordHelper.js"

const JOYAS_INICIALES = [
    {
        nombre: "Anillo Sello de Hefesto",
        categoria: "Anillos",
        material: "Oro 18k",
        precio: 185000.00,
        stock: 5,
        url_imagen: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=600&q=80",
        descripcion: "Anillo macizo forjado a mano con grabado geométrico clásico de taller."
    },
    {
        nombre: "Collar Lágrima de Obsidiana",
        categoria: "Collares",
        material: "Plata 925",
        precio: 92000.00,
        stock: 8,
        url_imagen: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=600&q=80",
        descripcion: "Cadena veneciana de plata 925 con dije central de obsidiana negra pulida."
    },
    {
        nombre: "Pulsera Eslabones de Fragua",
        categoria: "Pulseras",
        material: "Bronce",
        precio: 54000.00,
        stock: 12,
        url_imagen: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=600&q=80",
        descripcion: "Pulsera de eslabones martillados en bronce envejecido con cierre de mosquetón."
    },
    {
        nombre: "Aros Argolla Martillada",
        categoria: "Aros",
        material: "Oro 18k",
        precio: 142000.00,
        stock: 6,
        url_imagen: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=600&q=80",
        descripcion: "Par de argollas medianas con textura artesanal y brillo satinado."
    },
    {
        nombre: "Anillo Corona de Granate",
        categoria: "Anillos",
        material: "Plata 925",
        precio: 110000.00,
        stock: 4,
        url_imagen: "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?auto=format&fit=crop&w=600&q=80",
        descripcion: "Engarce de cuatro grifas en plata con piedra natural granate rojo profundo."
    },
    {
        nombre: "Collar Medallón Solar",
        categoria: "Collares",
        material: "Oro 18k",
        precio: 215000.00,
        stock: 3,
        url_imagen: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=600&q=80",
        descripcion: "Medallón circular con relieve radial inspirado en la orfebrería antigua."
    },
    {
        nombre: "Pulsera Esclava Minimalista",
        categoria: "Pulseras",
        material: "Plata 925",
        precio: 78000.00,
        stock: 10,
        url_imagen: "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&w=600&q=80",
        descripcion: "Brazalete rígido abierto de perfil media caña con acabado espejo."
    },
    {
        nombre: "Aros Gota de Esmeralda",
        categoria: "Aros",
        material: "Oro 18k",
        precio: 245000.00,
        stock: 2,
        url_imagen: "https://images.unsplash.com/photo-1589128777073-263566ae5e4d?auto=format&fit=crop&w=600&q=80",
        descripcion: "Aros colgantes delicados con engarce de esmeraldas naturales."
    },
    {
        nombre: "Prendedor Solapa Yunque",
        categoria: "Accesorios",
        material: "Bronce",
        precio: 42000.00,
        stock: 15,
        url_imagen: "https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?auto=format&fit=crop&w=600&q=80",
        descripcion: "Pin de solapa forjado en bronce con pátina oscura y traba de seguridad."
    },
    {
        nombre: "Anillo Alianza Trenzada",
        categoria: "Anillos",
        material: "Oro 18k",
        precio: 168000.00,
        stock: 7,
        url_imagen: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=600&q=80",
        descripcion: "Tres hilos de oro entrelazados manualmente y soldados en una sola pieza."
    },
    {
        nombre: "Collar Gargantilla de Plata",
        categoria: "Collares",
        material: "Plata 925",
        precio: 86000.00,
        stock: 9,
        url_imagen: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=600&q=80",
        descripcion: "Gargantilla articulada de eslabones planos con caída suave."
    },
    {
        nombre: "Pulsera Tejido Bizantino",
        categoria: "Pulseras",
        material: "Plata 925",
        precio: 124000.00,
        stock: 5,
        url_imagen: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=600&q=80",
        descripcion: "Trama tradicional bizantina armada argolla por argolla en el taller."
    },
    {
        nombre: "Aros Trepadores Constelación",
        categoria: "Aros",
        material: "Plata 925",
        precio: 64000.00,
        stock: 11,
        url_imagen: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=600&q=80",
        descripcion: "Diseño curvo que acompaña el lóbulo con microengarces brillantes."
    },
    {
        nombre: "Gemelos Forjados Clásicos",
        categoria: "Accesorios",
        material: "Plata 925",
        precio: 95000.00,
        stock: 6,
        url_imagen: "https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?auto=format&fit=crop&w=600&q=80",
        descripcion: "Par de gemelos rectangulares cepillados con mecanismo basculante."
    },
    {
        nombre: "Anillo Chevalet Ónix",
        categoria: "Anillos",
        material: "Bronce",
        precio: 59000.00,
        stock: 9,
        url_imagen: "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?auto=format&fit=crop&w=600&q=80",
        descripcion: "Anillo estilo chevalet con mesa plana y piedra negra incrustada."
    },
    {
        nombre: "Collar Cadena Fígaro",
        categoria: "Collares",
        material: "Bronce",
        precio: 61000.00,
        stock: 14,
        url_imagen: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=600&q=80",
        descripcion: "Cadena clásica patrón 3+1 con baño protector antioxidante."
    },
    {
        nombre: "Pulsera Cordoncillo de Oro",
        categoria: "Pulseras",
        material: "Oro 18k",
        precio: 195000.00,
        stock: 4,
        url_imagen: "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&w=600&q=80",
        descripcion: "Pulsera torsada de brillo intenso con cierre marinero reforzado."
    },
    {
        nombre: "Marcador de Libro Artesanal",
        categoria: "Accesorios",
        material: "Bronce",
        precio: 38000.00,
        stock: 16,
        url_imagen: "https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?auto=format&fit=crop&w=600&q=80",
        descripcion: "Señalador calado a sierra de joyero con motivo de llama."
    }
]

async function sembrarJoyas() {
    const [rows] = await pool.query("SELECT COUNT(*) AS total FROM joya")
    if (rows[0].total > 0) {
        return
    }

    for (const joya of JOYAS_INICIALES) {
        await pool.execute(`
            INSERT INTO joya (nombre, categoria, material, precio, stock, url_imagen, descripcion, activo)
            VALUES (?, ?, ?, ?, ?, ?, ?, TRUE)
        `, [
            joya.nombre,
            joya.categoria,
            joya.material,
            joya.precio,
            joya.stock,
            joya.url_imagen,
            joya.descripcion
        ])
    }

    console.log("Catálogo inicial de 18 joyas cargado correctamente")
}

async function sembrarClienteDePrueba() {
    const correoCliente = "cliente@hefesto.com"
    const [rows] = await pool.query(
        "SELECT id_usuario FROM usuario WHERE correo = ? LIMIT 1",
        [correoCliente]
    )

    if (rows.length > 0) {
        return rows[0].id_usuario
    }

    const hash = await hashearContrasena("cliente123")
    const [result] = await pool.execute(`
        INSERT INTO usuario (nombre_completo, correo, contrasena_hash, rol, es_protegido, activo)
        VALUES ('Valeria Mendoza', ?, ?, 'CLIENTE', FALSE, TRUE)
    `, [correoCliente, hash])

    console.log("Usuario cliente de prueba creado (cliente@hefesto.com / cliente123)")
    return result.insertId
}

async function sembrarPedidosIniciales(idCliente) {
    const [rows] = await pool.query("SELECT COUNT(*) AS total FROM pedido")
    if (rows[0].total > 0 || !idCliente) {
        return
    }

    // Pedido PENDIENTE para prueba
    await pool.execute(`
        INSERT INTO pedido (
            id_usuario, tipo_pedido, cantidad, precio_total, estado,
            id_joya, categoria, material, piedra, grabado
        )
        VALUES (?, 'PREDISEÑADO', 1, 92000.00, 'PENDIENTE', 2, NULL, NULL, NULL, NULL)
    `, [idCliente])

    // Pedido EN FORJA para prueba
    await pool.execute(`
        INSERT INTO pedido (
            id_usuario, tipo_pedido, cantidad, precio_total, estado,
            id_joya, categoria, material, piedra, grabado
        )
        VALUES (?, 'PERSONALIZADO', 1, 88000.00, 'EN FORJA', NULL, 'Anillos', 'Plata 925', 'Obsidiana', 'V&M')
    `, [idCliente])

    // Pedido LISTO PARA RETIRAR para prueba 
    await pool.execute(`
        INSERT INTO pedido (
            id_usuario, tipo_pedido, cantidad, precio_total, estado,
            id_joya, categoria, material, piedra, grabado
        )
        VALUES (?, 'PREDISEÑADO', 2, 108000.00, 'LISTO PARA RETIRAR', 3, NULL, NULL, NULL, NULL)
    `, [idCliente])

    console.log("Pedidos iniciales de muestra cargados OK")
}

export async function ejecutarSeedInicial() {
    await sembrarJoyas()
    const idCliente = await sembrarClienteDePrueba()
    await sembrarPedidosIniciales(idCliente)
}