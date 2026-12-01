-- ============================================================================
-- 01. CREAR TODA LA BD, TABLAS (EMPRESA SOLPERU)
-- ============================================================================
DROP DATABASE IF EXISTS bd_elecciones_solperu;
CREATE DATABASE bd_elecciones_solperu CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE bd_elecciones_solperu;

CREATE TABLE procesos (
    id_proceso INT AUTO_INCREMENT PRIMARY KEY,
    nombre_proceso VARCHAR(150) NOT NULL,
    descripcion TEXT NOT NULL,
    sede VARCHAR(80) NOT NULL,
    fecha_inicio DATE NOT NULL,
    fecha_fin DATE NOT NULL,
    estado ENUM('ACTIVO', 'INHABILITADO') NOT NULL DEFAULT 'ACTIVO',
    UNIQUE KEY uq_proceso_estado (id_proceso, estado)
);

CREATE TABLE personas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    dni VARCHAR(8) NOT NULL UNIQUE,
    apellidos VARCHAR(80) NOT NULL,
    nombres VARCHAR(80) NOT NULL,
    genero ENUM('M', 'F') NOT NULL,
    fechanacimiento DATE NOT NULL,
    tipocontrato ENUM('DIRECTO', 'TERCERO') NOT NULL,
    telefono VARCHAR(15) NOT NULL,
    direccion VARCHAR(150) NOT NULL,
    area_trabajo VARCHAR(80) NOT NULL,
    cargo VARCHAR(80) NOT NULL,
    fecha_ingreso DATE NOT NULL,
    correo_corporativo VARCHAR(120) UNIQUE
);

CREATE TABLE candidatos (
    id_candidato INT AUTO_INCREMENT PRIMARY KEY,
    id_proceso INT NOT NULL,
    id_persona INT NOT NULL,
    numero_lista INT NOT NULL,
    lista_postulacion VARCHAR(100) NOT NULL,
    lema_campana VARCHAR(150) NOT NULL,
    fecha_inscripcion DATETIME NOT NULL,
    CONSTRAINT fk_candidato_proceso FOREIGN KEY (id_proceso) REFERENCES procesos(id_proceso),
    CONSTRAINT fk_candidato_persona FOREIGN KEY (id_persona) REFERENCES personas(id),
    CONSTRAINT uq_candidato_proceso UNIQUE (id_proceso, id_persona)
);

CREATE TABLE propuestas (
    id_propuesta INT AUTO_INCREMENT PRIMARY KEY,
    id_candidato INT NOT NULL,
    codigo_propuesta VARCHAR(15) NOT NULL,
    titulo VARCHAR(120) NOT NULL,
    descripcion TEXT NOT NULL,
    eje_tematico VARCHAR(60) NOT NULL,
    plazo_ejecucion VARCHAR(40) NOT NULL,
    CONSTRAINT fk_propuesta_candidato FOREIGN KEY (id_candidato) REFERENCES candidatos(id_candidato)
);

CREATE TABLE votos (
    id_voto INT AUTO_INCREMENT PRIMARY KEY,
    id_proceso INT NOT NULL,
    estado_proceso ENUM('ACTIVO', 'INHABILITADO') NOT NULL DEFAULT 'ACTIVO',
    id_persona INT NOT NULL,
    id_candidato INT NOT NULL,
    fecha_voto DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    canal_voto ENUM('WEB', 'APP_MOVIL', 'CABINA_SEDE') NOT NULL DEFAULT 'WEB',
    CONSTRAINT chk_solo_proceso_activo CHECK (estado_proceso = 'ACTIVO'),
    CONSTRAINT fk_voto_proceso_activo FOREIGN KEY (id_proceso, estado_proceso)
        REFERENCES procesos(id_proceso, estado),
    CONSTRAINT fk_voto_persona FOREIGN KEY (id_persona) REFERENCES personas(id),
    CONSTRAINT fk_voto_candidato FOREIGN KEY (id_candidato) REFERENCES candidatos(id_candidato),
    CONSTRAINT uq_voto_unico UNIQUE (id_proceso, id_persona)
);


-- ============================================================================
-- INSERCIÓN DIRECTA: INSERT INTO Tabla VALUES ...
-- 02. 3 procesos de SOLPERU (en cada uno inscribir a 3 candidatos)
-- 03. A cada candidato 3 propuestas (27 propuestas en total)
-- 04. 20 personas distintas a las del paso 2 (trabajadores votantes)
-- 05. Uno de los procesos INHABILITADO (no se puede sufragar)
-- ============================================================================

-- ----------------------------------------------------------------------------
-- PASO 02 y PASO 05: 3 Procesos de SOLPERU (el proceso 3 queda INHABILITADO)
-- ----------------------------------------------------------------------------
INSERT INTO procesos VALUES
(0, 'Elección Comité de Seguridad y Salud en el Trabajo - SOLPERU 2026', 'Elección de representantes titulares y suplentes ante el CSST.', 'Sede Central Lima', '2026-12-01', '2026-12-10', 'ACTIVO'),
(0, 'Elección Comité de Bienestar Laboral y Cultura - SOLPERU 2026', 'Selección del comité encargado de clima laboral, deporte y convenios.', 'Todas las Sedes', '2026-12-02', '2026-12-12', 'ACTIVO'),
(0, 'Elección Representantes de Planta y Logística - SOLPERU 2026', 'Proceso suspendido temporalmente por reestructuración de turnos.', 'Planta Industrial Sur', '2026-12-05', '2026-12-15', 'INHABILITADO');

-- ----------------------------------------------------------------------------
-- PASO 02: 9 Colaboradores de SOLPERU que serán candidatos (IDs 1 al 9)
-- Columnas: id, dni, apellidos, nombres, genero, fechanacimiento, tipocontrato, telefono, direccion, area_trabajo, cargo, fecha_ingreso, correo_corporativo
-- ----------------------------------------------------------------------------
INSERT INTO personas VALUES
(0, '41234501', 'Mendoza Ríos', 'Lucía', 'F', '1990-04-12', 'DIRECTO', '987654301', 'Av. Arequipa 1240, Lince', 'Seguridad Industrial', 'Supervisora SSOMA', '2020-03-15', 'lmendoza@solperu.com.pe'),
(0, '41234502', 'Quispe Huamán', 'Carlos', 'M', '1988-09-23', 'DIRECTO', '987654302', 'Jr. Los Pinos 450, Los Olivos', 'Operaciones', 'Jefe de Turno', '2019-07-01', 'cquispe@solperu.com.pe'),
(0, '41234503', 'Salazar Paredes', 'Valeria', 'F', '1993-11-05', 'DIRECTO', '987654303', 'Calle Las Begonias 310, San Isidro', 'Recursos Humanos', 'Analista de Bienestar', '2021-01-10', 'vsalazar@solperu.com.pe'),
(0, '41234504', 'Rojas Chávez', 'Mateo', 'M', '1987-02-18', 'DIRECTO', '987654304', 'Av. Brasil 2180, Jesús María', 'Administración', 'Coordinador Administrativo', '2018-05-20', 'mrojas@solperu.com.pe'),
(0, '41234505', 'Castro Delgado', 'Sofía', 'F', '1995-06-30', 'TERCERO', '987654305', 'Av. Javier Prado 4510, Surco', 'Atención al Cliente', 'Líder de Experiencia', '2022-02-14', 'scastro@solperu.com.pe'),
(0, '41234506', 'Navarro Vega', 'Diego', 'M', '1991-12-09', 'DIRECTO', '987654306', 'Calle Schell 520, Miraflores', 'Tecnología', 'Ingeniero de Sistemas', '2020-08-03', 'dnavarro@solperu.com.pe'),
(0, '41234507', 'Paredes Soto', 'Camila', 'F', '1992-07-19', 'DIRECTO', '987654307', 'Av. Faucett 1890, Callao', 'Logística', 'Analista de Despacho', '2021-06-15', 'cparedes@solperu.com.pe'),
(0, '41234508', 'Vargas León', 'Andrés', 'M', '1986-03-27', 'TERCERO', '987654308', 'Mz. B Lt. 14, Villa El Salvador', 'Almacén', 'Supervisor de Inventarios', '2017-11-02', 'avargas@solperu.com.pe'),
(0, '41234509', 'Flores Cruz', 'Elena', 'F', '1994-10-14', 'DIRECTO', '987654309', 'Av. La Marina 2650, San Miguel', 'Control de Calidad', 'Inspectora de Calidad', '2022-09-01', 'eflores@solperu.com.pe');

-- ----------------------------------------------------------------------------
-- PASO 02: Inscribir 3 candidatos en cada uno de los 3 procesos (IDs 1 al 9)
-- ----------------------------------------------------------------------------
INSERT INTO candidatos VALUES
(0, 1, 1, 1, 'Lista 1 - Trabajo Seguro SOLPERU', 'Cero accidentes, compromiso de todos.', '2026-11-20 09:30:00'),
(0, 1, 2, 2, 'Lista 2 - Prevención Total', 'Tecnología y salud al servicio del trabajador.', '2026-11-20 11:15:00'),
(0, 1, 3, 3, 'Lista 3 - Cultura Preventiva', 'Tu bienestar es nuestra prioridad diaria.', '2026-11-21 10:00:00'),
(0, 2, 4, 1, 'Lista A - Integración SOLPERU', 'Creciendo juntos dentro y fuera de la oficina.', '2026-11-21 14:20:00'),
(0, 2, 5, 2, 'Lista B - Bienestar Activo', 'Salud física, mental y unión en equipo.', '2026-11-22 09:45:00'),
(0, 2, 6, 3, 'Lista C - Innovación y Clima', 'Beneficios reales a un clic de distancia.', '2026-11-22 16:10:00'),
(0, 3, 7, 1, 'Lista Roja - Fuerza Logística', 'Turnos justos y seguridad en cada operación.', '2026-11-23 08:40:00'),
(0, 3, 8, 2, 'Lista Azul - Eficiencia en Planta', 'Reconocimiento y capacitación para nuestra gente.', '2026-11-23 12:30:00'),
(0, 3, 9, 3, 'Lista Verde - Calidad y Orden', 'Espacios dignos, ordenados y seguros.', '2026-11-24 15:00:00');

-- ----------------------------------------------------------------------------
-- PASO 03: Registrar 3 propuestas a cada candidato (9 candidatos x 3 = 27)
-- ----------------------------------------------------------------------------
INSERT INTO propuestas VALUES
(0, 1, 'PROP-01', 'Inspecciones mensuales de seguridad', 'Recorridos preventivos en todas las sedes de SOLPERU.', 'Prevención', 'Corto plazo (1-3 meses)'),
(0, 1, 'PROP-02', 'Renovación de EPP', 'Entrega puntual y mejora de equipos de protección personal.', 'Equipamiento', 'Inmediato (1 mes)'),
(0, 1, 'PROP-03', 'Brigadas de emergencia', 'Capacitación práctica trimestral en primeros auxilios.', 'Capacitación', 'Mediano plazo (3-6 meses)'),
(0, 2, 'PROP-04', 'Reporte digital de incidentes', 'App interna para reportar condiciones inseguras al instante.', 'Tecnología', 'Mediano plazo (3-6 meses)'),
(0, 2, 'PROP-05', 'Pausas activas diarias', 'Rutinas ergonómicas guiadas para oficina y planta.', 'Salud', 'Inmediato (1 mes)'),
(0, 2, 'PROP-06', 'Señalética renovada', 'Actualización de rutas de evacuación y zonas de riesgo.', 'Infraestructura', 'Corto plazo (1-3 meses)'),
(0, 3, 'PROP-07', 'Chequeos médicos preventivos', 'Campañas semestrales de salud ocupacional en sede.', 'Salud', 'Mediano plazo (3-6 meses)'),
(0, 3, 'PROP-08', 'Inducción reforzada', 'Taller obligatorio de seguridad para personal nuevo.', 'Inducción', 'Inmediato (1 mes)'),
(0, 3, 'PROP-09', 'Buzón anónimo de seguridad', 'Canal confidencial para alertas laborales.', 'Participación', 'Inmediato (1 mes)'),
(0, 4, 'PROP-10', 'Convenios educativos', 'Descuentos en institutos y universidades para colaboradores.', 'Desarrollo', 'Mediano plazo (3-6 meses)'),
(0, 4, 'PROP-11', 'Reconocimiento al desempeño', 'Premiación trimestral a los valores SOLPERU.', 'Clima Laboral', 'Corto plazo (1-3 meses)'),
(0, 4, 'PROP-12', 'Olimpiadas internas SOLPERU', 'Campeonato deportivo interáreas anual.', 'Integración', 'Largo plazo (6-12 meses)'),
(0, 5, 'PROP-13', 'Comedor saludable', 'Mejora nutricional y opciones balanceadas en el menú.', 'Bienestar', 'Corto plazo (1-3 meses)'),
(0, 5, 'PROP-14', 'Apoyo psicológico laboral', 'Sesiones gratuitas de orientación emocional.', 'Salud Mental', 'Inmediato (1 mes)'),
(0, 5, 'PROP-15', 'Celebración de fechas clave', 'Actividades familiares y días festivos corporativos.', 'Cultura', 'Mediano plazo (3-6 meses)'),
(0, 6, 'PROP-16', 'Portal de beneficios SOLPERU', 'Plataforma web con cupones y convenios vigentes.', 'Digitalización', 'Mediano plazo (3-6 meses)'),
(0, 6, 'PROP-17', 'Voluntariado corporativo', 'Jornadas sociales trimestrales en la comunidad.', 'Responsabilidad Social', 'Corto plazo (1-3 meses)'),
(0, 6, 'PROP-18', 'Encuestas de clima semestrales', 'Seguimiento transparente de mejoras internas.', 'Gestión', 'Inmediato (1 mes)'),
(0, 7, 'PROP-19', 'Optimización de turnos', 'Rotación equitativa de horarios en almacén.', 'Organización', 'Inmediato (1 mes)'),
(0, 7, 'PROP-20', 'Mantenimiento de montacargas', 'Revisión técnica quincenal certificada.', 'Seguridad', 'Inmediato (1 mes)'),
(0, 7, 'PROP-21', 'Vestuarios renovados', 'Ampliación de casilleros y duchas en planta.', 'Infraestructura', 'Mediano plazo (3-6 meses)'),
(0, 8, 'PROP-22', 'Bono por cero mermas', 'Incentivo grupal por cumplimiento de metas logísticas.', 'Productividad', 'Corto plazo (1-3 meses)'),
(0, 8, 'PROP-23', 'Capacitación en gestión de inventarios', 'Cursos técnicos certificados para operarios.', 'Capacitación', 'Mediano plazo (3-6 meses)'),
(0, 8, 'PROP-24', 'Iluminación LED en zonas de carga', 'Mejora visual en patios de maniobra nocturna.', 'Infraestructura', 'Corto plazo (1-3 meses)'),
(0, 9, 'PROP-25', 'Reuniones semanales de mejora', 'Espacio de 20 minutos para propuestas del equipo.', 'Comunicación', 'Inmediato (1 mes)'),
(0, 9, 'PROP-26', 'Orden y limpieza 5S', 'Implementación de estándares 5S en todas las áreas.', 'Calidad', 'Corto plazo (1-3 meses)'),
(0, 9, 'PROP-27', 'Movilidad corporativa', 'Rutas de acercamiento en horarios de salida nocturna.', 'Transporte', 'Mediano plazo (3-6 meses)');

-- ----------------------------------------------------------------------------
-- PASO 04: Registrar 20 personas distintas a las del paso 2 (IDs 10 al 29)
-- ----------------------------------------------------------------------------
INSERT INTO personas VALUES
(0, '42000010', 'Gutiérrez Díaz', 'Alejandro', 'M', '1989-01-15', 'DIRECTO', '991000010', 'Av. Universitaria 1520, San Martín de Porres', 'Contabilidad', 'Analista Contable', '2019-04-10', 'agutierrez@solperu.com.pe'),
(0, '42000011', 'Morales Luna', 'Beatriz', 'F', '1994-05-22', 'DIRECTO', '991000011', 'Jr. Huallaga 840, Cercado de Lima', 'Ventas', 'Ejecutiva Comercial', '2021-08-16', 'bmorales@solperu.com.pe'),
(0, '42000012', 'Herrera Ramos', 'César', 'M', '1985-11-08', 'TERCERO', '991000012', 'Av. Tomás Valle 910, Independencia', 'Operaciones', 'Operador Senior', '2016-02-01', 'cherrera@solperu.com.pe'),
(0, '42000013', 'Silva Mendoza', 'Daniela', 'F', '1996-03-19', 'DIRECTO', '991000013', 'Calle Bolívar 320, Pueblo Libre', 'Marketing', 'Especialista Digital', '2022-05-11', 'dsilva@solperu.com.pe'),
(0, '42000014', 'Castillo Peña', 'Eduardo', 'M', '1991-08-29', 'DIRECTO', '991000014', 'Av. Colonial 3450, Bellavista', 'Logística', 'Coordinador de Transporte', '2020-10-05', 'ecastillo@solperu.com.pe'),
(0, '42000015', 'Reyes Ortiz', 'Fernanda', 'F', '1993-12-03', 'DIRECTO', '991000015', 'Av. San Borja Sur 615, San Borja', 'Recursos Humanos', 'Generalista de RR.HH.', '2021-03-22', 'freyes@solperu.com.pe'),
(0, '42000016', 'Chávez Silva', 'Gabriel', 'M', '1990-07-11', 'TERCERO', '991000016', 'Jr. Tacna 412, Magdalena del Mar', 'Tecnología', 'Soporte Técnico TI', '2019-11-18', 'gchavez@solperu.com.pe'),
(0, '42000017', 'Vega Núñez', 'Helena', 'F', '1988-06-25', 'DIRECTO', '991000017', 'Av. Angamos Este 1840, Surquillo', 'Finanzas', 'Analista Financiera', '2018-09-03', 'hvega@solperu.com.pe'),
(0, '42000018', 'Mendoza Castro', 'Iván', 'M', '1992-02-14', 'TERCERO', '991000018', 'Av. Pachacútec 2100, Villa María del Triunfo', 'Almacén', 'Auxiliar de Almacén', '2021-07-19', 'imendoza@solperu.com.pe'),
(0, '42000019', 'Ríos Paredes', 'Juliana', 'F', '1997-09-07', 'DIRECTO', '991000019', 'Av. Petit Thouars 3120, San Isidro', 'Atención al Cliente', 'Asesora de Servicio', '2023-01-09', 'jrios@solperu.com.pe'),
(0, '42000020', 'Huamán Flores', 'Kevin', 'M', '1995-04-28', 'TERCERO', '991000020', 'Av. Próceres de la Independencia 1890, SJL', 'Producción', 'Técnico de Planta', '2022-04-04', 'khuaman@solperu.com.pe'),
(0, '42000021', 'Delgado Vargas', 'Laura', 'F', '1987-10-16', 'DIRECTO', '991000021', 'Calle Los Álamos 215, La Molina', 'Legal', 'Abogada Corporativa', '2017-06-12', 'ldelgado@solperu.com.pe'),
(0, '42000022', 'Soto Rojas', 'Marcos', 'M', '1989-12-30', 'DIRECTO', '991000022', 'Av. Venezuela 1420, Breña', 'Compras', 'Comprador Senior', '2019-01-21', 'msoto@solperu.com.pe'),
(0, '42000023', 'León Salazar', 'Natalia', 'F', '1994-08-04', 'DIRECTO', '991000023', 'Av. El Sol 540, Chorrillos', 'Calidad', 'Analista de Aseguramiento', '2021-11-15', 'nleon@solperu.com.pe'),
(0, '42000024', 'Cruz Navarro', 'Óscar', 'M', '1986-05-17', 'TERCERO', '991000024', 'Av. Túpac Amaru 3210, Comas', 'Distribución', 'Jefe de Flota', '2016-08-29', 'ocruz@solperu.com.pe'),
(0, '42000025', 'Paredes Gómez', 'Patricia', 'F', '1991-03-09', 'DIRECTO', '991000025', 'Av. Benavides 3890, Santiago de Surco', 'Tesorería', 'Especialista de Pagos', '2020-02-17', 'pparedes@solperu.com.pe'),
(0, '42000026', 'Ramos Quispe', 'Rodrigo', 'M', '1984-07-21', 'TERCERO', '991000026', 'Av. Nicolás Ayllón 4120, Ate', 'Mantenimiento', 'Técnico Electromecánico', '2015-10-12', 'rramos@solperu.com.pe'),
(0, '42000027', 'Ortiz Mendoza', 'Sandra', 'F', '1996-11-26', 'DIRECTO', '991000027', 'Calle Shell 180, Miraflores', 'Ventas', 'Ejecutiva Corporativa', '2022-08-08', 'sortiz@solperu.com.pe'),
(0, '42000028', 'Núñez Díaz', 'Tomás', 'M', '1983-01-31', 'TERCERO', '991000028', 'Jr. Cusco 650, Magdalena del Mar', 'Seguridad Patrimonial', 'Coordinador de Seguridad', '2015-03-16', 'tnunez@solperu.com.pe'),
(0, '42000029', 'Gómez Herrera', 'Úrsula', 'F', '1992-09-13', 'DIRECTO', '991000029', 'Av. Salaverry 2410, Jesús María', 'Administración', 'Asistente de Gerencia', '2020-06-01', 'ugomez@solperu.com.pe');

-- ----------------------------------------------------------------------------
-- PASO 05: Sufragio solo en procesos ACTIVOS (1 y 2)
-- El proceso 3 (Planta y Logística) está INHABILITADO: no recibe votos
-- ----------------------------------------------------------------------------
INSERT INTO votos VALUES
(0, 1, 'ACTIVO', 10, 1, '2026-12-01 09:10:00', 'WEB'),
(0, 1, 'ACTIVO', 11, 2, '2026-12-01 09:25:00', 'APP_MOVIL'),
(0, 1, 'ACTIVO', 12, 1, '2026-12-01 10:05:00', 'CABINA_SEDE'),
(0, 2, 'ACTIVO', 13, 4, '2026-12-02 08:50:00', 'WEB'),
(0, 2, 'ACTIVO', 14, 5, '2026-12-02 11:15:00', 'APP_MOVIL');

SELECT * FROM procesos;
SELECT * FROM personas;
SELECT * FROM candidatos;
SELECT * FROM propuestas;
SELECT * FROM votos;