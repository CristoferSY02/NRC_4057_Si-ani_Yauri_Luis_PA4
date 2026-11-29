# PA4 Full Stack - Catalogo, CRUD y Gestion de Pedidos

Proyecto Full Stack desarrollado para el curso (NRC 4057) compuesto por un backend REST en Node.js y Express conectado a MongoDB Atlas (ProductosXn), un frontend administrativo en Angular 16 y un frontend de cliente en Next.js.

## Arquitectura del proyecto

- backend/: API REST con Node.js, Express, Mongoose, autenticacion JWT, bcrypt y control de acceso basado en roles (admin / usuario).
- frontend-angular/: Interfaz administrativa para inicio de sesion y gestion CRUD completa de productos.
- frontend-nextjs/: Interfaz de catalogo, busqueda/filtros, carrito de compras y creacion/consulta de pedidos.

## Variables de entorno

### Backend (backend/.env - tomar como base backend/.env.example)
- PORT: Puerto del servidor (por defecto 3000).
- MONGODB_URI: Cadena de conexion a MongoDB Atlas (ProductosXn).
- JWT_SECRET: Clave secreta para firmar tokens JWT.

### Frontend Next.js (frontend-nextjs/.env.local)
- NEXT_PUBLIC_API_URL: URL base de la API (por ejemplo http://localhost:3000/api en local o la URL publica del backend en produccion).

## Instalacion y ejecucion en local

1. Backend: entrar a la carpeta backend, ejecutar npm install y luego npm run dev.
2. Frontend Angular 16: entrar a la carpeta frontend-angular, ejecutar npm install y luego ng serve --open.
3. Frontend Next.js: entrar a la carpeta frontend-nextjs, ejecutar npm install y luego npm run dev.

## Autor
- Luis Cristofer Sinani Yauri
