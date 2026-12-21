// Definir las rutas de creacion, cancelacion y actualizacion de pedidos

import { Router } from "express"
import * as pedidoController from "../controllers/pedidoController.js"
import { autenticarUsuario } from "../middlewares/authMiddleware.js"
import { autorizarRoles } from "../middlewares/roleMiddleware.js"

const router = Router()

// Rutas autenticadas (CLIENTE y ADMINISTRADOR)
router.get("/", autenticarUsuario, pedidoController.index)
router.post("/", autenticarUsuario, pedidoController.store)
router.delete("/:id", autenticarUsuario, pedidoController.destroy)

// Ruta protegida (solo ADMINISTRADOR)
router.put("/:id/estado", autenticarUsuario, autorizarRoles("ADMINISTRADOR"), pedidoController.updateEstado)

export default router