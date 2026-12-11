// Verificar que el usuario tenga el rol necesario para realizar una operacion

import { AppError } from "../helpers/appError.js"

export function autorizarRoles(...rolesPermitidos) {
    return (req, res, next) => {
        if (!req.usuario) {
            return next(new AppError("Usuario no autenticado.", 401))
        }

        if (!rolesPermitidos.includes(req.usuario.rol)) {
            return next(new AppError("No posee permisos para realizar esta operación.", 403))
        }

        return next()
    }
}