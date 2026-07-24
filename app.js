const state = {
  token: localStorage.getItem("adminToken"),
  usuario: null,
  usuarios: [],
  alumnos: [],
  grupos: [],
  preguntas: [],
  resultados: [],
  contactos: [],
  dashboard: null,
  charts: {}
};

const sectionTitles = {
  dashboard: "Dashboard",
  usuarios: "Usuarios",
  grupos: "Grupos",
  preguntas: "Preguntas",
  resultados: "Resultados",
  contactos: "Contacto"
};

const chartColors = ["#2563eb", "#059669", "#d97706", "#dc2626", "#7c3aed", "#0f766e", "#be123c", "#4b5563"];

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

function escapeHTML(value = "") {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;"
  }[char]));
}

function option(value, text) {
  const el = document.createElement("option");
  el.value = value;
  el.textContent = text;
  return el;
}

function fmtDate(value) {
  return value ? new Date(value).toLocaleString("es-MX") : "";
}

function numberValue(value) {
  return Number(value || 0).toLocaleString("es-MX", { maximumFractionDigits: 2 });
}

function buildPath(path, params) {
  const qs = params?.toString();
  return qs ? `${path}?${qs}` : path;
}

async function api(path, options = {}) {
  const response = await fetch(`/api${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(state.token ? { Authorization: `Bearer ${state.token}` } : {}),
      ...(options.headers || {})
    }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "No se pudo completar la operacion.");
  return data;
}

let toastTimer = null;

function notify(message, type = "ok") {
  const toast = $("#toast");
  if (!toast) return;
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.className = `toast ${type}`;
  toast.hidden = false;
  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 3600);
}

function showMessage(error) {
  console.error(error);
  notify(error.message || String(error), "error");
}

function setLoginFeedback(message = "") {
  const feedback = $("#loginFeedback");
  if (feedback) feedback.textContent = message;
}

function emptyRow(colspan, message) {
  return `<tr><td class="empty-cell" colspan="${colspan}">${escapeHTML(message)}</td></tr>`;
}

function setAuth(session) {
  state.token = session?.token || null;
  state.usuario = session?.usuario || null;

  if (state.token) {
    localStorage.setItem("adminToken", state.token);
  } else {
    localStorage.removeItem("adminToken");
  }

  renderAuth();
}

function renderAuth() {
  const logged = Boolean(state.token);
  $("#loginScreen").hidden = logged;
  $("#adminLayout").hidden = !logged;
  $("#adminUser").textContent = state.usuario?.Nombre || "Administrador";
}

async function checkAuth() {
  if (!state.token) {
    renderAuth();
    return;
  }

  try {
    state.usuario = await api("/auth/me");
    if (state.usuario.TipoUsuario !== "ADMIN") throw new Error("Solo administradores.");
    renderAuth();
    await initAdmin({ silent: true });
  } catch (error) {
    console.warn(error);
    setAuth(null);
  }
}

async function login(event) {
  event.preventDefault();
  setLoginFeedback();

  const button = event.currentTarget.querySelector("button[type='submit']");
  button.disabled = true;
  button.textContent = "Entrando...";

  try {
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const session = await api("/auth/admin/login", {
      method: "POST",
      body: JSON.stringify(data)
    });
    setAuth(session);
    await initAdmin({ silent: true });
    notify("Sesion iniciada.");
  } catch (error) {
    setLoginFeedback(error.message || "No se pudo iniciar sesion.");
  } finally {
    button.disabled = false;
    button.textContent = "Entrar";
  }
}

function logout() {
  state.usuario = null;
  setAuth(null);
}

function showSection(id) {
  const target = sectionTitles[id] ? id : "dashboard";
  $$(".admin-section").forEach((section) => {
    section.hidden = section.id !== target;
  });
  $$(".side-nav a").forEach((link) => {
    link.classList.toggle("active", link.dataset.section === target);
  });
  $("#pageTitle").textContent = sectionTitles[target];
  history.replaceState(null, "", `#${target}`);
}

async function initAdmin({ silent = false } = {}) {
  await loadGrupos();
  await Promise.all([
    loadUsuarios(),
    loadAlumnos(),
    loadPreguntas(),
    loadDashboard(),
    buscarResultados(),
    loadContactos()
  ]);
  showSection(location.hash.replace("#", "") || "dashboard");
  if (!silent) notify("Panel actualizado.");
}

async function loadUsuarios() {
  const params = new URLSearchParams();
  const q = $("#usuarioSearch")?.value.trim();
  const rol = $("#usuarioRol")?.value;
  const activo = $("#usuarioEstado")?.value;
  const grupoId = $("#usuarioGrupoFiltro")?.value;

  if (q) params.set("q", q);
  if (rol) params.set("tipoUsuario", rol);
  if (activo !== undefined && activo !== "") params.set("activo", activo);
  if (grupoId) params.set("grupoId", grupoId);

  state.usuarios = await api(buildPath("/usuarios", params));
  renderUsuarios();
}

async function loadAlumnos() {
  const params = new URLSearchParams({ tipoUsuario: "ALUMNO", activo: "true" });
  state.alumnos = await api(buildPath("/usuarios", params));
  fillUserSelects();
}

async function loadGrupos() {
  state.grupos = await api("/grupos");
  renderGrupos();
  fillGroupSelects();
}

function fillGroupSelects() {
  const configs = [
    { selector: "#usuarioGrupo", first: "Sin grupo" },
    { selector: "#resultadoGrupo", first: "Todos los grupos" },
    { selector: "#assignGrupo", first: "Selecciona grupo" },
    { selector: "#usuarioGrupoFiltro", first: "Todos los grupos" }
  ];

  configs.forEach(({ selector, first }) => {
    const select = $(selector);
    if (!select) return;
    const previous = select.value;
    select.replaceChildren(option("", first));
    state.grupos.forEach((grupo) => select.append(option(grupo.GrupoID, grupo.Nombre)));
    if ([...select.options].some((op) => op.value === previous)) {
      select.value = previous;
    }
  });

  syncAssignmentSelection();
}

function fillUserSelects() {
  const select = $("#assignUsuarios");
  if (!select) return;
  const previous = new Set([...select.selectedOptions].map((op) => op.value));
  select.replaceChildren();
  state.alumnos.forEach((usuario) => {
    const item = option(usuario.UsuarioID, `${usuario.Nombre} (${usuario.Correo})`);
    item.selected = previous.has(String(usuario.UsuarioID));
    select.append(item);
  });
  syncAssignmentSelection();
}

function renderUsuarios() {
  const rows = state.usuarios.map((usuario) => {
    const grupos = (usuario.Grupos || []).map((grupo) => escapeHTML(grupo.Nombre)).join(", ") || "<span class=\"muted\">Sin grupo</span>";
    const activo = usuario.Activo !== false;
    const roleClass = usuario.TipoUsuario === "ADMIN" ? "badge-blue" : "badge-green";
    const statusClass = activo ? "badge-green" : "badge-red";
    const nextActive = activo ? "false" : "true";
    const actionLabel = activo ? "Baja" : "Reactivar";

    return `
      <tr>
        <td>${escapeHTML(usuario.Nombre)}</td>
        <td>${escapeHTML(usuario.Correo)}</td>
        <td><span class="badge ${roleClass}">${escapeHTML(usuario.TipoUsuario)}</span></td>
        <td>${grupos}</td>
        <td><span class="badge ${statusClass}">${activo ? "Activo" : "Inactivo"}</span></td>
        <td>
          <div class="row-actions">
            <button class="button" type="button" data-edit-usuario="${usuario.UsuarioID}">Editar</button>
            <button class="button ghost" type="button" data-toggle-usuario="${usuario.UsuarioID}" data-next-active="${nextActive}">${actionLabel}</button>
          </div>
        </td>
      </tr>
    `;
  }).join("");

  $("#usuariosBody").innerHTML = rows || emptyRow(6, "No hay usuarios con esos filtros.");
}

async function saveUsuario(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const data = Object.fromEntries(new FormData(form));
  const id = data.UsuarioID;

  if (!id && !data.Password) {
    throw new Error("El password es obligatorio para usuarios nuevos.");
  }

  data.Activo = form.Activo.checked;
  data.GrupoIDs = data.GrupoID ? [Number(data.GrupoID)] : [];
  delete data.GrupoID;
  delete data.UsuarioID;
  if (!data.Password) delete data.Password;

  await api(id ? `/usuarios/${id}` : "/usuarios", {
    method: id ? "PUT" : "POST",
    body: JSON.stringify(data)
  });

  resetUsuarioForm();
  await Promise.all([loadUsuarios(), loadAlumnos(), loadGrupos(), loadDashboard()]);
  notify(id ? "Usuario actualizado." : "Usuario creado.");
}

function editUsuario(id) {
  const usuario = state.usuarios.find((item) => String(item.UsuarioID) === String(id));
  if (!usuario) return;

  const form = $("#usuarioForm");
  form.UsuarioID.value = usuario.UsuarioID;
  form.Nombre.value = usuario.Nombre;
  form.Correo.value = usuario.Correo;
  form.Password.value = "";
  form.TipoUsuario.value = usuario.TipoUsuario;
  form.Activo.checked = usuario.Activo !== false;
  form.GrupoID.value = usuario.Grupos?.[0]?.GrupoID || "";
  $("#cancelUsuarioEdit").hidden = false;
  form.Nombre.focus();
}

async function toggleUsuario(id, nextActive) {
  const willActivate = nextActive === "true";
  if (!willActivate && !confirm("Dar de baja este usuario?")) return;

  await api(`/usuarios/${id}`, {
    method: "PUT",
    body: JSON.stringify({ Activo: willActivate })
  });
  await Promise.all([loadUsuarios(), loadAlumnos(), loadGrupos(), loadDashboard()]);
  notify(willActivate ? "Usuario reactivado." : "Usuario dado de baja.");
}

function resetUsuarioForm() {
  $("#usuarioForm").reset();
  $("#usuarioForm").UsuarioID.value = "";
  $("#usuarioForm").Activo.checked = true;
  $("#cancelUsuarioEdit").hidden = true;
}

function renderGrupos() {
  const rows = state.grupos.map((grupo) => {
    const usuarios = grupo.Usuarios || [];
    const preview = usuarios.slice(0, 4).map((usuario) => escapeHTML(usuario.Nombre)).join(", ");
    const more = usuarios.length > 4 ? ` +${usuarios.length - 4}` : "";

    return `
      <tr>
        <td>${escapeHTML(grupo.Nombre)}</td>
        <td>${escapeHTML(grupo.Descripcion || "")}</td>
        <td>${usuarios.length}<br><small>${preview || "Sin alumnos"}${more}</small></td>
        <td>
          <div class="row-actions">
            <button class="button" type="button" data-edit-grupo="${grupo.GrupoID}">Editar</button>
            <button class="button ghost" type="button" data-delete-grupo="${grupo.GrupoID}">Eliminar</button>
          </div>
        </td>
      </tr>
    `;
  }).join("");

  $("#gruposBody").innerHTML = rows || emptyRow(4, "No hay grupos registrados.");
}

async function saveGrupo(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const data = Object.fromEntries(new FormData(form));
  const id = data.GrupoID;
  delete data.GrupoID;

  await api(id ? `/grupos/${id}` : "/grupos", {
    method: id ? "PUT" : "POST",
    body: JSON.stringify(data)
  });

  resetGrupoForm();
  await Promise.all([loadGrupos(), loadUsuarios(), loadDashboard()]);
  notify(id ? "Grupo actualizado." : "Grupo creado.");
}

function editGrupo(id) {
  const grupo = state.grupos.find((item) => String(item.GrupoID) === String(id));
  if (!grupo) return;

  const form = $("#grupoForm");
  form.GrupoID.value = grupo.GrupoID;
  form.Nombre.value = grupo.Nombre;
  form.Descripcion.value = grupo.Descripcion || "";
  $("#cancelGrupoEdit").hidden = false;
  form.Nombre.focus();
}

async function deleteGrupo(id) {
  if (!confirm("Eliminar este grupo?")) return;
  await api(`/grupos/${id}`, { method: "DELETE" });
  await Promise.all([loadGrupos(), loadUsuarios(), loadAlumnos(), loadDashboard()]);
  notify("Grupo eliminado.");
}

function resetGrupoForm() {
  $("#grupoForm").reset();
  $("#grupoForm").GrupoID.value = "";
  $("#cancelGrupoEdit").hidden = true;
}

function syncAssignmentSelection() {
  const grupoId = $("#assignGrupo")?.value;
  const select = $("#assignUsuarios");
  if (!grupoId || !select) return;

  const grupo = state.grupos.find((item) => String(item.GrupoID) === String(grupoId));
  const selected = new Set((grupo?.Usuarios || []).map((usuario) => String(usuario.UsuarioID)));
  [...select.options].forEach((op) => {
    op.selected = selected.has(op.value);
  });
}

async function saveAsignaciones(event) {
  event.preventDefault();
  const grupoId = $("#assignGrupo").value;
  if (!grupoId) throw new Error("Selecciona un grupo.");

  const UsuarioIDs = [...$("#assignUsuarios").selectedOptions].map((op) => Number(op.value));
  await api(`/grupos/${grupoId}/usuarios`, {
    method: "PUT",
    body: JSON.stringify({ UsuarioIDs })
  });

  await Promise.all([loadGrupos(), loadUsuarios(), loadAlumnos(), loadDashboard()]);
  notify("Asignaciones guardadas.");
}

async function loadPreguntas() {
  const [vark, personalidad] = await Promise.all([
    api("/vark/preguntas"),
    api("/personalidad/preguntas")
  ]);
  state.preguntas = [
    ...vark.map((pregunta) => ({ ...pregunta, TipoTest: "VARK" })),
    ...personalidad.map((pregunta) => ({ ...pregunta, TipoTest: "PERSONALIDAD" }))
  ];
  renderPreguntas();
}

function renderOptionsEditor(opciones = null, tipo = $("#preguntaTipo").value) {
  const dims = tipo === "VARK" ? ["V", "A", "R", "K"] : ["E", "I", "S", "N", "T", "F", "J", "P"];
  const rows = opciones?.length ? opciones : (tipo === "VARK"
    ? dims.map((dim) => ({ Texto: "", TipoVARK: dim }))
    : ["E", "I"].map((dim) => ({ Texto: "", Dimension: dim })));

  $("#opcionesEditor").innerHTML = rows.map((opcion, index) => {
    const selected = tipo === "VARK" ? opcion.TipoVARK : opcion.Dimension;
    return `
      <div class="option-edit-row">
        <input data-option-text="${index}" value="${escapeHTML(opcion.Texto || "")}" placeholder="Texto de opcion">
        <select data-option-dim="${index}">
          ${dims.map((dim) => `<option value="${dim}" ${dim === selected ? "selected" : ""}>${dim}</option>`).join("")}
        </select>
      </div>
    `;
  }).join("");
}

function collectOptions(tipo) {
  const opciones = $$(".option-edit-row").map((row) => {
    const Texto = row.querySelector("[data-option-text]").value.trim();
    const dim = row.querySelector("[data-option-dim]").value;
    return tipo === "VARK" ? { Texto, TipoVARK: dim } : { Texto, Dimension: dim };
  }).filter((opcion) => opcion.Texto);

  if (opciones.length < 2) {
    throw new Error("Agrega al menos dos opciones con texto.");
  }

  return opciones;
}

function renderPreguntas() {
  const filter = $("#preguntaFiltro")?.value || "TODOS";
  const preguntas = filter === "TODOS"
    ? state.preguntas
    : state.preguntas.filter((pregunta) => pregunta.TipoTest === filter);

  const rows = preguntas.map((pregunta) => {
    const opciones = pregunta.opciones.map((opcion) => {
      const dim = opcion.TipoVARK || opcion.Dimension;
      return `${escapeHTML(opcion.Texto)} <span class="badge badge-blue">${escapeHTML(dim)}</span>`;
    }).join("<br>");

    return `
      <tr>
        <td><span class="badge ${pregunta.TipoTest === "VARK" ? "badge-blue" : "badge-amber"}">${escapeHTML(pregunta.TipoTest)}</span></td>
        <td>${escapeHTML(pregunta.Pregunta)}</td>
        <td>${opciones}</td>
        <td>
          <div class="row-actions">
            <button class="button" type="button" data-edit-pregunta="${pregunta.TipoTest}:${pregunta.PreguntaID}">Editar</button>
            <button class="button ghost" type="button" data-delete-pregunta="${pregunta.TipoTest}:${pregunta.PreguntaID}">Eliminar</button>
          </div>
        </td>
      </tr>
    `;
  }).join("");

  $("#preguntasBody").innerHTML = rows || emptyRow(4, "No hay preguntas en este filtro.");
}

async function savePregunta(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const id = form.PreguntaID.value;
  const tipo = form.TipoTest.value;
  const path = tipo === "VARK" ? "/vark/preguntas" : "/personalidad/preguntas";
  const body = {
    Pregunta: form.Pregunta.value.trim(),
    opciones: collectOptions(tipo)
  };

  if (!body.Pregunta) throw new Error("La pregunta es obligatoria.");

  await api(id ? `${path}/${id}` : path, {
    method: id ? "PUT" : "POST",
    body: JSON.stringify(body)
  });

  resetPreguntaForm();
  await loadPreguntas();
  notify(id ? "Pregunta actualizada." : "Pregunta creada.");
}

function editPregunta(key) {
  const [tipo, id] = key.split(":");
  const pregunta = state.preguntas.find((item) => item.TipoTest === tipo && String(item.PreguntaID) === id);
  if (!pregunta) return;

  const form = $("#preguntaForm");
  form.PreguntaID.value = pregunta.PreguntaID;
  form.TipoTest.value = pregunta.TipoTest;
  form.Pregunta.value = pregunta.Pregunta;
  renderOptionsEditor(pregunta.opciones, pregunta.TipoTest);
  $("#cancelPreguntaEdit").hidden = false;
  form.Pregunta.focus();
}

async function deletePregunta(key) {
  if (!confirm("Eliminar esta pregunta?")) return;
  const [tipo, id] = key.split(":");
  const path = tipo === "VARK" ? "/vark/preguntas" : "/personalidad/preguntas";
  await api(`${path}/${id}`, { method: "DELETE" });
  await loadPreguntas();
  await loadDashboard();
  notify("Pregunta eliminada.");
}

function resetPreguntaForm() {
  $("#preguntaForm").reset();
  $("#preguntaForm").PreguntaID.value = "";
  $("#cancelPreguntaEdit").hidden = true;
  renderOptionsEditor();
}

function resultadoParams() {
  const params = new URLSearchParams();
  params.set("tipo", $("#resultadoTipo").value);
  if ($("#resultadoQ").value.trim()) params.set("q", $("#resultadoQ").value.trim());
  if ($("#resultadoGrupo").value) params.set("grupoId", $("#resultadoGrupo").value);
  return params;
}

async function buscarResultados() {
  state.resultados = await api(buildPath("/resultados", resultadoParams()));
  renderResultados();
}

function renderResultados() {
  const rows = state.resultados.map((row) => `
    <tr>
      <td>${escapeHTML(fmtDate(row.Fecha))}</td>
      <td>${escapeHTML(row.Usuario?.Nombre || "")}<br><small>${escapeHTML(row.Usuario?.Correo || "")}</small></td>
      <td>${escapeHTML((row.Usuario?.Grupos || []).map((grupo) => grupo.Nombre).join(", ") || "Sin grupo")}</td>
      <td><span class="badge ${row.TipoTest === "VARK" ? "badge-blue" : "badge-amber"}">${escapeHTML(row.TipoTest)}</span></td>
      <td>${escapeHTML(row.Etiqueta || "")}</td>
      <td>${escapeHTML(scoreText(row))}</td>
    </tr>
  `).join("");

  $("#resultadosBody").innerHTML = rows || emptyRow(6, "No hay resultados con esos filtros.");
}

function scoreText(row) {
  if (row.TipoTest === "VARK") {
    return `V ${row.Visual || 0}, A ${row.Aural || 0}, R ${row.Lectura || 0}, K ${row.Kinestesico || 0}`;
  }
  return `E ${row.E || 0}, I ${row.I || 0}, S ${row.S || 0}, N ${row.N || 0}, T ${row.T || 0}, F ${row.F || 0}, J ${row.J || 0}, P ${row.P || 0}`;
}

async function fetchReportData() {
  return api(buildPath("/resultados/reportes", resultadoParams()));
}

function downloadBlob(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

async function descargarJson() {
  const data = await fetchReportData();
  downloadBlob(`reporte-vark-personalidad-${Date.now()}.json`, JSON.stringify(data, null, 2), "application/json");
  notify("Reporte JSON generado.");
}

function csvEscape(value) {
  return `"${String(value ?? "").replace(/"/g, "\"\"")}"`;
}

async function exportCsv() {
  const rows = state.resultados.length ? state.resultados : await api(buildPath("/resultados", resultadoParams()));
  const header = ["Fecha", "Usuario", "Correo", "Grupo", "Test", "Resultado", "Puntajes"];
  const lines = [
    header.map(csvEscape).join(","),
    ...rows.map((row) => [
      fmtDate(row.Fecha),
      row.Usuario?.Nombre || "",
      row.Usuario?.Correo || "",
      (row.Usuario?.Grupos || []).map((grupo) => grupo.Nombre).join(", ") || "Sin grupo",
      row.TipoTest,
      row.Etiqueta || "",
      scoreText(row)
    ].map(csvEscape).join(","))
  ];
  downloadBlob(`resultados-${Date.now()}.csv`, lines.join("\n"), "text/csv;charset=utf-8");
  notify("CSV generado.");
}

function reportFiltersLabel() {
  const tipo = $("#resultadoTipo").selectedOptions[0]?.textContent || "Todos";
  const grupo = $("#resultadoGrupo").selectedOptions[0]?.textContent || "Todos los grupos";
  const q = $("#resultadoQ").value.trim() || "Sin busqueda";
  return { tipo, grupo, q };
}

function reportResultsRows(resultados) {
  return resultados.map((row) => `
    <tr>
      <td>${escapeHTML(fmtDate(row.Fecha))}</td>
      <td>${escapeHTML(row.Usuario?.Nombre || "")}<br><small>${escapeHTML(row.Usuario?.Correo || "")}</small></td>
      <td>${escapeHTML((row.Usuario?.Grupos || []).map((grupo) => grupo.Nombre).join(", ") || "Sin grupo")}</td>
      <td>${escapeHTML(row.TipoTest)}</td>
      <td>${escapeHTML(row.Etiqueta || "")}</td>
      <td>${escapeHTML(scoreText(row))}</td>
    </tr>
  `).join("") || emptyRow(6, "Sin resultados para esta ficha.");
}

function reportGroupRows(rows, fields) {
  return rows.map((row) => `
    <tr>
      <td>${escapeHTML(row.Grupo)}</td>
      <td>${escapeHTML(row.Total)}</td>
      ${fields.map((field) => `<td>${escapeHTML(numberValue(row[field]))}</td>`).join("")}
    </tr>
  `).join("") || emptyRow(fields.length + 2, "Sin resultados grupales.");
}

async function generarPdf() {
  const data = await fetchReportData();
  const filters = reportFiltersLabel();
  const c = data.dashboard.conteos;
  const html = `<!doctype html>
    <html lang="es">
      <head>
        <meta charset="utf-8">
        <title>Ficha tecnica VARK y Personalidad</title>
        <style>
          body { margin: 28px; font-family: Arial, sans-serif; color: #172033; }
          h1 { margin: 0 0 8px; font-size: 24px; }
          h2 { margin: 24px 0 10px; font-size: 18px; }
          .meta, small { color: #607086; }
          .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin: 18px 0; }
          .stat { padding: 10px; border: 1px solid #d9e0ea; border-radius: 6px; }
          .stat strong { display: block; font-size: 22px; }
          table { width: 100%; border-collapse: collapse; margin-top: 8px; }
          th, td { padding: 8px; border: 1px solid #d9e0ea; text-align: left; vertical-align: top; font-size: 12px; }
          th { background: #eef3fb; }
          @media print { body { margin: 18mm; } button { display: none; } }
        </style>
      </head>
      <body>
        <h1>Ficha tecnica VARK y Personalidad</h1>
        <p class="meta">Generado: ${escapeHTML(fmtDate(data.generadoEn))}</p>
        <p class="meta">Tipo: ${escapeHTML(filters.tipo)} | Grupo: ${escapeHTML(filters.grupo)} | Busqueda: ${escapeHTML(filters.q)}</p>

        <div class="stats">
          <div class="stat"><strong>${escapeHTML(c.usuarios)}</strong>Usuarios activos</div>
          <div class="stat"><strong>${escapeHTML(c.grupos)}</strong>Grupos</div>
          <div class="stat"><strong>${escapeHTML(c.resultadosVARK)}</strong>Resultados VARK</div>
          <div class="stat"><strong>${escapeHTML(c.resultadosPersonalidad)}</strong>Resultados personalidad</div>
        </div>

        <h2>Resultados encontrados</h2>
        <table>
          <thead><tr><th>Fecha</th><th>Usuario</th><th>Grupo</th><th>Test</th><th>Resultado</th><th>Puntajes</th></tr></thead>
          <tbody>${reportResultsRows(data.resultados)}</tbody>
        </table>

        <h2>Promedios VARK por grupo</h2>
        <table>
          <thead><tr><th>Grupo</th><th>Total</th><th>V</th><th>A</th><th>R</th><th>K</th></tr></thead>
          <tbody>${reportGroupRows(data.dashboard.vark.porGrupo, ["Visual", "Aural", "Lectura", "Kinestesico"])}</tbody>
        </table>

        <h2>Promedios personalidad por grupo</h2>
        <table>
          <thead><tr><th>Grupo</th><th>Total</th><th>E</th><th>I</th><th>S</th><th>N</th><th>T</th><th>F</th><th>J</th><th>P</th></tr></thead>
          <tbody>${reportGroupRows(data.dashboard.personalidad.porGrupo, ["E", "I", "S", "N", "T", "F", "J", "P"])}</tbody>
        </table>
      </body>
    </html>`;

  const popup = window.open("", "_blank");
  if (!popup) throw new Error("Permite ventanas emergentes para generar el PDF.");
  popup.opener = null;
  popup.document.write(html);
  popup.document.close();
  popup.focus();
  setTimeout(() => popup.print(), 350);
  notify("Ficha PDF lista para imprimir o guardar.");
}

async function loadDashboard() {
  const data = await api("/dashboard");
  state.dashboard = data;
  $("#statUsuarios").textContent = data.conteos.usuarios;
  $("#statAlumnos").textContent = data.conteos.alumnos;
  $("#statAdmins").textContent = data.conteos.admins;
  $("#statGrupos").textContent = data.conteos.grupos;
  $("#statTests").textContent = data.conteos.resultadosVARK + data.conteos.resultadosPersonalidad;
  $("#statContactos").textContent = data.conteos.contactos;

  drawChart("adminVarkChart", "bar", data.vark.distribucion.map((row) => row.Etiqueta), data.vark.distribucion.map((row) => row.Total), "VARK");
  drawChart("adminPersonalidadChart", "doughnut", data.personalidad.distribucion.map((row) => row.Etiqueta), data.personalidad.distribucion.map((row) => row.Total), "Personalidad");
  renderGroupDashboard(data);
}

function renderGroupDashboard(data) {
  $("#varkGrupoBody").innerHTML = data.vark.porGrupo.map((row) => `
    <tr>
      <td>${escapeHTML(row.Grupo)}</td>
      <td>${escapeHTML(row.Total)}</td>
      <td>${escapeHTML(numberValue(row.Visual))}</td>
      <td>${escapeHTML(numberValue(row.Aural))}</td>
      <td>${escapeHTML(numberValue(row.Lectura))}</td>
      <td>${escapeHTML(numberValue(row.Kinestesico))}</td>
    </tr>
  `).join("") || emptyRow(6, "Sin datos VARK por grupo.");

  $("#personalidadGrupoBody").innerHTML = data.personalidad.porGrupo.map((row) => `
    <tr>
      <td>${escapeHTML(row.Grupo)}</td>
      <td>${escapeHTML(row.Total)}</td>
      <td>${escapeHTML(numberValue(row.E))}</td>
      <td>${escapeHTML(numberValue(row.I))}</td>
      <td>${escapeHTML(numberValue(row.S))}</td>
      <td>${escapeHTML(numberValue(row.N))}</td>
      <td>${escapeHTML(numberValue(row.T))}</td>
      <td>${escapeHTML(numberValue(row.F))}</td>
      <td>${escapeHTML(numberValue(row.J))}</td>
      <td>${escapeHTML(numberValue(row.P))}</td>
    </tr>
  `).join("") || emptyRow(10, "Sin datos de personalidad por grupo.");
}

function renderChartFallback(id, labels, values) {
  const fallback = $(`#${id === "adminVarkChart" ? "adminVarkFallback" : "adminPersonalidadFallback"}`);
  if (!fallback) return;

  if (!values.length) {
    fallback.innerHTML = "<p class=\"empty\">Sin datos para graficar.</p>";
    fallback.classList.add("is-visible");
    return;
  }

  const max = Math.max(...values, 1);
  fallback.innerHTML = labels.map((label, index) => `
    <div class="fallback-row">
      <span>${escapeHTML(label)}</span>
      <span class="fallback-track"><span class="fallback-fill" style="width: ${(Number(values[index]) / max) * 100}%"></span></span>
      <strong>${escapeHTML(values[index])}</strong>
    </div>
  `).join("");
  fallback.classList.add("is-visible");
}

function hideChartFallback(id) {
  const fallback = $(`#${id === "adminVarkChart" ? "adminVarkFallback" : "adminPersonalidadFallback"}`);
  if (!fallback) return;
  fallback.classList.remove("is-visible");
  fallback.innerHTML = "";
}

function drawChart(id, type, labels, values, label) {
  const canvas = document.getElementById(id);
  const numericValues = values.map((value) => Number(value || 0));
  const hasValues = numericValues.some((value) => value > 0);

  state.charts[id]?.destroy?.();
  state.charts[id] = null;

  if (!hasValues) {
    canvas.hidden = true;
    renderChartFallback(id, [], []);
    return;
  }

  canvas.hidden = false;
  hideChartFallback(id);

  if (window.Chart) {
    state.charts[id] = new Chart(canvas, {
      type,
      data: {
        labels,
        datasets: [{
          label,
          data: numericValues,
          backgroundColor: chartColors,
          borderColor: "#ffffff",
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: "bottom" } },
        scales: type === "bar" ? { y: { beginAtZero: true, ticks: { precision: 0 } } } : {}
      }
    });
    return;
  }

  drawNativeChart(canvas, type, labels, numericValues);
}

function drawNativeChart(canvas, type, labels, values) {
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(420, rect.width || 520);
  const height = 260;
  const ratio = window.devicePixelRatio || 1;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  canvas.style.height = `${height}px`;
  const ctx = canvas.getContext("2d");
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, width, height);
  ctx.font = "12px Arial";
  ctx.fillStyle = "#607086";

  if (type === "bar") {
    drawNativeBar(ctx, width, height, labels, values);
  } else {
    drawNativeDoughnut(ctx, width, height, labels, values);
  }
}

function drawNativeBar(ctx, width, height, labels, values) {
  const padding = 34;
  const max = Math.max(...values, 1);
  const gap = 14;
  const barWidth = Math.max(18, (width - padding * 2 - gap * (values.length - 1)) / values.length);

  ctx.strokeStyle = "#d9e0ea";
  ctx.beginPath();
  ctx.moveTo(padding, height - padding);
  ctx.lineTo(width - padding, height - padding);
  ctx.stroke();

  values.forEach((value, index) => {
    const x = padding + index * (barWidth + gap);
    const barHeight = Math.max(4, (value / max) * (height - padding * 2 - 28));
    const y = height - padding - barHeight;
    ctx.fillStyle = chartColors[index % chartColors.length];
    ctx.fillRect(x, y, barWidth, barHeight);
    ctx.fillStyle = "#172033";
    ctx.fillText(String(value), x, y - 6);
    ctx.fillStyle = "#607086";
    ctx.fillText(String(labels[index]).slice(0, 12), x, height - 10);
  });
}

function drawNativeDoughnut(ctx, width, height, labels, values) {
  const total = values.reduce((sum, value) => sum + value, 0);
  const cx = width / 2;
  const cy = 104;
  const radius = 82;
  let start = -Math.PI / 2;

  values.forEach((value, index) => {
    const angle = (value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, start, start + angle);
    ctx.closePath();
    ctx.fillStyle = chartColors[index % chartColors.length];
    ctx.fill();
    start += angle;
  });

  ctx.beginPath();
  ctx.arc(cx, cy, 42, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffff";
  ctx.fill();

  const legendY = 210;
  labels.forEach((label, index) => {
    const x = 22 + (index % 3) * 150;
    const y = legendY + Math.floor(index / 3) * 20;
    ctx.fillStyle = chartColors[index % chartColors.length];
    ctx.fillRect(x, y - 10, 10, 10);
    ctx.fillStyle = "#607086";
    ctx.fillText(`${String(label).slice(0, 14)} (${values[index]})`, x + 16, y);
  });
}

async function loadContactos() {
  const params = new URLSearchParams();
  const q = $("#contactoSearch")?.value.trim();
  if (q) params.set("q", q);

  state.contactos = await api(buildPath("/contacto", params));
  const rows = state.contactos.map((contacto) => `
    <tr>
      <td>${escapeHTML(fmtDate(contacto.Fecha))}</td>
      <td>${escapeHTML(contacto.Nombre)}</td>
      <td>${escapeHTML(contacto.Correo)}</td>
      <td>${escapeHTML(contacto.Mensaje)}</td>
      <td><button class="button ghost" type="button" data-delete-contacto="${contacto.ContactoID}">Eliminar</button></td>
    </tr>
  `).join("");

  $("#contactosBody").innerHTML = rows || emptyRow(5, "No hay mensajes de contacto.");
}

async function deleteContacto(id) {
  if (!confirm("Eliminar este mensaje?")) return;
  await api(`/contacto/${id}`, { method: "DELETE" });
  await Promise.all([loadContactos(), loadDashboard()]);
  notify("Mensaje eliminado.");
}

function bindEvents() {
  $("#adminLoginForm").addEventListener("submit", (event) => login(event).catch(showMessage));
  $("#adminLogout").addEventListener("click", logout);
  $("#refreshAdmin").addEventListener("click", () => initAdmin().catch(showMessage));

  $(".side-nav").addEventListener("click", (event) => {
    const link = event.target.closest("[data-section]");
    if (!link) return;
    event.preventDefault();
    showSection(link.dataset.section);
  });

  window.addEventListener("hashchange", () => showSection(location.hash.replace("#", "") || "dashboard"));

  $("#usuarioForm").addEventListener("submit", (event) => saveUsuario(event).catch(showMessage));
  $("#cancelUsuarioEdit").addEventListener("click", resetUsuarioForm);
  $("#buscarUsuarios").addEventListener("click", () => loadUsuarios().catch(showMessage));
  ["#usuarioRol", "#usuarioEstado", "#usuarioGrupoFiltro"].forEach((selector) => {
    $(selector).addEventListener("change", () => loadUsuarios().catch(showMessage));
  });
  $("#usuarioSearch").addEventListener("keydown", (event) => {
    if (event.key === "Enter") loadUsuarios().catch(showMessage);
  });
  $("#usuariosBody").addEventListener("click", (event) => {
    const edit = event.target.closest("[data-edit-usuario]");
    const toggle = event.target.closest("[data-toggle-usuario]");
    if (edit) editUsuario(edit.dataset.editUsuario);
    if (toggle) toggleUsuario(toggle.dataset.toggleUsuario, toggle.dataset.nextActive).catch(showMessage);
  });

  $("#grupoForm").addEventListener("submit", (event) => saveGrupo(event).catch(showMessage));
  $("#cancelGrupoEdit").addEventListener("click", resetGrupoForm);
  $("#gruposBody").addEventListener("click", (event) => {
    const edit = event.target.closest("[data-edit-grupo]");
    const remove = event.target.closest("[data-delete-grupo]");
    if (edit) editGrupo(edit.dataset.editGrupo);
    if (remove) deleteGrupo(remove.dataset.deleteGrupo).catch(showMessage);
  });
  $("#assignGrupo").addEventListener("change", syncAssignmentSelection);
  $("#asignacionForm").addEventListener("submit", (event) => saveAsignaciones(event).catch(showMessage));

  $("#preguntaTipo").addEventListener("change", () => renderOptionsEditor());
  $("#preguntaFiltro").addEventListener("change", renderPreguntas);
  $("#preguntaForm").addEventListener("submit", (event) => savePregunta(event).catch(showMessage));
  $("#cancelPreguntaEdit").addEventListener("click", resetPreguntaForm);
  $("#preguntasBody").addEventListener("click", (event) => {
    const edit = event.target.closest("[data-edit-pregunta]");
    const remove = event.target.closest("[data-delete-pregunta]");
    if (edit) editPregunta(edit.dataset.editPregunta);
    if (remove) deletePregunta(remove.dataset.deletePregunta).catch(showMessage);
  });

  $("#buscarResultados").addEventListener("click", () => buscarResultados().catch(showMessage));
  $("#generarPdf").addEventListener("click", () => generarPdf().catch(showMessage));
  $("#exportCsv").addEventListener("click", () => exportCsv().catch(showMessage));
  $("#generarJson").addEventListener("click", () => descargarJson().catch(showMessage));
  ["#resultadoTipo", "#resultadoGrupo"].forEach((selector) => {
    $(selector).addEventListener("change", () => buscarResultados().catch(showMessage));
  });
  $("#resultadoQ").addEventListener("keydown", (event) => {
    if (event.key === "Enter") buscarResultados().catch(showMessage);
  });

  $("#buscarContactos").addEventListener("click", () => loadContactos().catch(showMessage));
  $("#contactoSearch").addEventListener("keydown", (event) => {
    if (event.key === "Enter") loadContactos().catch(showMessage);
  });
  $("#contactosBody").addEventListener("click", (event) => {
    const remove = event.target.closest("[data-delete-contacto]");
    if (remove) deleteContacto(remove.dataset.deleteContacto).catch(showMessage);
  });
}

renderOptionsEditor();
bindEvents();
checkAuth();
