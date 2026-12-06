# Sitios de viaje

Diario de viajes compartido: guarda restaurantes, monumentos, rutas y cualquier rincón que no quieras olvidar, con su ubicación en un mapa.

## Funcionalidades

### Cuentas y permisos
- Registro e inicio de sesión clásico (email + contraseña), sin enlaces mágicos.
- Puedes iniciar sesión indistintamente con tu **email o tu nombre de usuario**.
- Nombre de usuario y email son únicos por cuenta.
- Cada persona ve todos los lugares añadidos por cualquiera, pero solo puede editar o borrar los suyos propios (el rol "supremo" puede con todos).

### Gestión de lugares
- Alta de lugares con: nombre, tipo, país, ciudad, nota personal y ubicación.
- Tipos disponibles (lista fija): Restaurante, Monumento, Plaza, Mirador, Museo, Naturaleza, Alojamiento, Rutas, Otro. Cada tipo tiene su color en tarjetas y chinchetas.
- País y ciudad se escriben en **mayúsculas automáticamente** para evitar duplicados al filtrar.
- Autocompletado (`datalist`) de país/ciudad con los valores ya usados.
- Editar en una ventana que se cierra con **Esc**, tocando fuera o con la ✕.
- Eliminar con confirmación.

### Favoritos y valoraciones
- **Corazón** en cada tarjeta para marcar favoritos (son de cada usuario) y filtro «Favoritos».
- **De 1 a 5 estrellas** por usuario; la tarjeta muestra la media y el número de votos. Pulsar otra vez la misma estrella quita tu valoración.
- Requiere la migración `06-migracion-valoraciones.sql`. Sin ella la app funciona igual, solo sin corazones ni estrellas.

### Buscar, filtrar y ordenar
- Buscador que mira **nombre, nota, ciudad, país, dirección y tipo**, sin importar tildes ni mayúsculas.
- Filtros por tipo (botones), país y ciudad.
- Ordenar por **más recientes, mejor valorados, nombre o distancia** (pide tu ubicación la primera vez y muestra los km en cada tarjeta).
- Contador de resultados («12 de 24 lugares») e indicador de carga.

### Ubicación
1. **Buscador de dirección o nombre** (Nominatim/OpenStreetMap) que muestra **hasta 5 resultados para elegir**. Si el campo está vacío busca por el nombre del sitio + ciudad. Enter busca (ya no envía el formulario).
2. **Usar mi ubicación actual**.
3. **Tocar el mapa** o arrastrar el marcador.

Se guarda la dirección legible (geocodificación inversa) y se rellenan país y ciudad.

### Diseño
- Tema oscuro "Atlas nocturno", pensado primero para **móvil**: barra de navegación inferior (Lista · Mapa · Añadir), filtros deslizables, tarjetas con cabecera de color.
- En **ordenador** (≥ 960 px) la lista y el mapa se ven a la vez; tocar una chincheta resalta su tarjeta y tocar un título centra el mapa.
- Mapa oscuro de CARTO sobre datos de OpenStreetMap.

## Stack técnico

- Frontend estático: HTML, CSS y JavaScript vanilla (sin build tools ni frameworks).
- Backend: [Supabase](https://supabase.com) (Postgres + Auth + API REST vía `@supabase/supabase-js`).
- Mapas: [Leaflet.js](https://leafletjs.com/) + tiles oscuros de CARTO (datos de OpenStreetMap).
- Geocodificación (directa e inversa): [Nominatim](https://nominatim.org/), gratuito y sin API key.

## Puesta en marcha

### 1. Crear el proyecto de Supabase
Crea un proyecto nuevo en [supabase.com](https://supabase.com).

### 2. Ejecutar las migraciones SQL en orden
En el SQL Editor de tu proyecto, ejecuta estos archivos **en este orden**:

1. `01-supabase-setup.sql` — crea la tabla `lugares`.
2. `02-migracion-perfiles.sql` — añade autenticación y perfiles de usuario.
3. `03-migracion-username.sql` — añade el nombre de usuario a los perfiles.
4. `04-migracion-tipo-rutas.sql` — añade el tipo "Rutas" a la lista permitida.
5. `05-migracion-direccion-username-login.sql` — añade el campo de dirección y el login con nombre de usuario.
6. `06-migracion-valoraciones.sql` — crea la tabla `valoraciones` (favoritos y estrellas) con sus políticas RLS.

### 3. Configurar Authentication
En **Authentication → Providers → Email**, activa el proveedor de email. Si quieres que las cuentas nuevas funcionen sin confirmar el correo, desactiva "Confirm email".

### 4. Conectar la app
En `app.js`, sustituye `SUPABASE_URL` y `SUPABASE_PUBLISHABLE_KEY` por los de tu proyecto (Project Settings → API Keys).

### 5. Ejecutar en local
Sirve la carpeta con un servidor estático (por ejemplo, **Live Server** de VS Code). No funciona abriendo `index.html` directamente, ya que usa módulos ES. Para probar en el móvil, abre la IP local del ordenador en el mismo wifi (la ubicación del navegador necesita HTTPS o `localhost`).

## Estructura de archivos

```
sitios-viaje/
├── index.html
├── styles.css
├── app.js
├── 01-supabase-setup.sql
├── 02-migracion-perfiles.sql
├── 03-migracion-username.sql
├── 04-migracion-tipo-rutas.sql
├── 05-migracion-direccion-username-login.sql
└── 06-migracion-valoraciones.sql
```
