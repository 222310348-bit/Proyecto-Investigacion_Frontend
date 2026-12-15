# Proyecto-Investigacion_Frontend

Rediseño en React del portal "Investigación y Desarrollo Tecnológico" del ITS de Lerdo.
Muestra los proyectos de investigación y permite que un administrador los cree, edite
y elimine desde la página. Consume la API de `Proyecto-Investigacion_Backend`.

- **Tecnología:** React 19, Vite, React Router, axios y Tailwind CSS 3.
- **Diseño:** tokens y pantallas exportados de Stitch (`DESIGN.md`).
- **Estructura de carpetas:** ver `ARQUITECTURA.md`.

## Instalación

1. Tener el backend encendido (`npm run dev` en `Proyecto-Investigacion_Backend`).

2. Instalar dependencias:

   ```
   npm install
   ```

3. Copiar `.env.example` como `.env`. En desarrollo no se edita: Vite reenvía `/api` al
   backend en `http://localhost:3000`.

4. Iniciar el sitio:

   ```
   npm run dev
   ```

   Se abre en `http://localhost:5173`, que es la dirección que el backend tiene
   autorizada por defecto en su variable `CORS_ORIGIN`.

## Pantallas

| Dirección | Pantalla |
|---|---|
| `/` | Página principal: portada, módulos, catálogo con buscador y pestañas, Servicios Especializados, Empresas Asociadas y Convocatorias |
| `/proyecto/:id` | Detalle de un proyecto: icono, clave, título, objetivo y participantes |
| `/login` | Inicio de sesión de administrador |
| `/admin` | Tabla para crear, editar y eliminar proyectos (requiere sesión) |
| `/admin/carga-masiva` | Carga masiva de proyectos con la plantilla de Excel (requiere sesión) |
| `/admin/usuarios` | Alta y gestión de administradores (requiere sesión) |

## Notas sobre los datos

- Un proyecto es interno si su clave empieza con `ITSLerdo` y externo si empieza con
  `CONACYT`, igual que en el sitio original y en el backend.
- Los participantes se guardan en el catálogo del backend (tablas `participante` y
  `proyecto_participante`). El formulario los muestra como etiquetas y el backend los
  homologa al guardar.

## Módulos sin base de datos

Servicios Especializados, Empresas Asociadas y Convocatorias no dependen de la base de datos.
Su contenido se edita en `src/utils/modulosUtils.js`:

- **Servicios Especializados:** lista `SERVICIOS_ESPECIALIZADOS`.
- **Empresas Asociadas:** lista `EMPRESAS_ASOCIADAS`, tomada de los proyectos externos registrados.
  Cada empresa lleva las claves de sus proyectos; si el proyecto existe, la clave enlaza a su detalle.
- **Convocatorias:** lista `CONVOCATORIAS`. Mientras esté vacía se muestra el aviso de que no hay
  convocatorias vigentes con el enlace al sitio del ITSL.

Los datos de contacto, las redes, el sitio oficial y los banners están en `src/utils/institucionUtils.js`.
Para cambiar un banner basta con reemplazar la imagen en `public/images` o cambiar su ruta ahí.

## Icono de cada proyecto

Cada proyecto se muestra con un icono. Si el administrador no elige uno («Automático»), se usa el del
área de la clave (POSG, AMBI, SIST, ELEC, INDU) o el de vinculación con empresa en los externos.
El icono elegido se guarda en la columna `ICONO` de la tabla `proyecto` (archivo
`database/03_icono_proyecto.sql` del backend). La lista de iconos está en `src/utils/iconoUtils.js` y
debe coincidir con `src/utils/iconosProyecto.js` del backend.

## Homologación de participantes

Al crear o editar un proyecto, el campo de participantes muestra el historial de
personas ya registradas en los demás proyectos, con cuántos proyectos tiene cada una.
Escribir filtra el historial; un clic agrega el nombre tal como está registrado.

El formulario reconoce a la misma persona aunque esté escrita distinto (acentos,
mayúsculas, títulos como `M.C.`, prefijos como `ITSLerdo:`, punto final u orden de las
palabras) y avisa con un botón para usar el nombre registrado. También avisa cuando un
nombre se parece mucho a otro (le falta una palabra o difiere en una o dos letras).
Se guarda lo que el administrador decida; los avisos no bloquean el guardado.

## Administradores

- Se dan de alta con un correo institucional (`@itslerdo.edu.mx`), que será su usuario.
- La contraseña debe tener mínimo 8 caracteres, una mayúscula, una minúscula, un
  número y un símbolo. El formulario marca cada requisito conforme se cumple.
- Desde el panel se puede cambiar la contraseña de cualquier cuenta y eliminar
  cuentas, excepto la propia.
- `Admin` aparece como «Cuenta de respaldo»: solo ella cambia su propia contraseña y no se
  puede eliminar. El backend marca la cuenta con `respaldo: true` y aplica la misma regla.
- Estas reglas también las valida el backend; el dominio y los requisitos del
  frontend están en `src/utils/usuarioUtils.js`.

## Otros comandos

```
npm run build     Genera la versión de producción en dist/
npm run preview   Sirve la versión de producción para revisarla
npm run lint      Revisa el código con ESLint
```

## Ramas

- `dev`: entorno de desarrollo. Aquí se hacen y se prueban todos los cambios.
- `main`: versión publicada. Solo recibe cambios ya probados desde `dev` (merge o pull request),
  y es la rama que se descarga en el servidor.

## Publicación con Docker (Nginx)

En producción el sitio lo sirve el contenedor `pi-nginx` del stack que se define en el
`docker-compose.yml` de `Proyecto-Investigacion_Backend`. Los pasos de instalación y actualización
están en el README del backend.

- `Dockerfile`: compila el sitio con Node (`npm ci` y `npm run build`) y copia `dist/` a una imagen
  `nginx:1.27-alpine`. Node solo se usa durante la construcción; no queda en la imagen ni en el servidor.
- `nginx/portal.conf`: sirve `index.html` en cualquier ruta que no sea un archivo (para que funcione
  recargar `/login`, `/admin` o `/proyecto/:id`), reenvía `/api/` al contenedor de la API, acepta
  archivos de hasta 3 MB para la carga masiva y guarda en caché los archivos de `assets/`.
- La imagen no usa ningún `.env`: el cliente de la API toma `/api`, que Nginx atiende en el mismo
  puerto que el portal.

Para actualizar el sitio en el servidor después de pasar los cambios a `main`:

```
git pull
docker compose up -d --build nginx     (desde la carpeta del backend)
```

## Publicación en un servidor IIS (alternativa)

El sitio compilado es estático: se sube por FTP a la raíz del portal y no necesita Node en el servidor.

1. Si la API no se publica en el mismo servidor y puerto que el sitio, crear `.env.production` con su
   dirección (ver `.env.example`). Vite la fija al compilar, así que si cambia hay que compilar y subir otra vez.
2. Compilar:

   ```
   npm run build
   ```

3. Subir el **contenido** de `dist/` a la raíz del portal: `index.html`, `assets/`, `images/` y
   `web.config`. `index.html` debe quedar directo en la raíz.

`public/web.config` define `index.html` como documento por defecto y sirve `index.html` en cualquier
ruta que no sea un archivo, una carpeta ni `/api`, para que funcione recargar `/login`, `/admin` o
`/proyecto/:id`. Usa el módulo URL Rewrite de IIS.

Si el sitio responde con error 500, el servidor no tiene URL Rewrite. En ese caso se sustituye el
bloque `<rewrite>` del `web.config` publicado por este:

```xml
<httpErrors errorMode="Custom" existingResponse="Replace">
  <remove statusCode="404" subStatusCode="-1" />
  <error statusCode="404" path="/index.html" responseMode="ExecuteURL" />
</httpErrors>
```

Si también da 500, la sección `httpErrors` está bloqueada en el servidor: se deja solo
`defaultDocument`. El sitio funciona igual, pero recargar en una ruta distinta de `/` da 404.

El backend debe autorizar la dirección del portal en su variable `CORS_ORIGIN`.
