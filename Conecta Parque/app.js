const STORAGE_KEY = "conecta_parque_data_v1";

const parquesBase = [
  {
    id: "parque-central",
    nombre: "Parque Central",
    tiempoLlegada: "7 min",
    distancia: "1.4 km",
    restricciones: "No bicicletas a alta velocidad en zona peatonal.",
    etiquetas: ["sombra", "juegos", "tranquilo"],
    concurrencia: 68,
    aforoMaximo: 150,
    descripcionDetallada:
      "Parque emblemático con amplias áreas verdes, senderos pavimentados, zonas de lectura bajo árboles maduros y vigilancia vecinal constante.",
    servicios:
      "Baños públicos, bancas de madera, juegos infantiles, iluminación LED y zonas de sombra.",
    danos: [
      "Banca de madera con tabla floja cerca del acceso este.",
      "Rociador con fuga leve en el sector de césped norte."
    ],
    mejoras: [
      "Instalar más papeleras de reciclaje junto a las bancas.",
      "Añadir señalización de rutas de caminata."
    ],
    evaluaciones: [
      { puntaje: 5, comentario: "Muy limpio y agradable para pasar la tarde." },
      { puntaje: 4, comentario: "Buen ambiente, solo falta más sombra en el lado sur." }
    ]
  },
  {
    id: "parque-deportivo",
    nombre: "Parque Deportivo Las Palmas",
    tiempoLlegada: "11 min",
    distancia: "2.6 km",
    restricciones: "Uso de cancha sujeto a turnos en horas punta; no mascotas sueltas.",
    etiquetas: ["cancha", "sombra"],
    concurrencia: 94,
    aforoMaximo: 140,
    descripcionDetallada:
      "Espacio diseñado para actividad física, trote y recreación activa, equipado con losa multifuncional, áreas de estiramiento y puntos de hidratación.",
    servicios:
      "Losa deportiva, circuito de trote, bebederos, vestuarios y bancas de descanso.",
    danos: [
      "Malla de protección desgastada en el arco norte."
    ],
    mejoras: [
      "Ampliar el horario de iluminación en la pista de trote.",
      "Colocar un dispensador de agua adicional cerca de la cancha."
    ],
    evaluaciones: [
      { puntaje: 4, comentario: "Excelente para entrenar, suele llenarse después de las 17:00." }
    ]
  },
  {
    id: "parque-mirador",
    nombre: "Parque El Mirador",
    tiempoLlegada: "5 min",
    distancia: "950 m",
    restricciones: "Prohibido hacer ruido alto o encender parrillas.",
    etiquetas: ["tranquilo", "sombra", "juegos"],
    concurrencia: 31,
    aforoMaximo: 100,
    descripcionDetallada:
      "Parque de escala barrial con vista panorámica, ambiente sereno y espacios pensados para caminatas relajadas y visitas familiares de corta duración.",
    servicios:
      "Mirador peatonal, áreas verdes, juegos infantiles y bancas panorámicas.",
    danos: [
      "Reflector lateral con intermitencia en el sendero oeste."
    ],
    mejoras: [
      "Incorporar más plantas nativas de bajo consumo hídrico.",
      "Mejorar la rampa de acceso en la esquina sur."
    ],
    evaluaciones: [
      { puntaje: 5, comentario: "Ideal cuando buscas calma y cercanía." }
    ]
  }
];

function clonarBase() {
  return JSON.parse(JSON.stringify(parquesBase));
}

function cargarParques() {
  try {
    const guardado = localStorage.getItem(STORAGE_KEY);
    if (guardado) {
      return JSON.parse(guardado);
    }
  } catch (err) {
    console.warn("No se pudo leer localStorage:", err);
  }
  return clonarBase();
}

function guardarParques() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(parques));
  } catch (err) {
    console.warn("No se pudo guardar en localStorage:", err);
  }
}

let parques = cargarParques();
let parqueActualId = parques[0].id;
let modoActual = "administrar";
let temporizadorSalida = null;

const parqueSelect = document.getElementById("parqueSelect");
const botonesModo = document.querySelectorAll(".btn-mode");

function getParqueActual() {
  return parques.find((p) => p.id === parqueActualId) || parques[0];
}

function poblarSelectorParques() {
  parqueSelect.innerHTML = parques
    .map((p) => `<option value="${p.id}">${p.nombre}</option>`)
    .join("");
  parqueSelect.value = parqueActualId;
}

function obtenerNivelOcupacion(porcentaje) {
  if (porcentaje >= 75) return "Ocupación alta";
  if (porcentaje >= 45) return "Ocupación media";
  return "Ocupación baja";
}

/* ================= ADMINISTRAR ================= */
function renderAdministrar() {
  const p = getParqueActual();
  const porcentaje = Math.min(100, Math.round((p.concurrencia / p.aforoMaximo) * 100));

  document.getElementById("adminNombreParque").textContent = p.nombre;
  document.getElementById("adminConcurrencia").textContent = `${p.concurrencia} personas`;
  document.getElementById("adminNivelOcupacion").textContent = obtenerNivelOcupacion(porcentaje);
  document.getElementById("adminAforoDetalle").textContent =
    `Capacidad de referencia: ${p.aforoMaximo} personas (${porcentaje}% de ocupación)`;
  document.getElementById("adminBarraOcupacion").style.width = `${porcentaje}%`;

  document.getElementById("adminListaDanos").innerHTML = p.danos.length
    ? p.danos.map((d) => `<li class="item-card">${d}</li>`).join("")
    : `<li class="item-card">Sin daños reportados actualmente.</li>`;

  document.getElementById("adminListaMejoras").innerHTML = p.mejoras.length
    ? p.mejoras.map((m) => `<li class="item-card">${m}</li>`).join("")
    : `<li class="item-card">Sin propuestas de mejora registradas.</li>`;
}

document.getElementById("btnReiniciarDatos").addEventListener("click", () => {
  parques = clonarBase();
  parqueActualId = parques[0].id;
  guardarParques();
  poblarSelectorParques();
  actualizarVista();
});

/* ================= TENGO POCO TIEMPO ================= */
function renderPocoTiempo() {
  const textoBusqueda = document
    .getElementById("buscadorRapido")
    .value.trim()
    .toLowerCase();

  const seleccionadas = Array.from(
    document.querySelectorAll('#preferenciasBox input[type="checkbox"]:checked')
  ).map((cb) => cb.value);

  const filtrados = parques.filter((p) => {
    const cumplePreferencias = seleccionadas.every((pref) => p.etiquetas.includes(pref));
    const coincideTexto =
      !textoBusqueda ||
      p.nombre.toLowerCase().includes(textoBusqueda) ||
      p.restricciones.toLowerCase().includes(textoBusqueda) ||
      p.etiquetas.some((tag) => tag.toLowerCase().includes(textoBusqueda));

    return cumplePreferencias && coincideTexto;
  });

  const contenedor = document.getElementById("resultadosRapidos");

  if (!filtrados.length) {
    contenedor.innerHTML = `
      <div class="item-card">
        <strong>Sin coincidencia exacta</strong>
        <p class="muted">Prueba limpiando el buscador o desmarcando alguna casilla.</p>
      </div>
    `;
    return;
  }

  contenedor.innerHTML = filtrados
    .map((p) => {
      const porcentaje = Math.min(100, Math.round((p.concurrencia / p.aforoMaximo) * 100));
      return `
        <article class="item-card">
          <h3 style="margin: 0 0 0.35rem;">${p.nombre}</h3>
          <div class="card-meta">
            <span class="pill-green">Llegada: ${p.tiempoLlegada}</span>
            <span class="pill-green">Distancia: ${p.distancia}</span>
            <span class="pill-green">${obtenerNivelOcupacion(porcentaje)}</span>
          </div>
          <p style="margin: 0.4rem 0;"><strong>Restricciones:</strong> ${p.restricciones}</p>
          <button
            class="btn-outline-green"
            style="margin-top: 0.45rem;"
            onclick="toggleDetalleRapido('${p.id}')"
            type="button"
          >
            Ver más
          </button>
          <div id="detalle-rapido-${p.id}" class="detail-box hidden">
            ${p.descripcionDetallada}
          </div>
        </article>
      `;
    })
    .join("");
}

window.toggleDetalleRapido = function (id) {
  const box = document.getElementById(`detalle-rapido-${id}`);
  if (box) box.classList.toggle("hidden");
};

document.getElementById("btnActivarAlerta").addEventListener("click", () => {
  const estanciaMin = parseInt(document.getElementById("minutosEstadia").value, 10);
  const avisoMin = parseInt(document.getElementById("minutosAviso").value, 10);
  const cajaAlerta = document.getElementById("estadoAlertaSalida");

  if (!estanciaMin || estanciaMin < 1 || !avisoMin || avisoMin < 1) {
    cajaAlerta.classList.remove("hidden");
    cajaAlerta.textContent = "Ingresa valores válidos mayores a 0 minutos.";
    return;
  }

  if (avisoMin >= estanciaMin) {
    cajaAlerta.classList.remove("hidden");
    cajaAlerta.textContent = "El aviso previo debe ser menor que el tiempo total de permanencia.";
    return;
  }

  if (temporizadorSalida) {
    clearTimeout(temporizadorSalida);
  }

  const esperaParaAvisoMs = (estanciaMin - avisoMin) * 60000;
  const horaSalida = new Date(Date.now() + estanciaMin * 60000).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  });

  cajaAlerta.classList.remove("hidden");
  cajaAlerta.textContent =
    `Aviso programado: te notificaremos ${avisoMin} min antes de tu salida estimada (${horaSalida}).`;

  temporizadorSalida = setTimeout(() => {
    cajaAlerta.textContent =
      `¡Atención! Te quedan ${avisoMin} minutos para salir de ${getParqueActual().nombre}.`;
  }, esperaParaAvisoMs);
});

/* ================= VER MÁS DETALLES ================= */
function renderDetalles() {
  const p = getParqueActual();
  document.getElementById("detalleNombreParque").textContent = p.nombre;
  document.getElementById("detalleDescripcion").textContent = p.descripcionDetallada;
  document.getElementById("detalleServicios").innerHTML =
    `<strong>Servicios y detalles del lugar:</strong> ${p.servicios}<br><strong>Restricciones:</strong> ${p.restricciones}`;

  const promedio = p.evaluaciones.length
    ? (p.evaluaciones.reduce((acc, item) => acc + item.puntaje, 0) / p.evaluaciones.length).toFixed(1)
    : "Sin puntaje";

  document.getElementById("resumenEvaluaciones").innerHTML = `
    <strong>Promedio actual: ${promedio} / 5</strong>
    <ul class="item-list" style="margin-top: 0.5rem;">
      ${p.evaluaciones
        .map(
          (ev) =>
            `<li class="item-card"><strong>${ev.puntaje}/5:</strong> ${ev.comentario || "Sin comentario"}</li>`
        )
        .join("")}
    </ul>
  `;
}

document.getElementById("btnGuardarEvaluacion").addEventListener("click", () => {
  const puntaje = parseInt(document.getElementById("puntuacionVecino").value, 10);
  const comentario = document.getElementById("comentarioVecino").value.trim();
  const parque = getParqueActual();

  parque.evaluaciones.unshift({ puntaje, comentario });
  guardarParques();
  document.getElementById("comentarioVecino").value = "";
  renderDetalles();
});

document.getElementById("btnEnviarDano").addEventListener("click", () => {
  const tipo = document.getElementById("tipoDanoVecino").value.trim();
  const ubicacion = document.getElementById("ubicacionDanoVecino").value.trim();
  const confirmacion = document.getElementById("confirmacionDano");

  if (!tipo) {
    confirmacion.classList.remove("hidden");
    confirmacion.textContent = "Por favor, describe el daño observado.";
    return;
  }

  const parque = getParqueActual();
  const registro = ubicacion ? `${tipo} (${ubicacion})` : tipo;
  parque.danos.unshift(registro);
  guardarParques();

  document.getElementById("tipoDanoVecino").value = "";
  document.getElementById("ubicacionDanoVecino").value = "";

  confirmacion.classList.remove("hidden");
  confirmacion.textContent = `Reporte enviado a Administrar para ${parque.nombre}.`;
  renderAdministrar();
});

document.getElementById("btnEnviarMejora").addEventListener("click", () => {
  const propuesta = document.getElementById("propuestaMejora").value.trim();
  const confirmacion = document.getElementById("confirmacionMejora");

  if (!propuesta) {
    confirmacion.classList.remove("hidden");
    confirmacion.textContent = "Escribe una propuesta de mejora antes de enviarla.";
    return;
  }

  const parque = getParqueActual();
  parque.mejoras.unshift(propuesta);
  guardarParques();

  document.getElementById("propuestaMejora").value = "";
  confirmacion.classList.remove("hidden");
  confirmacion.textContent = `Propuesta registrada para ${parque.nombre}.`;
  renderAdministrar();
});

/* ================= NAVEGACIÓN ENTRE MODOS ================= */
function actualizarVista() {
  document.querySelectorAll(".mode-view").forEach((sec) => sec.classList.add("hidden"));
  document.getElementById(`view-${modoActual}`).classList.remove("hidden");

  botonesModo.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.mode === modoActual);
  });

  renderAdministrar();
  renderPocoTiempo();
  renderDetalles();
}

botonesModo.forEach((btn) => {
  btn.addEventListener("click", () => {
    modoActual = btn.dataset.mode;
    actualizarVista();
  });
});

parqueSelect.addEventListener("change", (e) => {
  parqueActualId = e.target.value;
  document.getElementById("confirmacionDano").classList.add("hidden");
  document.getElementById("confirmacionMejora").classList.add("hidden");
  actualizarVista();
});

document.getElementById("buscadorRapido").addEventListener("input", renderPocoTiempo);

document.querySelectorAll('#preferenciasBox input[type="checkbox"]').forEach((cb) => {
  cb.addEventListener("change", renderPocoTiempo);
});

poblarSelectorParques();
actualizarVista();