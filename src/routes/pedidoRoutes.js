// Definir las rutas de creacion, cancelacion y actualizacion de pedidos

import { Router } from "express"
import * as pedidoController from "../controllers/pedidoController.js"
// descomentar cuando tengamos lo middw // import { requireAuth, requireAdmin } from "../middlewares/authMiddleware.js"

const router = Router()

router.get("/", /* requireAuth, */ pedidoController.index)
router.post("/", /* requireAuth, */ pedidoController.store)
router.put("/:id/estado", /* requireAuth, requireAdmin, */ pedidoController.updateEstado)
router.delete("/:id", /* requireAuth, */ pedidoController.destroy)

export default router