// Definir las rutas de consulta y administracion del catalogo

import { Router } from "express"
import * as joyaController from "../controllers/joyaController.js"
import { autenticarUsuario } from "../middlewares/authMiddleware.js"
import { autorizarRoles } from "../middlewares/roleMiddleware.js"

const router = Router()

// Rutas públicas
router.get("/", joyaController.index)
router.get("/:id", joyaController.show)

// Rutas protegidas (solo ADMINISTRADOR)
router.post("/", autenticarUsuario, autorizarRoles("ADMINISTRADOR"), joyaController.store)
router.put("/:id", autenticarUsuario, autorizarRoles("ADMINISTRADOR"), joyaController.update)
router.delete("/:id", autenticarUsuario, autorizarRoles("ADMINISTRADOR"), joyaController.destroy)

export default router