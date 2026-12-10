// Gestionar la generacion y verificacion de tokens JWT

import jwt from "jsonwebtoken"
import config from "../config/config.js"

export function generarAccessToken(payload) {
  return jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
    algorithm: "HS256"
  })
}

export function verificarAccessToken(token) {
  return jwt.verify(token, config.jwt.secret, {
    algorithms: ["HS256"]
  })
}