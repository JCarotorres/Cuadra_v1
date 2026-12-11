// ==============================
// VARIABLES GLOBALES
// ==============================

let horarios = [];
let empleados = [];
let asignaciones = [];
let datosExcel = [];
let datosEmpleadosExcel = [];
let vistaActual = "dashboard";
let tarjetaDetalleActiva = null;
let cedulaEmpleadoEnEdicion = "";

// ==============================
// INICIO
// ==============================

document.addEventListener("DOMContentLoaded", () => {
    cargarHorarios();
    cargarEmpleados();
    cargarAsignaciones();
    cambiarVista("dashboard");

    const formHorario = document.getElementById("formHorario");
    if (formHorario) {
        formHorario.addEventListener("submit", guardarHorario);
    }

    const formEmpleado = document.getElementById("formEmpleado");
    if (formEmpleado) {
        formEmpleado.addEventListener("submit", guardarEmpleado);
    }

    const formAsignacion = document.getElementById("formAsignacion");
    if (formAsignacion) {
        formAsignacion.addEventListener("submit", guardarAsignacion);
    }

    const archivoExcel = document.getElementById("archivoExcel");
    if (archivoExcel) {
        archivoExcel.addEventListener("change", leerExcel);
    }

    const btnImportarExcel = document.getElementById("btnImportarExcel");
    if (btnImportarExcel) {
        btnImportarExcel.addEventListener("click", importarExcel);
    }

    const archivoEmpleadosExcel = document.getElementById("archivoEmpleadosExcel");
    if (archivoEmpleadosExcel) {
        archivoEmpleadosExcel.addEventListener("change", leerEmpleadosExcel);
    }

    const btnImportarEmpleadosExcel = document.getElementById("btnImportarEmpleadosExcel");
    if (btnImportarEmpleadosExcel) {
        btnImportarEmpleadosExcel.addEventListener("click", importarEmpleadosExcel);
    }

    configurarClasificacion();
});

// ==============================
// NAVEGACIÓN DE VISTAS Y DETALLE DE TARJETAS
// ==============================

function cambiarVista(vista) {
    vistaActual = vista;

    const itemsMenu = document.querySelectorAll("#menuNavegacion li");
    itemsMenu.forEach((li) => {
        li.classList.toggle("active", li.dataset.vista === vista);
    });

    const tituloPagina = document.getElementById("tituloPagina");
    const vistaDashboard = document.getElementById("vistaDashboard");
    const seccionHorarios = document.getElementById("seccionHorarios");
    const seccionEmpleados = document.getElementById("seccionEmpleados");
    const seccionAsignaciones = document.getElementById("seccionAsignaciones");
    const seccionProximamente = document.getElementById("seccionProximamente");
    const tituloProximamente = document.getElementById("tituloProximamente");

    const nombresVista = {
        dashboard: "Dashboard",
        horarios: "Tipos de Horarios",
        empleados: "Empleados",
        asignaciones: "Asignación Mensual",
        turnos: "Turnos Registrados",
        cruces: "Cruce de Turnos",
        reportes: "Reportes",
        configuracion: "Configuración"
    };

    if (tituloPagina) {
        tituloPagina.textContent = nombresVista[vista] || "Dashboard";
    }

    if (vistaDashboard) vistaDashboard.style.display = "none";
    if (seccionHorarios) seccionHorarios.style.display = "none";
    if (seccionEmpleados) seccionEmpleados.style.display = "none";
    if (seccionAsignaciones) seccionAsignaciones.style.display = "none";
    if (seccionProximamente) seccionProximamente.style.display = "none";

    if (vista === "dashboard") {
        if (vistaDashboard) vistaDashboard.style.display = "block";
        if (tarjetaDetalleActiva) {
            renderizarDetalleTarjeta(tarjetaDetalleActiva);
        }
    } else if (vista === "horarios") {
        if (seccionHorarios) seccionHorarios.style.display = "block";
    } else if (vista === "empleados") {
        if (seccionEmpleados) seccionEmpleados.style.display = "block";
    } else if (vista === "asignaciones") {
        if (seccionAsignaciones) seccionAsignaciones.style.display = "block";
    } else {
        if (tituloProximamente) {
            tituloProximamente.textContent = `${nombresVista[vista] || "Módulo"} (En preparación)`;
        }
        if (seccionProximamente) seccionProximamente.style.display = "block";
    }
}

function abrirDetalleTarjeta(tipo) {
    if (tarjetaDetalleActiva === tipo) {
        cerrarDetalleTarjeta();
        return;
    }

    tarjetaDetalleActiva = tipo;
    renderizarDetalleTarjeta(tipo);
}

function cerrarDetalleTarjeta() {
    tarjetaDetalleActiva = null;
    const panel = document.getElementById("panelDetalleTarjeta");
    if (panel) panel.style.display = "none";
}

function renderizarDetalleTarjeta(tipo) {
    const panel = document.getElementById("panelDetalleTarjeta");
    const titulo = document.getElementById("tituloDetalleTarjeta");
    const subtitulo = document.getElementById("subtituloDetalleTarjeta");
    const contenido = document.getElementById("contenidoDetalleTarjeta");
    const btnIr = document.getElementById("btnIrModuloDetalle");

    if (!panel || !titulo || !subtitulo || !contenido || !btnIr) return;

    panel.style.display = "block";

    if (tipo === "horarios") {
        titulo.textContent = "Detalle de Tipos de Horarios";
        subtitulo.textContent = "Resumen de códigos configurados, clasificación y jornada.";
        btnIr.onclick = () => cambiarVista("horarios");

        const conteoClasificacion = {};
        horarios.forEach((h) => {
            const c = h.clasificacion || "Laboral";
            conteoClasificacion[c] = (conteoClasificacion[c] || 0) + 1;
        });

        const chips = Object.entries(conteoClasificacion)
            .map(([clave, cant]) => `<span class="chip-info">${clave}: ${cant}</span>`)
            .join("");

        const filas = horarios.length
            ? horarios
                  .map(
                      (h) => `
                <tr>
                    <td><strong>${h.codigo}</strong></td>
                    <td>${h.clasificacion}</td>
                    <td>${h.jornada}</td>
                    <td>${h.entrada || "-"}</td>
                    <td>${h.salida || "-"}</td>
                    <td>${formatearHorasEnteras(h.horas) || "-"}</td>
                </tr>`
                  )
                  .join("")
            : `<tr><td colspan="6">No hay tipos de horarios registrados.</td></tr>`;

        contenido.innerHTML = `
            <div class="detalle-resumen-chips">${chips || '<span class="chip-info">Sin registros</span>'}</div>
            <table>
                <thead>
                    <tr>
                        <th>Código</th>
                        <th>Clasificación</th>
                        <th>Jornada</th>
                        <th>Entrada</th>
                        <th>Salida</th>
                        <th>Horas</th>
                    </tr>
                </thead>
                <tbody>${filas}</tbody>
            </table>
        `;
    } else if (tipo === "empleados") {
        titulo.textContent = "Detalle de Empleados";
        subtitulo.textContent = "Resumen de personal registrado y cantidad de tramos horarios en el mes.";
        btnIr.onclick = () => cambiarVista("empleados");

        const activos = empleados.filter((e) => e.estado === "Activo").length;
        const inactivos = empleados.length - activos;

        const filas = empleados.length
            ? empleados
                  .map(
                      (e) => `
                <tr>
                    <td><strong>${e.cedula}</strong></td>
                    <td>${e.nombre}</td>
                    <td>${e.cargo}</td>
                    <td>${e.area || "-"}</td>
                    <td>${e.estado}</td>
                    <td>${obtenerResumenHorariosEmpleado(e.cedula)}</td>
                </tr>`
                  )
                  .join("")
            : `<tr><td colspan="6">No hay empleados registrados.</td></tr>`;

        contenido.innerHTML = `
            <div class="detalle-resumen-chips">
                <span class="chip-info">Total: ${empleados.length}</span>
                <span class="chip-info">Activos: ${activos}</span>
                <span class="chip-info">Inactivos: ${inactivos}</span>
            </div>
            <table>
                <thead>
                    <tr>
                        <th>Cédula (C.C)</th>
                        <th>Nombre</th>
                        <th>Cargo</th>
                        <th>Área</th>
                        <th>Estado</th>
                        <th>Horarios en el Mes</th>
                    </tr>
                </thead>
                <tbody>${filas}</tbody>
            </table>
        `;
    } else if (tipo === "asignaciones") {
        titulo.textContent = "Detalle de Asignaciones Mensuales";
        subtitulo.textContent = "Periodos de horarios asignados a empleados dentro del mes.";
        btnIr.onclick = () => cambiarVista("asignaciones");

        const filas = asignaciones.length
            ? asignaciones
                  .map((a) => {
                      const emp = empleados.find((e) => e.cedula === a.cedula);
                      return `
                <tr>
                    <td><strong>${a.cedula}</strong></td>
                    <td>${emp ? emp.nombre : "Empleado no encontrado"}</td>
                    <td><strong>${a.codigoHorario}</strong></td>
                    <td>${a.fechaInicio}</td>
                    <td>${a.fechaFin}</td>
                    <td>${a.detalle || "-"}</td>
                </tr>`;
                  })
                  .join("")
            : `<tr><td colspan="6">No hay asignaciones registradas.</td></tr>`;

        contenido.innerHTML = `
            <div class="detalle-resumen-chips">
                <span class="chip-info">Total asignaciones: ${asignaciones.length}</span>
            </div>
            <table>
                <thead>
                    <tr>
                        <th>Cédula (C.C)</th>
                        <th>Empleado</th>
                        <th>Horario</th>
                        <th>Desde</th>
                        <th>Hasta</th>
                        <th>Detalle</th>
                    </tr>
                </thead>
                <tbody>${filas}</tbody>
            </table>
        `;
    }
}

// ==============================
// MODALES
// ==============================

function abrirModalHorario() {
    const modal = document.getElementById("modalHorario");
    if (modal) modal.style.display = "flex";
}

function cerrarModalHorario() {
    const modal = document.getElementById("modalHorario");
    if (modal) modal.style.display = "none";

    const form = document.getElementById("formHorario");
    if (form) form.reset();

    configurarEstadoCamposHorario("Laboral");
}

function abrirModalEmpleado() {
    const idInput = document.getElementById("idEmpleadoEdicion");
    const titulo = document.getElementById("tituloModalEmpleado");
    const bloqueHorarios = document.getElementById("bloqueHorariosEmpleadoEdicion");
    const form = document.getElementById("formEmpleado");

    if (form) form.reset();
    if (idInput) idInput.value = "";
    if (titulo) titulo.textContent = "Nuevo Empleado";
    if (bloqueHorarios) bloqueHorarios.style.display = "none";
    cedulaEmpleadoEnEdicion = "";

    const modal = document.getElementById("modalEmpleado");
    if (modal) modal.style.display = "flex";
}

function abrirModalEditarEmpleado(id) {
    const emp = empleados.find((e) => e.id === id);
    if (!emp) return;

    const idInput = document.getElementById("idEmpleadoEdicion");
    const titulo = document.getElementById("tituloModalEmpleado");
    const bloqueHorarios = document.getElementById("bloqueHorariosEmpleadoEdicion");

    if (idInput) idInput.value = String(emp.id);
    if (titulo) titulo.textContent = "Editar Empleado";
    if (bloqueHorarios) bloqueHorarios.style.display = "block";
    cedulaEmpleadoEnEdicion = emp.cedula || "";

    document.getElementById("cedulaEmpleado").value = emp.cedula || "";
    document.getElementById("nombreEmpleado").value = emp.nombre || "";
    document.getElementById("cargoEmpleado").value = emp.cargo || "";
    document.getElementById("areaEmpleado").value = emp.area || "";
    document.getElementById("estadoEmpleado").value = emp.estado || "Activo";

    poblarSelectHorariosEdicionEmpleado();
    renderizarHorariosEnModalEdicion(emp.cedula);

    const modal = document.getElementById("modalEmpleado");
    if (modal) modal.style.display = "flex";
}

function cerrarModalEmpleado() {
    const modal = document.getElementById("modalEmpleado");
    if (modal) modal.style.display = "none";

    const idInput = document.getElementById("idEmpleadoEdicion");
    const bloqueHorarios = document.getElementById("bloqueHorariosEmpleadoEdicion");
    if (idInput) idInput.value = "";
    if (bloqueHorarios) bloqueHorarios.style.display = "none";
    cedulaEmpleadoEnEdicion = "";

    const form = document.getElementById("formEmpleado");
    if (form) form.reset();
}

function abrirModalAsignacion() {
    poblarSelectsAsignacion();
    const modal = document.getElementById("modalAsignacion");
    if (modal) modal.style.display = "flex";
}

function cerrarModalAsignacion() {
    const modal = document.getElementById("modalAsignacion");
    if (modal) modal.style.display = "none";

    const form = document.getElementById("formAsignacion");
    if (form) form.reset();
}

function abrirModalEmpleadosExcel() {
    const modal = document.getElementById("modalEmpleadosExcel");
    if (modal) modal.style.display = "flex";
}

function cerrarModalEmpleadosExcel() {
    const modal = document.getElementById("modalEmpleadosExcel");
    if (modal) modal.style.display = "none";

    const inputArchivo = document.getElementById("archivoEmpleadosExcel");
    if (inputArchivo) inputArchivo.value = "";

    datosEmpleadosExcel = [];

    const preview = document.getElementById("previewEmpleadosExcel");
    if (preview) preview.innerHTML = "";

    const resumen = document.getElementById("resumenEmpleadosExcel");
    if (resumen) {
        resumen.innerHTML = "<p>Ningún archivo seleccionado.</p>";
    }
}

function abrirModalExcel() {
    const modal = document.getElementById("modalExcel");
    if (modal) modal.style.display = "flex";
}

function cerrarModalExcel() {
    const modal = document.getElementById("modalExcel");
    if (modal) modal.style.display = "none";

    const inputArchivo = document.getElementById("archivoExcel");
    if (inputArchivo) inputArchivo.value = "";

    datosExcel = [];

    const preview = document.getElementById("previewExcel");
    if (preview) preview.innerHTML = "";

    const resumen = document.getElementById("resumenExcel");
    if (resumen) {
        resumen.innerHTML = "<p>Ningún archivo seleccionado.</p>";
    }
}

// ==============================
// NORMALIZACIÓN Y REGLAS DE NEGOCIO
// ==============================

function normalizarTexto(valor) {
    return String(valor ?? "").trim();
}

function normalizarClaveColumna(nombre) {
    return String(nombre ?? "")
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_+|_+$/g, "");
}

function obtenerValorFila(fila, posiblesNombres) {
    const mapa = {};
    Object.keys(fila || {}).forEach((clave) => {
        mapa[normalizarClaveColumna(clave)] = fila[clave];
    });

    for (const nombre of posiblesNombres) {
        const claveNormalizada = normalizarClaveColumna(nombre);
        if (Object.prototype.hasOwnProperty.call(mapa, claveNormalizada)) {
            return mapa[claveNormalizada];
        }
    }

    return "";
}

function normalizarEstadoEmpleado(valor) {
    const limpio = normalizarTexto(valor).toLowerCase();
    if (["inactivo", "retirado", "0", "false", "no"].includes(limpio)) {
        return "Inactivo";
    }
    return "Activo";
}

function obtenerClasificacion(codigo) {
    const cod = normalizarTexto(codigo).toUpperCase();

    switch (cod) {
        case "D":
            return "Descanso";
        case "L":
            return "Libre";
        case "IN":
            return "Incapacidad";
        case "V":
        case "VACA":
            return "Vacaciones";
        case "R":
            return "Retirado";
        case "0":
            return "Sin Turno";
        default:
            return "Laboral";
    }
}

function obtenerJornada(codigo, clasificacion = null) {
    const cod = normalizarTexto(codigo).toUpperCase();
    const clf = clasificacion || obtenerClasificacion(cod);

    if (
        clf !== "Laboral" ||
        ["D", "L", "IN", "V", "VACA", "R", "0"].includes(cod)
    ) {
        return "No Aplica";
    }

    if (cod.startsWith("N")) {
        return "Nocturno";
    }

    return "Diurno";
}

function convertirHoraExcel(valor) {
    if (valor === null || valor === undefined || valor === "") {
        return "";
    }

    if (typeof valor === "string") {
        const texto = valor.trim();
        if (!texto) return "";

        const matchHora = texto.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
        if (matchHora) {
            const hh = String(parseInt(matchHora[1], 10)).padStart(2, "0");
            const mm = String(parseInt(matchHora[2], 10)).padStart(2, "0");
            return `${hh}:${mm}`;
        }

        return texto;
    }

    if (typeof valor === "number" && !Number.isNaN(valor)) {
        const fraccionDia = ((valor % 1) + 1) % 1;
        const totalMinutos = Math.round(fraccionDia * 24 * 60) % (24 * 60);
        const horas = String(Math.floor(totalMinutos / 60)).padStart(2, "0");
        const minutos = String(totalMinutos % 60).padStart(2, "0");
        return `${horas}:${minutos}`;
    }

    if (valor instanceof Date && !Number.isNaN(valor.getTime())) {
        const horas = String(valor.getHours()).padStart(2, "0");
        const minutos = String(valor.getMinutes()).padStart(2, "0");
        return `${horas}:${minutos}`;
    }

    return normalizarTexto(valor);
}

function formatearHorasEnteras(valor) {
    if (valor === null || valor === undefined || valor === "") {
        return "";
    }

    if (typeof valor === "number" && !Number.isNaN(valor)) {
        return String(Math.round(valor));
    }

    const texto = String(valor).trim().replace(",", ".");
    if (!texto) return "";

    const numero = Number(texto);
    if (!Number.isNaN(numero)) {
        return String(Math.round(numero));
    }

    return texto;
}

function obtenerBadgeClasificacion(clasificacion) {
    switch (clasificacion) {
        case "Descanso":
            return `<span class="badge-descanso">Descanso</span>`;
        case "Vacaciones":
            return `<span class="badge-vacaciones">Vacaciones</span>`;
        case "Incapacidad":
            return `<span class="badge-incapacidad">Incapacidad</span>`;
        case "Libre":
            return `<span class="badge-libre">Libre</span>`;
        case "Retirado":
            return `<span class="badge-retirado">Retirado</span>`;
        case "Sin Turno":
            return `<span class="badge-sin-turno">Sin Turno</span>`;
        default:
            return `<span class="badge-diurno">Laboral</span>`;
    }
}

function obtenerBadgeJornada(jornada) {
    if (jornada === "Nocturno") {
        return `<span class="badge-nocturno">Nocturno</span>`;
    }
    if (jornada === "Diurno") {
        return `<span class="badge-diurno">Diurno</span>`;
    }
    return jornada || "-";
}

function obtenerBadgeEstadoEmpleado(estado) {
    if (estado === "Activo") {
        return `<span class="badge-descanso">Activo</span>`;
    }
    return `<span class="badge-libre">Inactivo</span>`;
}

// ==============================
// GUARDAR / ELIMINAR / TABLA HORARIOS
// ==============================

function guardarHorario(event) {
    event.preventDefault();

    const codigo = normalizarTexto(document.getElementById("codigoHorario")?.value);
    const descripcion = normalizarTexto(document.getElementById("descripcionHorario")?.value);
    const clasificacion = normalizarTexto(document.getElementById("clasificacion")?.value);
    const jornada = normalizarTexto(document.getElementById("tipoJornada")?.value);
    const entrada = normalizarTexto(document.getElementById("horaEntrada")?.value);
    const salida = normalizarTexto(document.getElementById("horaSalida")?.value);
    const almuerzo = normalizarTexto(document.getElementById("horaAlmuerzo")?.value);
    const horas = formatearHorasEnteras(document.getElementById("cantidadHoras")?.value);
    const observacion = normalizarTexto(document.getElementById("observacion")?.value);

    if (!codigo) {
        alert("Debe ingresar un código.");
        return;
    }

    const existe = horarios.some(
        (h) => normalizarTexto(h.codigo).toUpperCase() === codigo.toUpperCase()
    );

    if (existe) {
        alert("Ya existe un horario con ese código.");
        return;
    }

    const clasificacionFinal = clasificacion || obtenerClasificacion(codigo);
    const jornadaFinal = jornada || obtenerJornada(codigo, clasificacionFinal);

    const horario = {
        id: Date.now(),
        codigo,
        descripcion,
        clasificacion: clasificacionFinal,
        jornada: jornadaFinal,
        entrada: clasificacionFinal === "Laboral" ? entrada : "",
        salida: clasificacionFinal === "Laboral" ? salida : "",
        almuerzo: clasificacionFinal === "Laboral" ? almuerzo : "",
        horas: clasificacionFinal === "Laboral" ? horas : "",
        observacion
    };

    horarios.push(horario);
    guardarHorariosLocalStorage();
    renderizarTablaHorarios();
    actualizarTarjetasDashboard();
    cerrarModalHorario();
}

function renderizarTablaHorarios() {
    const tabla = document.getElementById("tablaHorarios");
    if (!tabla) return;

    tabla.innerHTML = "";

    horarios.forEach((horario) => {
        const fila = document.createElement("tr");
        const horasLimpias = formatearHorasEnteras(horario.horas);

        fila.innerHTML = `
            <td><strong>${horario.codigo || "-"}</strong></td>
            <td>${horario.descripcion || "-"}</td>
            <td>${obtenerBadgeClasificacion(horario.clasificacion)}</td>
            <td>${obtenerBadgeJornada(horario.jornada)}</td>
            <td>${horario.entrada || "-"}</td>
            <td>${horario.salida || "-"}</td>
            <td>${horario.almuerzo || "-"}</td>
            <td>${horasLimpias || "-"}</td>
            <td>${horario.observacion || "-"}</td>
            <td>
                <button
                    type="button"
                    class="btn-delete"
                    onclick="eliminarHorario(${horario.id})">
                    Eliminar
                </button>
            </td>
        `;

        tabla.appendChild(fila);
    });
}

function eliminarHorario(id) {
    const confirmar = confirm("¿Desea eliminar este horario?");
    if (!confirmar) return;

    horarios = horarios.filter((h) => h.id !== id);
    guardarHorariosLocalStorage();
    renderizarTablaHorarios();
    actualizarTarjetasDashboard();
}

// ==============================
// EMPLEADOS (CREACIÓN, EDICIÓN, EXCEL Y LISTADO)
// ==============================

function guardarEmpleado(event) {
    event.preventDefault();

    const idEdicionRaw = normalizarTexto(document.getElementById("idEmpleadoEdicion")?.value);
    const idEdicion = idEdicionRaw ? Number(idEdicionRaw) : null;

    const cedula = normalizarTexto(document.getElementById("cedulaEmpleado")?.value);
    const nombre = normalizarTexto(document.getElementById("nombreEmpleado")?.value);
    const cargo = normalizarTexto(document.getElementById("cargoEmpleado")?.value);
    const area = normalizarTexto(document.getElementById("areaEmpleado")?.value);
    const estado = normalizarTexto(document.getElementById("estadoEmpleado")?.value) || "Activo";

    if (!cedula || !nombre || !cargo) {
        alert("Debe diligenciar Cédula, Nombre Completo y Cargo.");
        return;
    }

    const existeCedula = empleados.some(
        (emp) => normalizarTexto(emp.cedula) === cedula && emp.id !== idEdicion
    );

    if (existeCedula) {
        alert("Ya existe otro empleado registrado con esa cédula.");
        return;
    }

    if (idEdicion !== null) {
        const indice = empleados.findIndex((emp) => emp.id === idEdicion);
        if (indice === -1) return;

        const cedulaAnterior = empleados[indice].cedula;
        empleados[indice] = {
            ...empleados[indice],
            cedula,
            nombre,
            cargo,
            area,
            estado
        };

        if (cedulaAnterior && cedulaAnterior !== cedula) {
            asignaciones = asignaciones.map((asig) =>
                asig.cedula === cedulaAnterior ? { ...asig, cedula } : asig
            );
            guardarAsignacionesLocalStorage();
            renderizarTablaAsignaciones();
        }
    } else {
        empleados.push({
            id: Date.now(),
            cedula,
            nombre,
            cargo,
            area,
            estado
        });
    }

    guardarEmpleadosLocalStorage();
    renderizarTablaEmpleados();
    poblarSelectFiltroEmpleados();
    actualizarTarjetasDashboard();
    cerrarModalEmpleado();
}

function poblarSelectHorariosEdicionEmpleado() {
    const selectHor = document.getElementById("nuevoHorarioEmpleadoCodigo");
    if (!selectHor) return;

    selectHor.innerHTML = `<option value="">Seleccione un horario</option>`;
    horarios.forEach((h) => {
        const option = document.createElement("option");
        option.value = h.codigo;
        const rango = h.entrada && h.salida ? `${h.entrada} - ${h.salida}` : h.clasificacion;
        option.textContent = `${h.codigo} (${rango})`;
        selectHor.appendChild(option);
    });
}

function renderizarHorariosEnModalEdicion(cedula) {
    const tbody = document.getElementById("listaHorariosEmpleadoEdicion");
    if (!tbody) return;

    const lista = asignaciones.filter((a) => a.cedula === cedula);
    if (lista.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5">Este empleado aún no tiene horarios asignados en el mes.</td></tr>`;
        return;
    }

    tbody.innerHTML = lista
        .map(
            (asig) => `
        <tr>
            <td><strong>${asig.codigoHorario}</strong></td>
            <td>${asig.fechaInicio}</td>
            <td>${asig.fechaFin}</td>
            <td>${asig.detalle || "-"}</td>
            <td>
                <button
                    type="button"
                    class="btn-delete"
                    onclick="eliminarHorarioDesdeModalEmpleado(${asig.id})">
                    Quitar
                </button>
            </td>
        </tr>`
        )
        .join("");
}

function agregarHorarioDesdeModalEmpleado() {
    const cedulaActual = normalizarTexto(document.getElementById("cedulaEmpleado")?.value);
    const codigoHorario = normalizarTexto(document.getElementById("nuevoHorarioEmpleadoCodigo")?.value);
    const fechaInicio = normalizarTexto(document.getElementById("nuevoHorarioEmpleadoDesde")?.value);
    const fechaFin = normalizarTexto(document.getElementById("nuevoHorarioEmpleadoHasta")?.value);
    const detalle = normalizarTexto(document.getElementById("nuevoHorarioEmpleadoDetalle")?.value);

    if (!cedulaActual) {
        alert("Primero indica la cédula del empleado.");
        return;
    }

    if (!codigoHorario || !fechaInicio || !fechaFin) {
        alert("Selecciona un horario y las fechas Desde y Hasta.");
        return;
    }

    if (fechaFin < fechaInicio) {
        alert("La fecha Hasta no puede ser anterior a la fecha Desde.");
        return;
    }

    const cedulaDestino = cedulaEmpleadoEnEdicion || cedulaActual;
    if (cedulaEmpleadoEnEdicion && cedulaEmpleadoEnEdicion !== cedulaActual) {
        asignaciones = asignaciones.map((a) =>
            a.cedula === cedulaEmpleadoEnEdicion ? { ...a, cedula: cedulaActual } : a
        );
        cedulaEmpleadoEnEdicion = cedulaActual;
    }

    asignaciones.push({
        id: Date.now() + Math.floor(Math.random() * 1000),
        cedula: cedulaDestino,
        codigoHorario,
        fechaInicio,
        fechaFin,
        detalle
    });

    guardarAsignacionesLocalStorage();
    renderizarHorariosEnModalEdicion(cedulaDestino);
    renderizarTablaAsignaciones();
    renderizarTablaEmpleados();
    actualizarTarjetasDashboard();

    document.getElementById("nuevoHorarioEmpleadoCodigo").value = "";
    document.getElementById("nuevoHorarioEmpleadoDesde").value = "";
    document.getElementById("nuevoHorarioEmpleadoHasta").value = "";
    document.getElementById("nuevoHorarioEmpleadoDetalle").value = "";
}

function eliminarHorarioDesdeModalEmpleado(idAsignacion) {
    const asig = asignaciones.find((a) => a.id === idAsignacion);
    const cedulaRef = asig ? asig.cedula : normalizarTexto(document.getElementById("cedulaEmpleado")?.value);

    asignaciones = asignaciones.filter((a) => a.id !== idAsignacion);
    guardarAsignacionesLocalStorage();
    renderizarHorariosEnModalEdicion(cedulaRef);
    renderizarTablaAsignaciones();
    renderizarTablaEmpleados();
    actualizarTarjetasDashboard();
}

function validarColumnasEmpleadosExcel(datos) {
    if (!Array.isArray(datos) || datos.length === 0) {
        alert("El archivo de empleados está vacío.");
        return false;
    }

    const columnasPresentes = new Set();
    datos.forEach((fila) => {
        Object.keys(fila || {}).forEach((col) => {
            const normalizada = normalizarClaveColumna(col);
            if (normalizada) columnasPresentes.add(normalizada);
        });
    });

    const columnasRequeridas = [
        {
            etiqueta: "cedula",
            variantes: ["cedula", "c_c", "cc", "documento", "identificacion"]
        },
        {
            etiqueta: "nombre",
            variantes: ["nombre", "nombre_completo", "nombres", "empleado"]
        },
        {
            etiqueta: "cargo",
            variantes: ["cargo", "rol", "puesto"]
        }
    ];

    const faltantes = columnasRequeridas
        .filter((req) => !req.variantes.some((v) => columnasPresentes.has(v)))
        .map((req) => req.etiqueta);

    if (faltantes.length > 0) {
        alert("Faltan columnas obligatorias en el Excel de empleados:\n\n" + faltantes.join(", "));
        return false;
    }

    return true;
}

function leerEmpleadosExcel(event) {
    const archivo = event.target?.files?.[0];
    if (!archivo) return;

    if (typeof XLSX === "undefined") {
        alert("No se encontró la librería XLSX para leer archivos Excel.");
        return;
    }

    const reader = new FileReader();

    reader.onload = (e) => {
        try {
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, { type: "array" });
            const primeraHoja = workbook.Sheets[workbook.SheetNames[0]];

            const filas = XLSX.utils.sheet_to_json(primeraHoja, {
                defval: "",
                raw: false
            });

            if (!validarColumnasEmpleadosExcel(filas)) {
                datosEmpleadosExcel = [];
                return;
            }

            datosEmpleadosExcel = filas.filter((fila) => {
                const cedula = normalizarTexto(
                    obtenerValorFila(fila, ["cedula", "c.c", "cc", "documento", "identificacion"])
                );
                const nombre = normalizarTexto(
                    obtenerValorFila(fila, ["nombre", "nombre completo", "nombres", "empleado"])
                );
                return cedula !== "" && nombre !== "";
            });

            if (datosEmpleadosExcel.length === 0) {
                alert("No se encontraron filas válidas con cédula y nombre.");
                return;
            }

            mostrarVistaPreviaEmpleadosExcel();
            actualizarResumenEmpleadosExcel();
        } catch (error) {
            console.error("Error al leer el archivo Excel de empleados:", error);
            alert("Ocurrió un error al leer el archivo Excel de empleados.");
            datosEmpleadosExcel = [];
        }
    };

    reader.onerror = () => {
        alert("No se pudo leer el archivo seleccionado.");
    };

    reader.readAsArrayBuffer(archivo);
}

function mostrarVistaPreviaEmpleadosExcel() {
    const tbody = document.getElementById("previewEmpleadosExcel");
    if (!tbody) return;

    tbody.innerHTML = "";

    datosEmpleadosExcel.slice(0, 10).forEach((fila) => {
        const cedula = normalizarTexto(
            obtenerValorFila(fila, ["cedula", "c.c", "cc", "documento", "identificacion"])
        );
        const nombre = normalizarTexto(
            obtenerValorFila(fila, ["nombre", "nombre completo", "nombres", "empleado"])
        );
        const cargo = normalizarTexto(
            obtenerValorFila(fila, ["cargo", "rol", "puesto"])
        );
        const area = normalizarTexto(
            obtenerValorFila(fila, ["area", "área", "departamento"])
        );
        const estado = normalizarEstadoEmpleado(
            obtenerValorFila(fila, ["estado"])
        );

        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td><strong>${cedula}</strong></td>
            <td>${nombre}</td>
            <td>${cargo || "-"}</td>
            <td>${area || "-"}</td>
            <td>${estado}</td>
        `;
        tbody.appendChild(tr);
    });
}

function actualizarResumenEmpleadosExcel() {
    const resumen = document.getElementById("resumenEmpleadosExcel");
    if (!resumen) return;

    resumen.innerHTML = `
        <p>Archivo de empleados cargado correctamente</p>
        <p>Registros válidos encontrados: <strong>${datosEmpleadosExcel.length}</strong></p>
    `;
}

function importarEmpleadosExcel() {
    if (!Array.isArray(datosEmpleadosExcel) || datosEmpleadosExcel.length === 0) {
        alert("Debe seleccionar un archivo Excel válido primero.");
        return;
    }

    let importados = 0;
    let omitidosDuplicados = 0;

    const cedulasExistentes = new Set(
        empleados.map((emp) => normalizarTexto(emp.cedula))
    );

    datosEmpleadosExcel.forEach((fila, indice) => {
        const cedula = normalizarTexto(
            obtenerValorFila(fila, ["cedula", "c.c", "cc", "documento", "identificacion"])
        );
        const nombre = normalizarTexto(
            obtenerValorFila(fila, ["nombre", "nombre completo", "nombres", "empleado"])
        );
        const cargo = normalizarTexto(
            obtenerValorFila(fila, ["cargo", "rol", "puesto"])
        );

        if (!cedula || !nombre) return;

        if (cedulasExistentes.has(cedula)) {
            omitidosDuplicados++;
            return;
        }

        const area = normalizarTexto(
            obtenerValorFila(fila, ["area", "área", "departamento"])
        );
        const estado = normalizarEstadoEmpleado(
            obtenerValorFila(fila, ["estado"])
        );

        empleados.push({
            id: Date.now() + indice + Math.floor(Math.random() * 1000),
            cedula,
            nombre,
            cargo: cargo || "Sin cargo",
            area,
            estado
        });

        cedulasExistentes.add(cedula);
        importados++;
    });

    guardarEmpleadosLocalStorage();
    renderizarTablaEmpleados();
    poblarSelectFiltroEmpleados();
    actualizarTarjetasDashboard();
    cerrarModalEmpleadosExcel();

    let mensaje = `${importados} empleado(s) importado(s) correctamente.`;
    if (omitidosDuplicados > 0) {
        mensaje += `\n${omitidosDuplicados} registro(s) omitido(s) por cédula duplicada.`;
    }
    alert(mensaje);
}

function descargarPlantillaEmpleadosExcel() {
    if (typeof XLSX === "undefined") {
        alert("No se encontró la librería XLSX para generar la plantilla.");
        return;
    }

    const filasEjemplo = [
        {
            "cedula": "1045678901",
            "nombre": "Ana María Pérez Gómez",
            "cargo": "Auxiliar Administrativo",
            "area": "Operaciones",
            "estado": "Activo"
        },
        {
            "cedula": "1098765432",
            "nombre": "Carlos Eduardo Ruiz Díaz",
            "cargo": "Analista de Turnos",
            "area": "Nómina",
            "estado": "Activo"
        }
    ];

    const hoja = XLSX.utils.json_to_sheet(filasEjemplo);
    const libro = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(libro, hoja, "Empleados");
    XLSX.writeFile(libro, "plantilla_empleados.xlsx");
}

function obtenerResumenHorariosEmpleado(cedula) {
    const asigs = asignaciones.filter((a) => a.cedula === cedula);
    if (asigs.length === 0) return "Sin horarios asignados";

    const codigosUnicos = [...new Set(asigs.map((a) => a.codigoHorario))];
    return `${codigosUnicos.join(", ")} (${asigs.length} tramo${asigs.length > 1 ? "s" : ""})`;
}

function renderizarTablaEmpleados() {
    const tabla = document.getElementById("tablaEmpleados");
    if (!tabla) return;

    tabla.innerHTML = "";

    empleados.forEach((emp) => {
        const fila = document.createElement("tr");

        fila.innerHTML = `
            <td><strong>${emp.cedula || "-"}</strong></td>
            <td>${emp.nombre || "-"}</td>
            <td>${emp.cargo || "-"}</td>
            <td>${emp.area || "-"}</td>
            <td>${obtenerBadgeEstadoEmpleado(emp.estado)}</td>
            <td>${obtenerResumenHorariosEmpleado(emp.cedula)}</td>
            <td class="acciones-cell">
                <button
                    type="button"
                    class="btn-edit"
                    onclick="abrirModalEditarEmpleado(${emp.id})">
                    Editar
                </button>
                <button
                    type="button"
                    class="btn-delete"
                    onclick="eliminarEmpleado(${emp.id})">
                    Eliminar
                </button>
            </td>
        `;

        tabla.appendChild(fila);
    });
}

function eliminarEmpleado(id) {
    const empleado = empleados.find((emp) => emp.id === id);
    if (!empleado) return;

    const confirmar = confirm(`¿Desea eliminar a ${empleado.nombre} y sus asignaciones de horario?`);
    if (!confirmar) return;

    empleados = empleados.filter((emp) => emp.id !== id);
    asignaciones = asignaciones.filter((a) => a.cedula !== empleado.cedula);

    guardarEmpleadosLocalStorage();
    guardarAsignacionesLocalStorage();
    renderizarTablaEmpleados();
    renderizarTablaAsignaciones();
    poblarSelectFiltroEmpleados();
    actualizarTarjetasDashboard();
}

// ==============================
// ASIGNACIONES MENSUALES (MÚLTIPLES HORARIOS POR EMPLEADO)
// ==============================

function poblarSelectsAsignacion() {
    const selectEmp = document.getElementById("empleadoAsignacion");
    const selectHor = document.getElementById("codigoHorarioAsignacion");

    if (selectEmp) {
        selectEmp.innerHTML = `<option value="">Seleccione un empleado</option>`;
        empleados.forEach((emp) => {
            const option = document.createElement("option");
            option.value = emp.cedula;
            option.textContent = `${emp.cedula} - ${emp.nombre}`;
            selectEmp.appendChild(option);
        });
    }

    if (selectHor) {
        selectHor.innerHTML = `<option value="">Seleccione un horario</option>`;
        horarios.forEach((h) => {
            const option = document.createElement("option");
            option.value = h.codigo;
            const rango = h.entrada && h.salida ? `${h.entrada} - ${h.salida}` : h.clasificacion;
            option.textContent = `${h.codigo} (${rango})`;
            selectHor.appendChild(option);
        });
    }
}

function poblarSelectFiltroEmpleados() {
    const filtro = document.getElementById("filtroEmpleadoAsignacion");
    if (!filtro) return;

    const valorActual = filtro.value;
    filtro.innerHTML = `<option value="">Todos los empleados</option>`;

    empleados.forEach((emp) => {
        const option = document.createElement("option");
        option.value = emp.cedula;
        option.textContent = `${emp.cedula} - ${emp.nombre}`;
        filtro.appendChild(option);
    });

    filtro.value = valorActual;
}

function guardarAsignacion(event) {
    event.preventDefault();

    const cedula = normalizarTexto(document.getElementById("empleadoAsignacion")?.value);
    const codigoHorario = normalizarTexto(document.getElementById("codigoHorarioAsignacion")?.value);
    const fechaInicio = normalizarTexto(document.getElementById("fechaInicioAsignacion")?.value);
    const fechaFin = normalizarTexto(document.getElementById("fechaFinAsignacion")?.value);
    const detalle = normalizarTexto(document.getElementById("detalleAsignacion")?.value);

    if (!cedula || !codigoHorario || !fechaInicio || !fechaFin) {
        alert("Debe seleccionar empleado, horario y fechas de inicio y fin.");
        return;
    }

    if (fechaFin < fechaInicio) {
        alert("La fecha fin no puede ser anterior a la fecha inicio.");
        return;
    }

    asignaciones.push({
        id: Date.now(),
        cedula,
        codigoHorario,
        fechaInicio,
        fechaFin,
        detalle
    });

    guardarAsignacionesLocalStorage();
    renderizarTablaAsignaciones();
    renderizarTablaEmpleados();
    actualizarTarjetasDashboard();
    cerrarModalAsignacion();
}

function renderizarTablaAsignaciones() {
    const tabla = document.getElementById("tablaAsignaciones");
    if (!tabla) return;

    const filtroCedula = normalizarTexto(
        document.getElementById("filtroEmpleadoAsignacion")?.value
    );

    const listaFiltrada = filtroCedula
        ? asignaciones.filter((a) => a.cedula === filtroCedula)
        : asignaciones;

    tabla.innerHTML = "";

    listaFiltrada.forEach((asig) => {
        const emp = empleados.find((e) => e.cedula === asig.cedula);
        const fila = document.createElement("tr");

        fila.innerHTML = `
            <td><strong>${asig.cedula}</strong></td>
            <td>${emp ? emp.nombre : "Empleado no encontrado"}</td>
            <td><strong>${asig.codigoHorario}</strong></td>
            <td>${asig.fechaInicio}</td>
            <td>${asig.fechaFin}</td>
            <td>${asig.detalle || "-"}</td>
            <td>
                <button
                    type="button"
                    class="btn-delete"
                    onclick="eliminarAsignacion(${asig.id})">
                    Eliminar
                </button>
            </td>
        `;

        tabla.appendChild(fila);
    });
}

function eliminarAsignacion(id) {
    const confirmar = confirm("¿Desea eliminar esta asignación de horario?");
    if (!confirmar) return;

    asignaciones = asignaciones.filter((a) => a.id !== id);
    guardarAsignacionesLocalStorage();
    renderizarTablaAsignaciones();
    renderizarTablaEmpleados();
    actualizarTarjetasDashboard();
}

// ==============================
// LOCAL STORAGE
// ==============================

function guardarHorariosLocalStorage() {
    localStorage.setItem("horarios", JSON.stringify(horarios));
}

function cargarHorarios() {
    const datos = localStorage.getItem("horarios");
    if (datos) {
        try {
            const parseados = JSON.parse(datos);
            if (Array.isArray(parseados)) {
                horarios = parseados.map((h) => ({
                    ...h,
                    horas: formatearHorasEnteras(h.horas)
                }));
                guardarHorariosLocalStorage();
            } else {
                horarios = [];
            }
        } catch (error) {
            console.error("Error leyendo horarios de localStorage:", error);
            horarios = [];
        }
    }

    renderizarTablaHorarios();
    actualizarTarjetasDashboard();
}

function guardarEmpleadosLocalStorage() {
    localStorage.setItem("empleados", JSON.stringify(empleados));
}

function cargarEmpleados() {
    const datos = localStorage.getItem("empleados");
    if (datos) {
        try {
            const parseados = JSON.parse(datos);
            empleados = Array.isArray(parseados) ? parseados : [];
        } catch (error) {
            console.error("Error leyendo empleados de localStorage:", error);
            empleados = [];
        }
    }

    renderizarTablaEmpleados();
    poblarSelectFiltroEmpleados();
    actualizarTarjetasDashboard();
}

function guardarAsignacionesLocalStorage() {
    localStorage.setItem("asignaciones", JSON.stringify(asignaciones));
}

function cargarAsignaciones() {
    const datos = localStorage.getItem("asignaciones");
    if (datos) {
        try {
            const parseados = JSON.parse(datos);
            asignaciones = Array.isArray(parseados) ? parseados : [];
        } catch (error) {
            console.error("Error leyendo asignaciones de localStorage:", error);
            asignaciones = [];
        }
    }

    renderizarTablaAsignaciones();
    renderizarTablaEmpleados();
    actualizarTarjetasDashboard();
}

// ==============================
// DASHBOARD
// ==============================

function actualizarTarjetasDashboard() {
    const totalHorariosEl = document.getElementById("totalHorarios");
    if (totalHorariosEl) {
        totalHorariosEl.textContent = horarios.length;
    }

    const totalEmpleadosEl = document.getElementById("totalEmpleados");
    if (totalEmpleadosEl) {
        totalEmpleadosEl.textContent = empleados.length;
    }

    const totalAsignacionesEl = document.getElementById("totalAsignaciones");
    if (totalAsignacionesEl) {
        totalAsignacionesEl.textContent = asignaciones.length;
    }

    if (vistaActual === "dashboard" && tarjetaDetalleActiva) {
        renderizarDetalleTarjeta(tarjetaDetalleActiva);
    }
}

// ==============================
// CIERRE MODAL EXTERNO
// ==============================

window.addEventListener("click", (event) => {
    const modalHorario = document.getElementById("modalHorario");
    const modalEmpleado = document.getElementById("modalEmpleado");
    const modalAsignacion = document.getElementById("modalAsignacion");
    const modalEmpleadosExcel = document.getElementById("modalEmpleadosExcel");
    const modalExcel = document.getElementById("modalExcel");

    if (modalHorario && event.target === modalHorario) {
        cerrarModalHorario();
    }

    if (modalEmpleado && event.target === modalEmpleado) {
        cerrarModalEmpleado();
    }

    if (modalAsignacion && event.target === modalAsignacion) {
        cerrarModalAsignacion();
    }

    if (modalEmpleadosExcel && event.target === modalEmpleadosExcel) {
        cerrarModalEmpleadosExcel();
    }

    if (modalExcel && event.target === modalExcel) {
        cerrarModalExcel();
    }
});

// ==============================
// IMPORTAR EXCEL Y PLANTILLA HORARIOS
// ==============================

function validarColumnasExcel(datos) {
    if (!Array.isArray(datos) || datos.length === 0) {
        alert("El archivo está vacío.");
        return false;
    }

    const columnasPresentes = new Set();
    datos.forEach((fila) => {
        Object.keys(fila || {}).forEach((col) => {
            const normalizada = normalizarClaveColumna(col);
            if (normalizada) columnasPresentes.add(normalizada);
        });
    });

    const columnasRequeridas = [
        { etiqueta: "Tipo de horario", variantes: ["tipo_de_horario"] },
        { etiqueta: "Entrada", variantes: ["entrada"] },
        { etiqueta: "salida", variantes: ["salida"] },
        { etiqueta: "hora de almuerzo", variantes: ["hora_de_almuerzo"] },
        { etiqueta: "cantidad de horas", variantes: ["cantidad_de_horas"] },
        { etiqueta: "observacion", variantes: ["observacion"] }
    ];

    const faltantes = columnasRequeridas
        .filter((req) => !req.variantes.some((v) => columnasPresentes.has(v)))
        .map((req) => req.etiqueta);

    if (faltantes.length > 0) {
        alert("Faltan columnas obligatorias:\n\n" + faltantes.join(", "));
        return false;
    }

    return true;
}

function leerExcel(event) {
    const archivo = event.target?.files?.[0];
    if (!archivo) return;

    if (typeof XLSX === "undefined") {
        alert("No se encontró la librería XLSX para leer archivos Excel.");
        return;
    }

    const reader = new FileReader();

    reader.onload = (e) => {
        try {
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, { type: "array" });
            const primeraHoja = workbook.Sheets[workbook.SheetNames[0]];

            const filas = XLSX.utils.sheet_to_json(primeraHoja, {
                defval: "",
                raw: true
            });

            if (!validarColumnasExcel(filas)) {
                datosExcel = [];
                return;
            }

            datosExcel = filas.filter((fila) => {
                const codigo = normalizarTexto(obtenerValorFila(fila, ["Tipo de horario"]));
                return codigo !== "";
            });

            if (datosExcel.length === 0) {
                alert("No se encontraron filas con 'Tipo de horario' diligenciado.");
                return;
            }

            mostrarVistaPrevia();
            actualizarResumenExcel();
        } catch (error) {
            console.error("Error al procesar el archivo Excel:", error);
            alert("Ocurrió un error al leer el archivo Excel.");
            datosExcel = [];
        }
    };

    reader.onerror = () => {
        alert("No se pudo leer el archivo seleccionado.");
    };

    reader.readAsArrayBuffer(archivo);
}

function mostrarVistaPrevia() {
    const tbody = document.getElementById("previewExcel");
    if (!tbody) return;

    tbody.innerHTML = "";

    datosExcel.slice(0, 10).forEach((fila) => {
        const codigo = normalizarTexto(obtenerValorFila(fila, ["Tipo de horario"]));
        const observacion = normalizarTexto(
            obtenerValorFila(fila, ["observacion", "observación"])
        );
        const clasificacion = obtenerClasificacion(codigo);
        const jornada = obtenerJornada(codigo, clasificacion);

        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td><strong>${codigo}</strong></td>
            <td>${observacion || "-"}</td>
            <td>${clasificacion} / ${jornada}</td>
        `;
        tbody.appendChild(tr);
    });
}

function actualizarResumenExcel() {
    const resumen = document.getElementById("resumenExcel");
    if (!resumen) return;

    resumen.innerHTML = `
        <p>Archivo cargado correctamente</p>
        <p>Registros encontrados: <strong>${datosExcel.length}</strong></p>
    `;
}

function importarExcel() {
    if (!Array.isArray(datosExcel) || datosExcel.length === 0) {
        alert("Debe seleccionar un archivo válido primero.");
        return;
    }

    let importados = 0;
    let omitidosDuplicados = 0;

    const codigosExistentes = new Set(
        horarios.map((h) => normalizarTexto(h.codigo).toUpperCase())
    );

    datosExcel.forEach((fila, indice) => {
        const codigo = normalizarTexto(obtenerValorFila(fila, ["Tipo de horario"]));
        if (!codigo) return;

        const codigoUpper = codigo.toUpperCase();
        if (codigosExistentes.has(codigoUpper)) {
            omitidosDuplicados++;
            return;
        }

        const clasificacion = obtenerClasificacion(codigo);
        const jornada = obtenerJornada(codigo, clasificacion);

        const entradaRaw = obtenerValorFila(fila, ["Entrada"]);
        const salidaRaw = obtenerValorFila(fila, ["salida", "Salida"]);
        const almuerzoRaw = obtenerValorFila(fila, ["hora de almuerzo", "Hora de almuerzo"]);
        const horasRaw = obtenerValorFila(fila, ["cantidad de horas", "Cantidad de horas"]);
        const observacion = normalizarTexto(
            obtenerValorFila(fila, ["observacion", "observación"])
        );

        const nuevoHorario = {
            id: Date.now() + indice + Math.floor(Math.random() * 1000),
            codigo,
            descripcion: "",
            clasificacion,
            jornada,
            entrada: convertirHoraExcel(entradaRaw),
            salida: convertirHoraExcel(salidaRaw),
            almuerzo: convertirHoraExcel(almuerzoRaw),
            horas: formatearHorasEnteras(horasRaw),
            observacion
        };

        horarios.push(nuevoHorario);
        codigosExistentes.add(codigoUpper);
        importados++;
    });

    guardarHorariosLocalStorage();
    renderizarTablaHorarios();
    actualizarTarjetasDashboard();
    cerrarModalExcel();

    let mensaje = `${importados} horario(s) importado(s) correctamente.`;
    if (omitidosDuplicados > 0) {
        mensaje += `\n${omitidosDuplicados} registro(s) omitido(s) por código duplicado.`;
    }
    alert(mensaje);
}

function descargarPlantillaExcel() {
    if (typeof XLSX === "undefined") {
        alert("No se encontró la librería XLSX para generar la plantilla.");
        return;
    }

    const filasEjemplo = [
        {
            "Tipo de horario": "C",
            "Entrada": "07:00",
            "salida": "19:00",
            "hora de almuerzo": "01:00",
            "cantidad de horas": 11,
            "observacion": ""
        },
        {
            "Tipo de horario": "N",
            "Entrada": "19:00",
            "salida": "07:00",
            "hora de almuerzo": "01:00",
            "cantidad de horas": 11,
            "observacion": ""
        },
        {
            "Tipo de horario": "D",
            "Entrada": "Descanso",
            "salida": "Descanso",
            "hora de almuerzo": "",
            "cantidad de horas": "",
            "observacion": ""
        },
        {
            "Tipo de horario": "L",
            "Entrada": "Libre",
            "salida": "Libre",
            "hora de almuerzo": "",
            "cantidad de horas": "",
            "observacion": ""
        }
    ];

    const hoja = XLSX.utils.json_to_sheet(filasEjemplo);
    const libro = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(libro, hoja, "Horarios");
    XLSX.writeFile(libro, "plantilla_tipos_horarios.xlsx");
}

// ==============================
// REGLAS CLASIFICACIÓN (FORMULARIO)
// ==============================

function configurarEstadoCamposHorario(valorClasificacion) {
    const especial = normalizarTexto(valorClasificacion) !== "Laboral";

    const idsCampos = [
        "horaEntrada",
        "horaSalida",
        "horaAlmuerzo",
        "cantidadHoras",
        "tipoJornada"
    ];

    idsCampos.forEach((id) => {
        const elemento = document.getElementById(id);
        if (elemento) {
            elemento.disabled = especial;
        }
    });
}

function configurarClasificacion() {
    const clasificacion = document.getElementById("clasificacion");
    if (!clasificacion) return;

    configurarEstadoCamposHorario(clasificacion.value);

    clasificacion.addEventListener("change", () => {
        configurarEstadoCamposHorario(clasificacion.value);
    });
}