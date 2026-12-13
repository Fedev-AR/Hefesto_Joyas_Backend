// Definir las rutas de registro, inicio y cierre de sesion

import { Router } from "express"
import { registro, login, refresh, logout, perfil } from "../controllers/authController.js"
import { autenticarUsuario } from "../middlewares/authMiddleware.js"

const router = Router()

// Publico
router.post("/registro", registro)
router.post("/login", login)

// Gestion de sesiones mediante Refresh Token
router.post("/refresh", refresh)
router.post("/logout", logout)

// Autenticado
router.get("/perfil", autenticarUsuario, perfil)

export default router