// Definir las rutas de consulta y administracion del catalogo

import { Router } from "express"
import * as joyaController from "../controllers/joyaController.js"
// descomentar cuando tengamos lo middw// import { requireAuth, requireAdmin } from "../middlewares/authMiddleware.js"

const router = Router()

// rutas publicas
router.get("/joyas", joyaController.index)
router.get("/joyas/:id", joyaController.show)

// Rutas protegidas (descomentar middw cuando esten creados)
router.post("/joyas", /* requireAuth, requireAdmin, */ joyaController.store)
router.put("/joyas/:id", /* requireAuth, requireAdmin, */ joyaController.update)
router.delete("/joyas/:id", /* requireAuth, requireAdmin, */ joyaController.destroy)

export default router