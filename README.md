# API REST - Tienda de Productos

## 1. Descripción del proyecto

Este proyecto consiste en el desarrollo de una API REST para gestionar una tienda de productos mediante Node.js, Express y MongoDB Atlas.

La aplicación permite registrar usuarios, iniciar sesión, gestionar productos, administrar permisos según el rol del usuario y guardar productos favoritos.

Las imágenes de los productos y usuarios se gestionan mediante Cloudinary.

## 2. Tecnologías utilizadas

- Node.js
- Express
- MongoDB Atlas
- Mongoose
- JSON Web Token (JWT)
- Bcryptjs
- Cloudinary
- Multer
- Insomnia para pruebas de la API.

## 3. Modelos de datos

### User

El modelo de usuarios contiene:

- Nombre.
- Correo electrónico.
- Contraseña cifrada.
- Rol (user o admin).
- Imagen de perfil.
- Lista de productos favoritos.

### Product

El modelo de productos contiene:

- Referencia.
- Nombre.
- Descripción.
- Precio.
- Categoría.
- Material.
- Color.
- Stock.
- Imagen.

Existe una relación entre usuarios y productos mediante el sistema de favoritos.

## 4. Funcionalidades

### Autenticación

- Registro de usuarios.
- Inicio de sesión.
- Contraseñas cifradas con bcryptjs.
- Autenticación mediante JWT.

### Usuarios

- Consultar perfil.
- Modificar perfil.
- Consultar usuarios (administrador).
- Consultar un usuario por ID (administrador).
- Modificar roles (administrador).
- Eliminar usuarios (todos los usuarios).

### Productos

- Consultar todos los productos.
- Consultar un producto por ID.
- Crear productos (administrador).
- Modificar productos (administrador).
- Eliminar productos (administrador).

### Favoritos

- Añadir productos favoritos.
- Consultar favoritos.
- Eliminar favoritos.
- Evitar productos duplicados mediante `$addToSet`.

### Imágenes

Las imágenes se almacenan en Cloudinary y se guarda su URL y su identificador público en MongoDB.

## 5. Instalación

Clonar o descargar el proyecto y abrir la carpeta en Visual Studio Code.

Instalar las dependencias:

```bash
npm install
```

Crear un archivo `.env` en la carpeta principal con las siguientes variables:

```env
MONGO_URI=tu_url_de_mongodb
JWT_SECRET=tu_clave_secreta
CLOUDINARY_CLOUD_NAME=tu_cloud_name
CLOUDINARY_API_KEY=tu_api_key
CLOUDINARY_API_SECRET=tu_api_secret
```

Sustituir los valores por las credenciales propias. No compartir el archivo `.env`.

## 6. Ejecución

Iniciar el servidor en modo desarrollo:

```bash
npm run dev
```

La API estará disponible en:

```text
http://localhost:3000
```

## 7. Carga inicial de productos

Para insertar los productos de ejemplo:

```bash
npm run seed
```

La semilla comprueba las referencias existentes antes de crear nuevos productos, evitando duplicados y conservando los registros existentes.

## 8. Rutas principales de la API

### Autenticación

| Método | Ruta | Función |
|---|---|---|
| POST | /api/auth/register | Registrar usuario |
| POST | /api/auth/login | Iniciar sesión |

### Productos

| Método | Ruta | Función |
|---|---|---|
| GET | /api/products | Listar productos |
| GET | /api/products/:id | Consultar producto |
| POST | /api/products | Crear producto |
| PUT | /api/products/:id | Modificar producto |
| DELETE | /api/products/:id | Eliminar producto |

### Usuarios

| Método | Ruta | Función |
|---|---|---|
| GET | /api/users/me | Consultar perfil |
| PUT | /api/users/me | Modificar perfil |
| GET | /api/users/me/favorites | Consultar favoritos |
| POST | /api/users/me/favorites/:productId | Añadir favorito |
| DELETE | /api/users/me/favorites/:productId | Eliminar favorito |
| GET | /api/users | Listar usuarios |
| GET | /api/users/:id | Consultar usuario |
| PATCH | /api/users/:id/role | Modificar rol |
| DELETE | /api/users/:id | Eliminar usuario |

Las operaciones administrativas requieren autenticación y permisos de administrador.

## 9. Pruebas

Las rutas de la API se han probado mediante Insomnia, comprobando las respuestas HTTP y la persistencia de los datos en MongoDB Atlas.

Se han realizado pruebas de autenticación, permisos, gestión de usuarios, productos y favoritos.

## 10. Autor

Proyecto académico desarrollado con Node.js, Express y MongoDB Atlas.
