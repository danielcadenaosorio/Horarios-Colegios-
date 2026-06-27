// --- CONFIGURACIÓN DE LA INSTITUCIÓN ---
const INSTITUCION_ACTUAL = {
    nombre: "I.E. Barrio Santander",
    color: "#d32f2f"
};

const MATERIAS_PREDEFINIDAS = [
    { id: 1, nombre: "Matemáticas" },
    { id: 2, nombre: "Español" },
    { id: 3, nombre: "Inglés" },
    { id: 4, nombre: "Ciencias Sociales" },
    { id: 5, nombre: "Física" },     
    { id: 6, nombre: "Química" },    
    { id: 7, nombre: "Filosofía" },
    { id: 8, nombre: "Ética" },         
    { id: 9, nombre: "Religión" },      
    { id: 10, nombre: "Tecnología" },
    { id: 11, nombre: "Artística" },          
    { id: 12, nombre: "Ciencias Políticas" },
    { id: 13, nombre: "Biología" },
    { id: 14, nombre: "Educación Física" }
];

// Definición de las horas de clase individuales
const bloquesHoras = [
    { id: "1", texto: "06:15 - 07:10" },
    { id: "2", texto: "07:10 - 08:05" },
    { id: "3", texto: "08:05 - 09:00" },
    { id: "4", texto: "09:30 - 10:25" },
    { id: "5", texto: "10:25 - 11:20" },
    { id: "6", texto: "11:20 - 12:15" }
];

const diasSemana = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"];

// Claves persistentes en LocalStorage
let profesores = JSON.parse(localStorage.getItem('santander_profesores_v1')) || [];
let grupos = JSON.parse(localStorage.getItem('santander_grupos_v1')) || [];
let horarios = JSON.parse(localStorage.getItem('santander_horarios_v1')) || [];

// --- INICIALIZACIÓN ---
document.addEventListener("DOMContentLoaded", () => {
    document.documentElement.style.setProperty('--color-primario', INSTITUCION_ACTUAL.color);
    
    renderizarCheckboxesMaterias();
    actualizarSelectsYTablas();
    inyectarOpcionesDeBloquesEficientes(); // Nueva función de agilidad
    renderizarEstructuraHorarioVacia();
    renderizarEstructuraHorarioProfeVacia();
});

function cambiarSeccion(seccionId) {
    document.querySelectorAll('.modulo-sec').forEach(sec => sec.classList.add('oculto'));
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    
    document.getElementById(`sec-${seccionId}`).classList.remove('oculto');
    document.getElementById(`btn-sec-${seccionId}`).classList.add('active');

    if (seccionId === 'horarios-profes') {
        cargarHorarioIndividualProfesor();
    }
}

// Inyecta las opciones en los formularios permitiendo elegir horas simples o bloques dobles
function inyectarOpcionesDeBloquesEficientes() {
    const selectGrupoHoras = document.getElementById('horario-bloque');
    const selectProfeHoras = document.getElementById('profe-horario-bloque');
    
    const opcionesHTML = `
        <option value="">-- Selecciona Horario o Bloque --</option>
        <optgroup label="⏱️ Horas Individuales">
            <option value="1">1° Clase (06:15 - 07:10)</option>
            <option value="2">2° Clase (07:10 - 08:05)</option>
            <option value="3">3° Clase (08:05 - 09:00)</option>
            <option value="4">4° Clase (09:30 - 10:25)</option>
            <option value="5">5° Clase (10:25 - 11:20)</option>
            <option value="6">6° Clase (11:20 - 12:15)</option>
        </optgroup>
        <optgroup label="🚀 Bloques Dobles (Súper Eficiente)">
            <option value="1-2">Bloque Doble: 1° y 2° Clase (06:15 - 08:05)</option>
            <option value="2-3">Bloque Doble: 2° y 3° Clase (07:10 - 09:00)</option>
            <option value="4-5">Bloque Doble: 4° y 5° Clase (09:30 - 11:20)</option>
            <option value="5-6">Bloque Doble: 5° y 6° Clase (10:25 - 12:15)</option>
        </optgroup>
    `;
    
    if(selectGrupoHoras) selectGrupoHoras.innerHTML = opcionesHTML;
    if(selectProfeHoras) selectProfeHoras.innerHTML = opcionesHTML;
}

function renderizarCheckboxesMaterias() {
    const contenedor = document.getElementById('materias-checkboxes-zone');
    if (!contenedor) return;
    contenedor.innerHTML = "";
    MATERIAS_PREDEFINIDAS.forEach(m => {
        contenedor.innerHTML += `
            <label style="font-weight:normal; cursor:pointer; margin-right:10px; display:inline-block;">
                <input type="checkbox" name="prof-materias-multi" value="${m.id}"> ${m.nombre}
            </label>
        `;
    });
}

function obtenerHorasDictadas(profesorId) {
    return horarios.filter(h => h.profesorId === profesorId).length;
}

function generarColorPastelPorNombre(nombre) {
    let hash = 0;
    for (let i = 0; i < nombre.length; i++) {
        hash = nombre.charCodeAt(i) + ((hash << 5) - hash);
    }
    const hue = Math.abs(hash) % 360;
    return `hsl(${hue}, 70%, 85%)`;
}

// --- GESTIÓN DE PROFESORES ---
function guardarProfesor(e) {
    e.preventDefault();
    const idEdicion = document.getElementById('prof-id-edicion').value;
    const nombre = document.getElementById('prof-nombre').value;
    
    const cbMaterias = document.querySelectorAll('input[name="prof-materias-multi"]:checked');
    const materiasIds = Array.from(cbMaterias).map(cb => parseInt(cb.value));

    const cbGrados = document.querySelectorAll('input[name="grados-aptos"]:checked');
    const gradosAptos = Array.from(cbGrados).map(cb => parseInt(cb.value));

    if (materiasIds.length === 0) {
        alert("Por favor, selecciona al menos una materia para este profesor.");
        return;
    }
    if (gradosAptos.length === 0) {
        alert("Por favor, selecciona al menos un grado apto para este profesor.");
        return;
    }

    if (idEdicion) {
        const profId = parseInt(idEdicion);
        const index = profesores.findIndex(p => p.id === profId);
        if (index !== -1) {
            profesores[index].nombre = nombre;
            profesores[index].materiasIds = materiasIds;
            profesores[index].gradosAptos = gradosAptos;
            
            horarios.forEach(h => {
                if (h.profesorId === profId) h.profesorNombre = nombre;
            });
        }
    } else {
        const nuevoProfesor = {
            id: Date.now(),
            nombre: nombre,
            materiasIds: materiasIds,
            gradosAptos: gradosAptos
        };
        profesores.push(nuevoProfesor);
    }

    guardarEnLocalStorage();
    cancelarEdicionProfesor();
    actualizarSelectsYTablas();
    cargarHorarioGrupo();
}

function prepararEditarProfesor(id) {
    const profe = profesores.find(p => p.id === id);
    if (!profe) return;

    document.getElementById('titulo-formulario-profesores').innerText = "✏️ Editar Datos del Profesor";
    document.getElementById('btn-guardar-profesor').innerText = "Actualizar Profesor";
    document.getElementById('btn-cancelar-edicion').classList.remove('oculto');
    
    document.getElementById('prof-id-edicion').value = profe.id;
    document.getElementById('prof-nombre').value = profe.nombre;

    document.querySelectorAll('input[name="prof-materias-multi"]').forEach(cb => {
        cb.checked = profe.materiasIds.includes(parseInt(cb.value));
    });

    document.querySelectorAll('input[name="grados-aptos"]').forEach(cb => {
        cb.checked = profe.gradosAptos.includes(parseInt(cb.value));
    });
}

function cancelarEdicionProfesor() {
    document.getElementById('form-profesores').reset();
    document.getElementById('prof-id-edicion').value = "";
    document.getElementById('titulo-formulario-profesores').innerText = "Registrar Nuevo Profesor";
    document.getElementById('btn-guardar-profesor').innerText = "Guardar Profesor";
    document.getElementById('btn-cancelar-edicion').classList.add('oculto');
    renderizarCheckboxesMaterias();
}

function eliminarProfesor(id) {
    if(confirm("¿Seguro que deseas eliminar este profesor y sus clases?")) {
        profesores = profesores.filter(p => p.id !== id);
        horarios = horarios.filter(h => h.profesorId !== id);
        guardarEnLocalStorage();
        actualizarSelectsYTablas();
        cargarHorarioGrupo();
    }
}

// --- GESTIÓN DE GRUPOS ---
function guardarGrupo(e) {
    e.preventDefault();
    const gradoInput = document.getElementById('grupo-grado').value;
    const numeroInput = document.getElementById('grupo-numero').value;
    const jornada = document.getElementById('grupo-jornada').value;

    const grado = parseInt(gradoInput);
    const numero = parseInt(numeroInput);

    if (grado >= 1 && grado <= 5 && jornada !== "Tarde") {
        alert("Regla de la I.E.: Primaria (1° a 5°) funciona únicamente en la jornada de la TARDE.");
        return;
    }
    if (grado === 6 && numero >= 1 && numero <= 5 && jornada !== "Tarde") {
        alert(`Regla de la I.E.: El grupo 6°${numero} corresponde obligatoriamente a la jornada de la TARDE.`);
        return;
    }
    if (grado === 6 && numero === 6 && jornada !== "Mañana") {
        alert("Regla de la I.E.: El grupo 6°6 pertenece exclusivamente a la jornada de la MAÑANA.");
        return;
    }
    if (grado > 6 && jornada !== "Mañana") {
        alert("Regla de la I.E.: De 7° hasta 11° las clases pertenecen únicamente a la jornada de la MAÑANA.");
        return;
    }

    const idGrupo = `${gradoInput}°${numeroInput}-${jornada}`;

    if (grupos.some(g => g.id === idGrupo)) {
        alert("Este grupo ya se encuentra registrado.");
        return;
    }

    const nuevoGrupo = { id: idGrupo, grado: grado, numero: numeroInput, jornada };
    grupos.push(nuevoGrupo);
    guardarEnLocalStorage();
    document.getElementById('form-grupos').reset();
    actualizarSelectsYTablas();
}

function eliminarGrupo(id) {
    if(confirm("¿Deseas eliminar este grupo?")) {
        grupos = grupos.filter(g => g.id !== id);
        horarios = horarios.filter(h => h.grupoId !== id);
        guardarEnLocalStorage();
        actualizarSelectsYTablas();
        cargarHorarioGrupo();
    }
}

// --- HORARIO DE GRUPOS ---
function renderizarEstructuraHorarioVacia() {
    const cuerpo = document.getElementById('cuerpo-horario');
    if (!cuerpo) return;
    cuerpo.innerHTML = "";
    bloquesHoras.forEach(b => {
        let fila = `<tr><td><strong>${b.texto}</strong><br><small style="color:#7f8c8d;">Clase ${b.id}</small></td>`;
        diasSemana.forEach(dia => {
            fila += `<td id="celda-${b.id}-${dia}"> <span style="color:#ccc;">Vacío</span> </td>`;
        });
        fila += `</tr>`;
        cuerpo.innerHTML += fila;
    });
}

function cargarHorarioGrupo() {
    renderizarEstructuraHorarioVacia();
    const grupoId = document.getElementById('filtro-grupo').value;
    const zonaAsignacion = document.getElementById('zona-asignacion');

    if (!grupoId) {
        zonaAsignacion.classList.add('oculto');
        return;
    }

    zonaAsignacion.classList.remove('oculto');
    document.getElementById('grupo-seleccionado-txt').innerText = grupoId;

    const grupoObj = grupos.find(g => g.id === grupoId);
    filtrarProfesoresPorAsignacion(grupoObj.grado);

    const clasesGrupo = horarios.filter(h => h.grupoId === grupoId);
    clasesGrupo.forEach(c => {
        const celda = document.getElementById(`celda-${c.bloqueId}-${c.dia}`);
        if (celda) {
            const colorFondo = generarColorPastelPorNombre(c.profesorNombre);
            celda.innerHTML = `
                <div class="celda-clase" style="background-color: ${colorFondo}; border-left: 5px solid hsl(${colorFondo.match(/\d+/)[0]}, 70%, 45%); border-radius: 4px; padding: 6px;">
                    <span class="materia-txt" style="font-weight: bold; display: block;">${c.materiaNombre}</span>
                    <span class="profe-txt" style="font-size: 0.85rem; color: #2c3e50; display: block; margin-top: 2px;">${c.profesorNombre}</span>
                    <button class="btn-quitar-bloque" onclick="quitarBloqueHorario('${c.id}')">×</button>
                </div>
            `;
        }
    });
}

function filtrarProfesoresPorAsignacion(grado) {
    const selectProfHorario = document.getElementById('horario-profesor');
    selectProfHorario.innerHTML = '<option value="">Selecciona Profesor</option>';
    document.getElementById('horario-materia-bloque').innerHTML = '<option value="">Selecciona Materia para esta clase</option>';

    profesores.forEach(p => {
        if (p.gradosAptos && p.gradosAptos.includes(grado)) {
            const horasDisponibles = 40 - obtenerHorasDictadas(p.id);
            if (horasDisponibles > 0) {
                selectProfHorario.innerHTML += `<option value="${p.id}">${p.nombre} (Disp: ${horasDisponibles}h)</option>`;
            }
        }
    });
}

function actualizarMateriasDelProfesorEnHorario() {
    const profesorId = parseInt(document.getElementById('horario-profesor').value);
    const selectMateria = document.getElementById('horario-materia-bloque');
    selectMateria.innerHTML = '<option value="">Selecciona Materia para esta clase</option>';

    if (!profesorId) return;
    const profeObj = profesores.find(p => p.id === profesorId);
    profeObj.materiasIds.forEach(mId => {
        const matObj = MATERIAS_PREDEFINIDAS.find(m => m.id === mId);
        if (matObj) selectMateria.innerHTML += `<option value="${matObj.nombre}">${matObj.nombre}</option>`;
    });
}

function guardarBloqueHorario(e) {
    e.preventDefault();
    const grupoId = document.getElementById('filtro-grupo').value;
    const dia = document.getElementById('horario-dia').value;
    const bloqueInput = document.getElementById('horario-bloque').value;
    const profesorId = parseInt(document.getElementById('horario-profesor').value);
    const materiaNombre = document.getElementById('horario-materia-bloque').value;

    // Detectar si seleccionaron un bloque doble (ej: "1-2") o una hora única (ej: "3")
    const listaBloquesAProcesar = bloqueInput.includes('-') ? bloqueInput.split('-') : [bloqueInput];

    let exitoTotal = true;
    listaBloquesAProcesar.forEach(bId => {
        const guardadoExitoso = ejecutarGuardadoDeBloque(grupoId, dia, bId, profesorId, materiaNombre);
        if (!guardadoExitoso) exitoTotal = false;
    });

    if (exitoTotal) {
        document.getElementById('form-horario').reset();
        cargarHorarioGrupo();
    }
}

function quitarBloqueHorario(idClase) {
    horarios = horarios.filter(h => h.id !== idClase);
    guardarEnLocalStorage();
    actualizarSelectsYTablas();
    cargarHorarioGrupo();
}

// --- HORARIOS INDIVIDUALES DE PROFESORES ---
function renderizarEstructuraHorarioProfeVacia() {
    const cuerpo = document.getElementById('cuerpo-horario-profe');
    if (!cuerpo) return;
    cuerpo.innerHTML = "";
    bloquesHoras.forEach(b => {
        let fila = `<tr><td><strong>${b.texto}</strong><br><small style="color:#7f8c8d;">Clase ${b.id}</small></td>`;
        diasSemana.forEach(dia => {
            fila += `<td id="celda-profe-${b.id}-${dia}"> <span class="celda-libre-badge">Libre</span> </td>`;
        });
        fila += `</tr>`;
        cuerpo.innerHTML += fila;
    });
}

function cargarHorarioIndividualProfesor() {
    renderizarEstructuraHorarioProfeVacia();
    const profesorId = parseInt(document.getElementById('filtro-profe-horario').value);
    const resumenCard = document.getElementById('resumen-profe-card');

    if (!profesorId) {
        if (resumenCard) resumenCard.classList.add('oculto');
        return;
    }

    if (resumenCard) resumenCard.classList.remove('oculto');
    const profeObj = profesores.find(p => p.id === profesorId);
    
    const nombresMaterias = profeObj.materiasIds.map(mId => {
        const m = MATERIAS_PREDEFINIDAS.find(mat => mat.id === mId);
        return m ? m.nombre : '';
    }).join(', ');

    const horasDictadas = obtenerHorasDictadas(profesorId);
    const horasLibresEnJornada = 30 - horasDictadas;

    document.getElementById('resumen-profe-nombre').innerText = profeObj.nombre;
    document.getElementById('resumen-profe-materia').innerText = nombresMaterias;
    document.getElementById('resumen-profe-dictadas').innerText = horasDictadas;
    document.getElementById('resumen-profe-libres').innerText = `${horasLibresEnJornada} clases libres`;

    const selectGrupo = document.getElementById('profe-horario-grupo');
    const selectMateria = document.getElementById('profe-horario-materia');
    
    selectGrupo.innerHTML = '<option value="">Selecciona Grupo</option>';
    selectMateria.innerHTML = '<option value="">Selecciona Materia</option>';

    grupos.forEach(g => {
        if (profeObj.gradosAptos.includes(g.grado)) {
            selectGrupo.innerHTML += `<option value="${g.id}">${g.id}</option>`;
        }
    });

    profeObj.materiasIds.forEach(mId => {
        const mat = MATERIAS_PREDEFINIDAS.find(m => m.id === mId);
        if (mat) selectMateria.innerHTML += `<option value="${mat.nombre}">${mat.nombre}</option>`;
    });

    const agendaProfe = horarios.filter(h => h.profesorId === profesorId);
    agendaProfe.forEach(c => {
        const celda = document.getElementById(`celda-profe-${c.bloqueId}-${c.dia}`);
        if (celda) {
            const colorFondo = generarColorPastelPorNombre(c.profesorNombre);
            celda.innerHTML = `
                <div class="celda-profe-ocupado" style="background-color: ${colorFondo}; border-left: 5px solid hsl(${colorFondo.match(/\d+/)[0]}, 70%, 45%); border-radius: 4px; padding: 6px; position: relative;">
                    <span class="grupo-txt" style="font-weight: bold; display: block; color: #2c3e50;">Grupo: ${c.grupoId.split('-')[0]}</span>
                    <small style="color: #4d5656; display: block; margin-top: 2px; font-size: 0.85rem;">${c.materiaNombre}</small>
                    <button class="btn-quitar-bloque" onclick="quitarBloqueHorarioDesdeVistaProfe('${c.id}')">×</button>
                </div>
            `;
        }
    });
}

function guardarBloqueHorarioDesdeProfe(e) {
    e.preventDefault();
    const profesorId = parseInt(document.getElementById('filtro-profe-horario').value);
    const dia = document.getElementById('profe-horario-dia').value;
    const bloqueInput = document.getElementById('profe-horario-bloque').value;
    const grupoId = document.getElementById('profe-horario-grupo').value;
    const materiaNombre = document.getElementById('profe-horario-materia').value;

    const listaBloquesAProcesar = bloqueInput.includes('-') ? bloqueInput.split('-') : [bloqueInput];

    let exitoTotal = true;
    listaBloquesAProcesar.forEach(bId => {
        const guardadoExitoso = ejecutarGuardadoDeBloque(grupoId, dia, bId, profesorId, materiaNombre);
        if (!guardadoExitoso) exitoTotal = false;
    });

    if (exitoTotal) {
        document.getElementById('form-horario-desde-profe').reset();
        cargarHorarioIndividualProfesor();
    }
}

function quitarBloqueHorarioDesdeVistaProfe(idClase) {
    horarios = horarios.filter(h => h.id !== idClase);
    guardarEnLocalStorage();
    actualizarSelectsYTablas();
    cargarHorarioIndividualProfesor();
}

// --- NÚCLEO DE VALIDACIÓN INTELIGENTE ---
function ejecutarGuardadoDeBloque(grupoId, dia, bloqueId, profesorId, materiaNombre) {
    if (!grupoId || !dia || !bloqueId || !profesorId || !materiaNombre) {
        return false;
    }

    const profeObj = profesores.find(p => p.id === profesorId);
    const horasActuales = obtenerHorasDictadas(profesorId);

    if (horasActuales >= 40) {
        alert(`¡No se puede! El profesor ${profeObj.nombre} ya cumplió su tope de 40 horas.`);
        return false;
    }

    const cruceProfesor = horarios.some(h => h.profesorId === profesorId && h.dia === dia && h.bloqueId === bloqueId && h.grupoId !== grupoId);
    if (cruceProfesor) {
        alert(`¡Conflicto! ${profeObj.nombre} ya tiene otra clase asignada el ${dia} en la hora ${bloqueId}.`);
        return false;
    }

    const cruceGrupo = horarios.some(h => h.grupoId === grupoId && h.dia === dia && h.bloqueId === bloqueId && h.profesorId !== profesorId);
    if (cruceGrupo) {
        const claseExistente = horarios.find(h => h.grupoId === grupoId && h.dia === dia && h.bloqueId === bloqueId);
        if(!confirm(`La hora ${bloqueId} del ${dia} ya tiene clase de ${claseExistente.materiaNombre} con ${claseExistente.profesorNombre}. ¿Deseas reemplazarla?`)) {
            return false;
        }
    }

    // Limpiar clase previa en esa celda específica antes de guardar
    horarios = horarios.filter(h => !(h.grupoId === grupoId && h.dia === dia && h.bloqueId === bloqueId));

    const nuevaClase = {
        id: `${grupoId}-${dia}-${bloqueId}`,
        grupoId: grupoId,
        dia: dia,
        bloqueId: bloqueId,
        profesorId: profesorId,
        profesorNombre: profeObj.nombre,
        materiaNombre: materiaNombre
    };

    horarios.push(nuevaClase);
    guardarEnLocalStorage();
    actualizarSelectsYTablas();
    return true;
}

function guardarEnLocalStorage() {
    localStorage.setItem('santander_profesores_v1', JSON.stringify(profesores));
    localStorage.setItem('santander_grupos_v1', JSON.stringify(grupos));
    localStorage.setItem('santander_horarios_v1', JSON.stringify(horarios));
}

// --- ACTUALIZADORES ---
function actualizarSelectsYTablas() {
    const filtroGrupo = document.getElementById('filtro-grupo');
    if (filtroGrupo) {
        const valGrupoSel = filtroGrupo.value;
        filtroGrupo.innerHTML = '<option value="">-- Selecciona un grupo --</option>';
        grupos.sort((a,b) => a.id.localeCompare(b.id));
        grupos.forEach(g => {
            filtroGrupo.innerHTML += `<option value="${g.id}">${g.id}</option>`;
        });
        filtroGrupo.value = valGrupoSel;
    }

    const filtroProfeHorario = document.getElementById('filtro-profe-horario');
    if (filtroProfeHorario) {
        const valProfeSel = filtroProfeHorario.value;
        filtroProfeHorario.innerHTML = '<option value="">-- Selecciona un docente --</option>';
        profesores.sort((a,b) => a.nombre.localeCompare(b.nombre));
        profesores.forEach(p => {
            filtroProfeHorario.innerHTML += `<option value="${p.id}">${p.nombre}</option>`;
        });
        filtroProfeHorario.value = valProfeSel;
    }

    const tablaProfes = document.getElementById('lista-profesores');
    if (tablaProfes) {
        tablaProfes.innerHTML = "";
        profesores.forEach(p => {
            const materiasNombres = p.materiasIds ? p.materiasIds.map(mId => {
                const m = MATERIAS_PREDEFINIDAS.find(mat => mat.id === mId);
                return m ? m.nombre : '';
            }).join(', ') : 'Ninguna';

            const horasDictadas = obtenerHorasDictadas(p.id);
            const horasDisponibles = 40 - horasDictadas;
            const badgeClass = horasDisponibles <= 5 ? 'badge-horas alerta' : 'badge-horas ok';
            const listaGrados = p.gradosAptos ? p.gradosAptos.map(g => `${g}°`).join(', ') : 'Ninguno';

            tablaProfes.innerHTML += `
                <tr>
                    <td><strong>${p.nombre}</strong></td>
                    <td><span style="color:#4d5656; font-size:0.9rem;">${materiasNombres}</span></td>
                    <td><span style="color:var(--color-primario); font-weight:bold;">${listaGrados}</span></td>
                    <td>${horasDictadas} hrs</td>
                    <td><span class="${badgeClass}">${horasDisponibles} hrs disponibles</span></td>
                    <td>
                        <button class="btn-primario" onclick="prepararEditarProfesor(${p.id})" style="padding: 5px 10px; font-size: 0.85rem; margin-right: 5px;">Editar</button>
                        <button class="btn-borrar" onclick="eliminarProfesor(${p.id})">Eliminar</button>
                    </td>
                </tr>
            `;
        });
    }

    const tablaGrupos = document.getElementById('lista-grupos');
    if (tablaGrupos) {
        tablaGrupos.innerHTML = "";
        grupos.forEach(g => {
            tablaGrupos.innerHTML += `
                <tr>
                    <td><strong>${g.id}</strong></td>
                    <td>Grado ${g.grado}°</td>
                    <td>${g.jornada}</td>
                    <td><button class="btn-borrar" onclick="eliminarGrupo('${g.id}')">Eliminar</button></td>
                </tr>
            `;
        });
    }
}