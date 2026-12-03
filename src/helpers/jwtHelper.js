import jwt from "jsonwebtoken";

export function generarAccessToken(payload) {
  return jwt.sign(payload, process.env.JWT_ACCESS_TOKEN_SECRET, {
    expiresIn: "2h",
  });
}

export function verificarAccessToken(token) {
  return jwt.verify(token, process.env.JWT_ACCESS_TOKEN_SECRET);
}