# 📋 Lista de Tareas: Integración de Seguridad JWT

Seguiremos esta lista paso a paso. Marcamos con `[x]` lo completado y `[/]` lo que está en curso.

- `[x]` **Etapa 1: Gestión de Dependencias en `pom.xml`**
  - `[x]` Agregar Spring Security Starter
  - `[x]` Agregar dependencias de JJWT (API, Impl, Jackson)
- `[/]` **Etapa 2: Modelado del Dominio de Usuarios y Roles**
  - `[ ]` Crear Enum `Role` (`ROLE_ADMIN`, `ROLE_DOCTOR`, `ROLE_PATIENT`)
  - `[ ]` Crear Entidad `User` heredando de `BaseEntity`
  - `[ ]` Crear Interfaz `UserRepository` con búsqueda por email
- `[ ]` **Etapa 3: Configuración Base de Spring Security**
  - `[ ]` Crear `SecurityConfig`
  - `[ ]` Configurar Password Encoder (BCrypt)
  - `[ ]` Deshabilitar CSRF y configurar reglas de CORS
- `[ ]` **Etapa 4: El Utilitario Criptográfico de JWT (`JwtService`)**
  - `[ ]` Crear clase de generación y descifrado de tokens
  - `[ ]` Configurar llave secreta y tiempo de expiración
- `[ ]` **Etapa 5: Adaptando los datos al ecosistema Security (`UserDetails`)**
  - `[ ]` Implementar `UserDetails` e integrar con `User`
  - `[ ]` Implementar `UserDetailsService` para consultar en BD
- `[ ]` **Etapa 6: El Filtro de Intercepción JWT (`JwtAuthenticationFilter`)**
  - `[ ]` Crear filtro interceptor para extraer y validar el Bearer Token
  - `[ ]` Establecer la autenticación en el Security Context
- `[ ]` **Etapa 7: Controladores de Autenticación (`AuthController`)**
  - `[ ]` Crear endpoints para `/api/auth/login` y `/api/auth/register`
- `[ ]` **Etapa 8: Estado Global de Autenticación en Frontend (React)**
  - `[ ]` Crear Context/Provider en React para sesión y token
- `[ ]` **Etapa 9: Interceptor HTTP para Cliente de Consumo API (Vite)**
  - `[ ]` Modificar `services/api.js` para adjuntar cabecera `Authorization: Bearer <token>`
- `[ ]` **Etapa 10: Rutas Protegidas e Interfaz Condicional**
  - `[ ]` Crear componentes Guards y restringir vistas por rol en React
