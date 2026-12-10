// Gestionar la configuracion general de la aplicacion

import dotenv from "dotenv"

dotenv.config()

const config = {
    server: {
        PORT: Number(process.env.PORT) || 3000,
        NODE_ENV: process.env.NODE_ENV || "development"
    },

    database: {
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT),
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        name: process.env.DB_NAME
    },
    
    admin: {
        name: process.env.ADMIN_NAME,
        email: process.env.ADMIN_EMAIL,
        password: process.env.ADMIN_PASSWORD
    },

    jwt: {
        secret: process.env.JWT_SECRET,
        expiresIn: process.env.JWT_EXPIRES_IN || "1h"
    }
}

if (!config.jwt.secret) {
    throw new Error("JWT_SECRET no esta configurado");
    
}

export default config