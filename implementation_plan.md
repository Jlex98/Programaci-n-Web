# Plan de Implementación: Seguridad con JWT en Spring Boot y React (Vite)

Este documento detalla la arquitectura de seguridad y la hoja de ruta paso a paso para integrar autenticación y autorización basadas en **JSON Web Tokens (JWT)** en nuestra aplicación. 

Como parte de la metodología de mentoría activa, **tú escribirás el código** guiado por las explicaciones de diseño, los patrones arquitectónicos y las estructuras propuestas. No avanzaremos al siguiente paso hasta completar y validar el actual.

---

## 🛠️ Hoja de Ruta del Proyecto (Roadmap de 10 Micro-Etapas)

Hemos dividido la integración en 10 etapas lógicas e independientes para garantizar un aprendizaje profundo y modular:

### 🏛️ Fase 1: Fundamentos y Configuración del Backend (Spring Boot)

#### **Etapa 1: Gestión de Dependencias (Paso Actual)**
- **Meta:** Agregar Spring Security y las librerías necesarias para el manejo criptográfico de tokens JWT en el archivo `pom.xml`.
- **Concepto Clave:** Entender qué es una dependencia de seguridad y por qué separamos el motor de Spring Security del generador de tokens (JJWT).

#### **Etapa 2: Modelado del Dominio de Usuarios y Roles**
- **Meta:** Diseñar y estructurar la entidad `User` (o vincular `Patient` y `Doctor` a un sistema común de credenciales) junto con roles (`Role` o `Authority`).
- **Concepto Clave:** Principio de Responsabilidad Única y Control de Acceso Basado en Roles (RBAC).

#### **Etapa 3: Configuración Base de Spring Security**
- **Meta:** Crear la clase `SecurityConfig`, configurar el Password Encoder (BCrypt), deshabilitar CSRF (por ser stateless) y configurar las reglas de CORS.
- **Concepto Clave:** Por qué las APIs REST sin estado (stateless) no sufren del mismo riesgo de CSRF que las sesiones y qué es el preflight de CORS.

#### **Etapa 4: El Utilitario Criptográfico de JWT (`JwtService`)**
- **Meta:** Crear un componente especializado en generar, firmar (usando algoritmos como HS256), decodificar y validar la integridad de los tokens JWT.
- **Concepto Clave:** Estructura interna de un JWT (Header, Payload, Signature) y el manejo seguro de secretos criptográficos.

#### **Etapa 5: Adaptando los datos al ecosistema Security (`UserDetails`)**
- **Meta:** Implementar las interfaces `UserDetails` y `UserDetailsService` de Spring Security para conectar nuestra base de datos con el contexto de seguridad.
- **Concepto Clave:** El puente entre el modelo de persistencia (JPA) y el motor de auditoría y seguridad de Spring.

#### **Etapa 6: El Filtro de Intercepción JWT (`JwtAuthenticationFilter`)**
- **Meta:** Crear el filtro personalizado que hereda de `OncePerRequestFilter`, para capturar la cabecera `Authorization: Bearer <token>`, validar el token y autenticar al usuario en el `SecurityContextHolder`.
- **Concepto Clave:** El ciclo de vida de los filtros servlet y cómo se maneja la seguridad por hilo de ejecución (ThreadLocal).

#### **Etapa 7: Controladores de Autenticación (`AuthController`)**
- **Meta:** Implementar los endpoints `/api/auth/login` y `/api/auth/register` usando DTOs de petición y respuesta, listando las rutas públicas.
- **Concepto Clave:** Separación de responsabilidades entre el ruteo público del controlador de autenticación y los filtros de seguridad del resto de la API.

---

### 💻 Fase 2: Integración en el Frontend (React + Vite)

#### **Etapa 8: Estado Global de Autenticación (Auth Context / Provider)**
- **Meta:** Crear el almacenamiento del estado del usuario autenticado y su token en React (guardado seguro en `localStorage` o memoria con persistencia en cookie).
- **Concepto Clave:** Persistencia de estado de sesión en una SPA (Single Page Application).

#### **Etapa 9: Interceptor HTTP para Cliente de Consumo API**
- **Meta:** Modificar `services/api.js` para inyectar automáticamente la cabecera `Authorization: Bearer <token>` en cada petición saliente.
- **Concepto Clave:** Reducción de código repetitivo e interceptores HTTP.

#### **Etapa 10: Rutas Protegidas e Interfaz de Usuario Condicional**
- **Meta:** Proteger componentes/rutas en React usando componentes envolventes (guards) y ocultar/mostrar elementos de menú según el rol.
- **Concepto Clave:** Seguridad del lado del cliente vs. Seguridad del lado del servidor (y por qué el Front-end nunca puede suplantar la validación real del Back-end).

---

## 🧐 Preguntas Abiertas & Decisiones de Diseño

Antes de arrancar, debemos consensuar un aspecto crucial sobre el **Modelado de Usuarios (Etapa 2)**:
> [!IMPORTANT]
> **Decisión de Diseño de Entidades:** 
> Actualmente en tu base de datos tenemos por separado las entidades `Patient` y `Doctor`, y **no tienen contraseñas ni correos unificados en un sistema de autenticación**. 
> 
> *¿Cuál de los siguientes enfoques prefieres para la Etapa 2?*
> 1. **Enfoque A (Recomendado - Tabla de Usuario Única):** Crear una nueva entidad `User` que posea `email`, `password`, `role` (ADMIN, DOCTOR, PATIENT), y hacer relaciones `@OneToOne` de `User` hacia `Patient` y `Doctor` (si aplica). Esto mantiene la seguridad centralizada en una sola tabla.
> 2. **Enfoque B (Fusión de campos):** Agregar `password` y un campo `role` directamente a `Patient` y crear una tabla similar para administradores. (Menos escalable y duplica lógica de login).
> 
> *Por favor, analízalo y compárteme tu opinión para cuando lleguemos a ese paso.*

---

## 🧪 Plan de Verificación

Para probar cada cambio y asegurar que funciona de manera impecable:
1. **Pruebas unitarias de filtros y generación:** Probaremos el servicio JWT aisladamente.
2. **Uso de `requests.http`:** Agregaremos peticiones de prueba HTTP con credenciales para emular el flujo completo.
3. **Consola del Navegador:** Validaremos que el token sea almacenado e interceptado correctamente en React.
