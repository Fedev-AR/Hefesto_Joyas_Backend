// Definir las rutas de registro, inicio y cierre de sesion

import { Router } from "express"
import { registro, login, perfil } from "../controllers/authController.js"
import { autenticarUsuario } from "../middlewares/authMiddleware.js"

const router = Router()

// Publico
router.post("/registro", registro)
router.post("/login", login)

// Autenticado
router.get("/perfil", autenticarUsuario, perfil)

export default router