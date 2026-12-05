// Definir las rutas de creacion, cancelacion y actualizacion de pedidos

import { Router } from "express"
import * as pedidoController from "../controllers/pedidoController.js"
// descomentar cuando tengamos lo middw // import { requireAuth, requireAdmin } from "../middlewares/authMiddleware.js"

const router = Router()

router.get("/pedidos", /* requireAuth, */ pedidoController.index)
router.post("/pedidos", /* requireAuth, */ pedidoController.store)
router.put("/pedidos/:id/estado", /* requireAuth, requireAdmin, */ pedidoController.updateEstado)
router.delete("/pedidos/:id", /* requireAuth, */ pedidoController.destroy)

export default router