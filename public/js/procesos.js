const procesoDemo = {
  nombre_proceso: "Elección de representantes de comités 2026-II",
  descripcion:
    "Elegir a los representantes de los comités de seguridad, bienestar y capacitación para el periodo 2027-2028.",
  sede: "Todas las sedes",
  fecha_inicio: "2026-12-15",
  fecha_fin: "2026-12-15",
  estado: "ACTIVO",
};

const candidatosDemo = [
  {
    nombre: "Carlos Mendoza Ríos",
    slogan: "Experiencia que representa",
    propuestas: [
      "Mejorar los canales de atención al trabajador.",
      "Promover capacitaciones por área.",
      "Impulsar un plan de seguridad y salud en el trabajo.",
    ],
  },
  {
    nombre: "Lucía Fernández Soto",
    slogan: "Tu voz, nuestra fuerza",
    propuestas: [
      "Gestionar beneficios adicionales para el personal.",
      "Realizar evaluaciones semestrales de clima laboral.",
      "Abrir un espacio mensual de diálogo con la gerencia.",
    ],
  },
  {
    nombre: "Jorge Salas Paredes",
    slogan: "Compromiso y transparencia",
    propuestas: [
      "Publicar los acuerdos del comité de forma trimestral.",
      "Supervisar el cumplimiento de los convenios colectivos.",
      "Implementar un buzón de consultas anónimo.",
    ],
  },
  {
    nombre: "Rosa Medina Vargas",
    slogan: "Bienestar para todos",
    propuestas: [
      "Ampliar la cobertura del servicio médico.",
      "Organizar actividades de bienestar y deporte.",
      "Coordinar apoyo social para casos de emergencia.",
    ],
  },
];

const tituloProceso = document.getElementById("tituloProceso");
const objetivoProceso = document.getElementById("objetivoProceso");
const infoProceso = document.getElementById("infoProceso");
const listaCandidatos = document.getElementById("listaCandidatos");

function dibujarProceso(proceso, candidatos) {
  tituloProceso.textContent = proceso.nombre_proceso;
  objetivoProceso.textContent = proceso.descripcion;

  infoProceso.innerHTML = `
    <div class="info__dato">
      <span>Sede</span> <strong>${proceso.sede}</strong>
    </div>
    <div class="info__dato">
      <span>Inicio</span> <strong>${formatearFecha(proceso.fecha_inicio)}</strong>
    </div>
    <div class="info__dato">
      <span>Fin</span> <strong>${formatearFecha(proceso.fecha_fin)}</strong>
    </div>
    <div class="info__dato">
      <span>Estado</span> <strong>${proceso.estado}</strong>
    </div>
    <div class="info__dato">
      <span>Candidatos</span> <strong>${candidatos.length} de 5</strong>
    </div>
  `;

  if (candidatos.length === 0) {
    listaCandidatos.innerHTML = `
      <p class="nota">Este proceso todavía no tiene candidatos registrados.</p>`;
    return;
  }

  listaCandidatos.innerHTML = candidatos
    .map(
      (candidato) => `
      <article class="candidato">
        <h3 class="candidato__nombre">${candidato.nombre}</h3>
        <p class="candidato__slogan">“${candidato.slogan}”</p>
        <p class="candidato__subtitulo">Propuestas</p>
        <ol class="candidato__propuestas">
          ${(candidato.propuestas || []).map((propuesta) => `<li>${propuesta.titulo || propuesta}</li>`).join("")}
        </ol>
      </article>`,
    )
    .join("");
}

async function cargarProceso() {
  try {
    const proceso = await obtenerJSON("/procesos/1");
    const candidatos = await obtenerJSON("/candidatos?proceso=1");
    dibujarProceso(proceso, candidatos);
  } catch (e) {
    console.warn("Se muestran datos de prueba:", e.message);
    dibujarProceso(procesoDemo, candidatosDemo);
  }
}

cargarProceso();
