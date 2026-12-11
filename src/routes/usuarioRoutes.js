// Definir las rutas de gestion de usuarios y roles

import { Router } from "express"
import { listar, consultar, cambiarRol, cambiarEstado } from "../controllers/usuarioController.js"
import { autenticarUsuario } from "../middlewares/authMiddleware.js"
import { autorizarRoles } from "../middlewares/roleMiddleware.js"

const router = Router()

router.use(autenticarUsuario)
router.use(autorizarRoles("ADMINISTRADOR"))

// Administrador
router.get("/", listar)
router.get("/:id", consultar)
router.patch("/:id/rol", cambiarRol)
router.patch("/:id/estado", cambiarEstado)

export default router