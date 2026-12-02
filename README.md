# Sistema de Elecciones SOLPERU

Aplicación web para el sufragio de representantes de comités en SOLPERU. Permite gestionar procesos de elección, candidatos, propuestas y trabajadores, emitir el voto por DNI y consultar los resultados.

## Video de demostración

<video src="./video/demo.mp4" controls></video>

https://github.com/user-attachments/assets/b6c2ee22-7df0-41ae-b8fc-cfa1d46fce96

Si el video no se visualiza, puedes [verlo en YouTube](https://youtu.be/2B8TNtqvybA).

## Requisitos

- Node.js
- MySQL

## Instalación

1. Instalar las dependencias:

   ```bash
   npm install
   ```

2. Crear el archivo `.env` desde `.env.example` y configurar la conexión:

   ```env
   PORT=3000
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=
   DB_CONNECTION_LIMIT=10
   ```

3. Crear la base de datos: Abrir el archivo `database/db.sql` en MySQL Workbench y ejecutar el script. Este crea la base `bd_elecciones_solperu` con sus tablas y datos de ejemplo.

## Ejecución

```bash
node src/server.js
```

Luego abrir [http://localhost:3000](http://localhost:3000).

## Páginas

- **INICIO:** Resultados del proceso.
- **PROCESOS:** Procesos, candidatos y propuestas.
- **TRABAJADORES:** Registro y listado del personal.
- **SUFRAGIO:** Validar DNI, elegir candidato y confirmar el voto.

## Reglas

- Solo se puede votar en procesos con estado `ACTIVO`.
- Cada DNI puede votar una sola vez por proceso.
- El votante confirma su elección antes de registrar el voto.
- Los resultados se muestran ordenados por cantidad de votos.
