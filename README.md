# PA4 Full Stack - Catalogo, CRUD y Gestion de Pedidos

Proyecto Full Stack desarrollado para el curso (NRC 4057) compuesto por un backend REST en **Node.js + Express** conectado a **MongoDB Atlas** (ProductosXn), un frontend administrativo en **Angular 16** y un frontend de cliente en **Next.js**.

## Arquitectura del proyecto

- ackend/: API REST con Node.js, Express, Mongoose, autenticacion JWT, crypt y control de acceso basado en roles (dmin / usuario).
- rontend-angular/: Interfaz administrativa para inicio de sesion y gestion CRUD completa de productos.
- rontend-nextjs/: Interfaz de catalogo, busqueda/filtros, carrito de compras y creacion/consulta de pedidos.

## Variables de entorno

### Backend (ackend/.env - tomar como base ackend/.env.example)
- PORT: Puerto del servidor (por defecto 3000).
- MONGODB_URI: Cadena de conexion a MongoDB Atlas (ProductosXn).
- JWT_SECRET: Clave secreta para firmar tokens JWT.

### Frontend Next.js (rontend-nextjs/.env.local)
- NEXT_PUBLIC_API_URL: URL base de la API (por ejemplo http://localhost:3000/api en local o la URL publica del backend en produccion).

## Instalacion y ejecucion en local

1. **Backend**
   - Entrar a ackend, ejecutar 
pm install y luego 
pm run dev.

2. **Frontend Angular 16**
   - Entrar a rontend-angular, ejecutar 
pm install y luego 
g serve --open.

3. **Frontend Next.js**
   - Entrar a rontend-nextjs, ejecutar 
pm install y luego 
pm run dev.

## Autor
- Luis Cristofer Sinani Yauri
