// Configuraciones generales de la aplicacion

process.loadEnvFile()

const config = {
    PORT: Number(process.env.PORT) || 3000,
    NODE_ENV: process.env.NODE_ENV || "development"
}

module.exports = config