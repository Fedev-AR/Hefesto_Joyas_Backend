// Definir las rutas de consulta y administracion del catalogo

import { Router } from "express"
import * as joyaController from "../controllers/joyaController.js"
// descomentar cuando tengamos lo middw// import { requireAuth, requireAdmin } from "../middlewares/authMiddleware.js"

const router = Router()

// rutas publicas
router.get("/", joyaController.index)
router.get("/:id", joyaController.show)

// Rutas protegidas (descomentar middw cuando esten creados)
router.post("/", /* requireAuth, requireAdmin, */ joyaController.store)
router.put("/:id", /* requireAuth, requireAdmin, */ joyaController.update)
router.delete("/:id", /* requireAuth, requireAdmin, */ joyaController.destroy)

export default router