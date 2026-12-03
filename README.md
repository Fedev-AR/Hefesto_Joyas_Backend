# Hefesto_Joyas_Backend
El backend está desarrollado con **Node.js y Express**.

# Estructura del proyecto
El proyecto sigue una organizacion modular que separa las responsabilidades de cada componente. A continuación, se explica la función de cada carpeta.

- src: Contiene el código fuente principal del backend.

    - config: Contiene la configuración general de la aplicación.

    - controllers: Reciben las solicitudes HTTP, delegan las operaciones a los servicios y devuelven las respuestas, sin lógica de negocio.

    - database: Contiene la conexión a la base de datos, los scripts para crear y modificar sus tablas.

    - helpers: Contiene funciones auxiliares reutilizables en distintas partes de la aplicación.

    - middlewares: Contiene funciones que intervienen en el procesamiento de las solicitudes HTTP, según su configuración.

    - models: Define la estructura y los atributos de las entidades del sistema.

    - routes: Define las rutas de la aplicación y las vincula con los controladores encargados de atender cada solicitud HTTP.

    - services: Contiene la lógica de negocio de la aplicación y aplica las reglas necesarias para realizar las operaciones del sistema.