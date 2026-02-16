// Estado global de la aplicación
let estaciones = [];
let estacionActualEditando = null;

// Inicializar la aplicación
function iniciarApp() {
    cargarDatos();
    mostrarFecha();
    renderizarEstaciones();
}

// Mostrar fecha actual
function mostrarFecha() {
    const hoy = new Date();
    const opciones = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('fecha').textContent = hoy.toLocaleDateString('es-ES', opciones);
}

// Cargar datos del localStorage
function cargarDatos() {
    const datosGuardados = localStorage.getItem('checklistCocinaEstaciones');
    if (datosGuardados) {
        estaciones = JSON.parse(datosGuardados);
    } else {
        // Crear estación por defecto con los ingredientes iniciales
        estaciones = [{
            id: Date.now(),
            nombre: 'Mi Estación',
            ingredientes: [
                { id: 1, nombre: 'Fresno' },
                { id: 2, nombre: 'Lemongrass' },
                { id: 3, nombre: 'Pistacho (rodajas)' },
                { id: 4, nombre: 'Paobon' },
                { id: 5, nombre: 'Espárragos' },
                { id: 6, nombre: 'Cebollitas Cambray' },
                { id: 7, nombre: 'Pistacho (molido)' },
                { id: 8, nombre: 'Limón' },
                { id: 9, nombre: 'King Trumpet' },
                { id: 10, nombre: 'Pavé' },
                { id: 11, nombre: 'Brócoli' }
            ],
            estado: {}
        }];
        
        // Inicializar estado de ingredientes
        estaciones[0].ingredientes.forEach(ing => {
            estaciones[0].estado[ing.id] = { bajo: false, prioridad: null };
        });
        
        guardarDatos();
    }
}

// Guardar datos en localStorage
function guardarDatos() {
    localStorage.setItem('checklistCocinaEstaciones', JSON.stringify(estaciones));
    mostrarToast('Guardado correctamente ✓');
}

// Renderizar todas las estaciones
function renderizarEstaciones() {
    const container = document.getElementById('estacionesContainer');
    const emptyState = document.getElementById('emptyState');
    
    if (estaciones.length === 0) {
        container.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }
    
    emptyState.style.display = 'none';
    container.innerHTML = '';
    
    estaciones.forEach(estacion => {
        const card = crearCardEstacion(estacion);
        container.appendChild(card);
    });
}

// Crear card de estación
function crearCardEstacion(estacion) {
    const div = document.createElement('div');
    div.className = 'estacion-card';
    
    const ingredientesBajos = Object.values(estacion.estado).filter(e => e.bajo).length;
    
    div.innerHTML = `
        <div class="estacion-header">
            <div style="display: flex; align-items: center;">
                <div class="estacion-nombre">${estacion.nombre}</div>
                ${ingredientesBajos > 0 ? `<span class="contador-badge">${ingredientesBajos}</span>` : ''}
            </div>
            <div>
                <button class="btn-icon" onclick="compartirEstacion(${estacion.id})">📤</button>
                <button class="btn-icon" onclick="mostrarModalEditarEstacion(${estacion.id})">⚙️</button>
            </div>
        </div>
        <div id="ingredientes-${estacion.id}"></div>
        <button class="btn btn-success" onclick="resetearEstacion(${estacion.id})">🔄 Limpiar Checklist</button>
    `;
    
    // Renderizar ingredientes después de agregar al DOM
    setTimeout(() => {
        renderizarIngredientes(estacion);
    }, 0);
    
    return div;
}

// Renderizar ingredientes de una estación
function renderizarIngredientes(estacion) {
    const container = document.getElementById(`ingredientes-${estacion.id}`);
    if (!container) return;
    
    container.innerHTML = '';
    
    estacion.ingredientes.forEach(ing => {
        const estado = estacion.estado[ing.id] || { bajo: false, prioridad: null };
        const div = document.createElement('div');
        div.className = `ingrediente ${estado.bajo ? 'bajo' : ''}`;
        
        let prioridadBadge = '';
        if (estado.bajo && estado.prioridad) {
            prioridadBadge = `<span class="badge-prioridad badge-${estado.prioridad}">${estado.prioridad}</span>`;
        }
        
        div.innerHTML = `
            <div class="ingrediente-header">
                <div class="ingrediente-nombre">
                    <input type="checkbox" class="checkbox" 
                           ${estado.bajo ? 'checked' : ''} 
                           onchange="toggleBajo(${estacion.id}, ${ing.id})">
                    ${ing.nombre}
                </div>
                ${prioridadBadge}
            </div>
            <div class="prioridad-selector ${estado.bajo ? '' : 'hidden'}">
                <button class="prioridad-btn ${estado.prioridad === 'alta' ? 'alta' : ''}" 
                        onclick="setPrioridad(${estacion.id}, ${ing.id}, 'alta')">🔴 Alta</button>
                <button class="prioridad-btn ${estado.prioridad === 'media' ? 'media' : ''}" 
                        onclick="setPrioridad(${estacion.id}, ${ing.id}, 'media')">🟡 Media</button>
                <button class="prioridad-btn ${estado.prioridad === 'baja' ? 'baja' : ''}" 
                        onclick="setPrioridad(${estacion.id}, ${ing.id}, 'baja')">🔵 Baja</button>
            </div>
        `;
        
        container.appendChild(div);
    });
}

// Toggle estado bajo de ingrediente
function toggleBajo(estacionId, ingredienteId) {
    const estacion = estaciones.find(e => e.id === estacionId);
    if (!estacion) return;
    
    if (!estacion.estado[ingredienteId]) {
        estacion.estado[ingredienteId] = { bajo: false, prioridad: null };
    }
    
    estacion.estado[ingredienteId].bajo = !estacion.estado[ingredienteId].bajo;
    
    if (!estacion.estado[ingredienteId].bajo) {
        estacion.estado[ingredienteId].prioridad = null;
    }
    
    guardarDatos();
    renderizarEstaciones();
}

// Establecer prioridad
function setPrioridad(estacionId, ingredienteId, prioridad) {
    const estacion = estaciones.find(e => e.id === estacionId);
    if (!estacion || !estacion.estado[ingredienteId]) return;
    
    if (estacion.estado[ingredienteId].prioridad === prioridad) {
        estacion.estado[ingredienteId].prioridad = null;
    } else {
        estacion.estado[ingredienteId].prioridad = prioridad;
    }
    
    guardarDatos();
    renderizarEstaciones();
}

// Mostrar modal nueva estación
function mostrarModalNuevaEstacion() {
    document.getElementById('nombreNuevaEstacion').value = '';
    document.getElementById('modalNuevaEstacion').classList.add('show');
}

// Crear nueva estación
function crearEstacion() {
    const nombre = document.getElementById('nombreNuevaEstacion').value.trim();
    
    if (!nombre) {
        alert('Por favor ingresa un nombre para la estación');
        return;
    }
    
    const nuevaEstacion = {
        id: Date.now(),
        nombre: nombre,
        ingredientes: [],
        estado: {}
    };
    
    estaciones.push(nuevaEstacion);
    guardarDatos();
    cerrarModal('modalNuevaEstacion');
    renderizarEstaciones();
    mostrarToast('Estación creada ✓');
}

// Mostrar modal editar estación
function mostrarModalEditarEstacion(estacionId) {
    const estacion = estaciones.find(e => e.id === estacionId);
    if (!estacion) return;
    
    estacionActualEditando = estacionId;
    document.getElementById('nombreEditarEstacion').value = estacion.nombre;
    
    renderizarIngredientesParaEditar(estacion);
    document.getElementById('modalEditarEstacion').classList.add('show');
}

// Renderizar ingredientes para editar
function renderizarIngredientesParaEditar(estacion) {
    const container = document.getElementById('ingredientesListEdit');
    container.innerHTML = '';
    
    if (estacion.ingredientes.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #999; padding: 20px;">No hay ingredientes</p>';
        return;
    }
    
    estacion.ingredientes.forEach(ing => {
        const div = document.createElement('div');
        div.className = 'ingrediente-item-edit';
        div.innerHTML = `
            <span>${ing.nombre}</span>
            <button class="btn-delete-ingredient" onclick="eliminarIngrediente(${ing.id})">Eliminar</button>
        `;
        container.appendChild(div);
    });
}

// Agregar ingrediente
function agregarIngrediente() {
    const nombre = document.getElementById('nuevoIngredienteNombre').value.trim();
    
    if (!nombre) {
        alert('Por favor ingresa el nombre del ingrediente');
        return;
    }
    
    const estacion = estaciones.find(e => e.id === estacionActualEditando);
    if (!estacion) return;
    
    const nuevoIngrediente = {
        id: Date.now(),
        nombre: nombre
    };
    
    estacion.ingredientes.push(nuevoIngrediente);
    estacion.estado[nuevoIngrediente.id] = { bajo: false, prioridad: null };
    
    document.getElementById('nuevoIngredienteNombre').value = '';
    renderizarIngredientesParaEditar(estacion);
    guardarDatos();
    mostrarToast('Ingrediente agregado ✓');
}

// Eliminar ingrediente
function eliminarIngrediente(ingredienteId) {
    if (!confirm('¿Eliminar este ingrediente?')) return;
    
    const estacion = estaciones.find(e => e.id === estacionActualEditando);
    if (!estacion) return;
    
    estacion.ingredientes = estacion.ingredientes.filter(i => i.id !== ingredienteId);
    delete estacion.estado[ingredienteId];
    
    renderizarIngredientesParaEditar(estacion);
    guardarDatos();
    mostrarToast('Ingrediente eliminado ✓');
}

// Guardar edición de estación
function guardarEdicionEstacion() {
    const estacion = estaciones.find(e => e.id === estacionActualEditando);
    if (!estacion) return;
    
    const nuevoNombre = document.getElementById('nombreEditarEstacion').value.trim();
    
    if (!nuevoNombre) {
        alert('El nombre de la estación no puede estar vacío');
        return;
    }
    
    estacion.nombre = nuevoNombre;
    guardarDatos();
    cerrarModal('modalEditarEstacion');
    renderizarEstaciones();
    mostrarToast('Estación actualizada ✓');
}

// Eliminar estación
function eliminarEstacion() {
    if (!confirm('¿Estás seguro de eliminar esta estación? Esta acción no se puede deshacer.')) return;
    
    estaciones = estaciones.filter(e => e.id !== estacionActualEditando);
    guardarDatos();
    cerrarModal('modalEditarEstacion');
    renderizarEstaciones();
    mostrarToast('Estación eliminada ✓');
}

// Resetear checklist de estación
function resetearEstacion(estacionId) {
    if (!confirm('¿Limpiar el checklist de esta estación?')) return;
    
    const estacion = estaciones.find(e => e.id === estacionId);
    if (!estacion) return;
    
    estacion.ingredientes.forEach(ing => {
        estacion.estado[ing.id] = { bajo: false, prioridad: null };
    });
    
    guardarDatos();
    renderizarEstaciones();
    mostrarToast('Checklist limpiado ✓');
}

// Compartir estación por WhatsApp
function compartirEstacion(estacionId) {
    const estacion = estaciones.find(e => e.id === estacionId);
    if (!estacion) return;
    
    const ingredientesBajos = estacion.ingredientes.filter(ing => 
        estacion.estado[ing.id] && estacion.estado[ing.id].bajo
    );
    
    if (ingredientesBajos.length === 0) {
        alert('No hay ingredientes marcados como bajos en esta estación');
        return;
    }
    
    let mensaje = `📋 *CHECKLIST - ${estacion.nombre.toUpperCase()}*\n`;
    mensaje += `📅 ${new Date().toLocaleDateString('es-ES')}\n\n`;
    mensaje += `🔴 *INGREDIENTES A REPONER:*\n\n`;
    
    // Agrupar por prioridad
    const alta = ingredientesBajos.filter(ing => estacion.estado[ing.id].prioridad === 'alta');
    const media = ingredientesBajos.filter(ing => estacion.estado[ing.id].prioridad === 'media');
    const baja = ingredientesBajos.filter(ing => estacion.estado[ing.id].prioridad === 'baja');
    const sinPrioridad = ingredientesBajos.filter(ing => !estacion.estado[ing.id].prioridad);
    
    if (alta.length > 0) {
        mensaje += `🔴 *PRIORIDAD ALTA:*\n`;
        alta.forEach(ing => {
            mensaje += `  • ${ing.nombre}\n`;
        });
        mensaje += '\n';
    }
    
    if (media.length > 0) {
        mensaje += `🟡 *PRIORIDAD MEDIA:*\n`;
        media.forEach(ing => {
            mensaje += `  • ${ing.nombre}\n`;
        });
        mensaje += '\n';
    }
    
    if (baja.length > 0) {
        mensaje += `🔵 *PRIORIDAD BAJA:*\n`;
        baja.forEach(ing => {
            mensaje += `  • ${ing.nombre}\n`;
        });
        mensaje += '\n';
    }
    
    if (sinPrioridad.length > 0) {
        mensaje += `⚪ *SIN PRIORIDAD:*\n`;
        sinPrioridad.forEach(ing => {
            mensaje += `  • ${ing.nombre}\n`;
        });
    }
    
    const urlWhatsApp = `https://wa.me/?text=${encodeURIComponent(mensaje)}`;
    window.open(urlWhatsApp, '_blank');
}

// Compartir todas las estaciones
function compartirTodo() {
    let mensaje = `📋 *REPORTE COMPLETO DE ESTACIONES*\n`;
    mensaje += `📅 ${new Date().toLocaleDateString('es-ES')}\n\n`;
    
    let hayDatos = false;
    
    estaciones.forEach(estacion => {
        const ingredientesBajos = estacion.ingredientes.filter(ing => 
            estacion.estado[ing.id] && estacion.estado[ing.id].bajo
        );
        
        if (ingredientesBajos.length > 0) {
            hayDatos = true;
            mensaje += `━━━━━━━━━━━━━━━━\n`;
            mensaje += `🏪 *${estacion.nombre.toUpperCase()}*\n`;
            mensaje += `━━━━━━━━━━━━━━━━\n\n`;
            
            // Agrupar por prioridad
            const alta = ingredientesBajos.filter(ing => estacion.estado[ing.id].prioridad === 'alta');
            const media = ingredientesBajos.filter(ing => estacion.estado[ing.id].prioridad === 'media');
            const baja = ingredientesBajos.filter(ing => estacion.estado[ing.id].prioridad === 'baja');
            const sinPrioridad = ingredientesBajos.filter(ing => !estacion.estado[ing.id].prioridad);
            
            if (alta.length > 0) {
                mensaje += `🔴 Alta: ${alta.map(i => i.nombre).join(', ')}\n`;
            }
            if (media.length > 0) {
                mensaje += `🟡 Media: ${media.map(i => i.nombre).join(', ')}\n`;
            }
            if (baja.length > 0) {
                mensaje += `🔵 Baja: ${baja.map(i => i.nombre).join(', ')}\n`;
            }
            if (sinPrioridad.length > 0) {
                mensaje += `⚪ Sin prioridad: ${sinPrioridad.map(i => i.nombre).join(', ')}\n`;
            }
            mensaje += '\n';
        }
    });
    
    if (!hayDatos) {
        alert('No hay ingredientes marcados en ninguna estación');
        return;
    }
    
    const urlWhatsApp = `https://wa.me/?text=${encodeURIComponent(mensaje)}`;
    window.open(urlWhatsApp, '_blank');
}

// Mostrar resumen
function mostrarResumen() {
    let mensaje = '📊 RESUMEN DE ESTACIONES\n\n';
    
    estaciones.forEach(estacion => {
        const ingredientesBajos = Object.values(estacion.estado).filter(e => e.bajo).length;
        mensaje += `🏪 ${estacion.nombre}: ${ingredientesBajos} ingredientes bajos\n`;
    });
    
    alert(mensaje);
}

// Cambiar vista (placeholder para futuras funcionalidades)
function cambiarVista(vista) {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => item.classList.remove('active'));
    event.target.closest('.nav-item').classList.add('active');
}

// Cerrar modal
function cerrarModal(modalId) {
    document.getElementById(modalId).classList.remove('show');
}

// Mostrar toast
function mostrarToast(mensaje) {
    const toast = document.getElementById('toast');
    toast.textContent = mensaje;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 2000);
}

// Cerrar modales al hacer clic fuera
window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.classList.remove('show');
    }
}

// Iniciar la aplicación cuando cargue la página
document.addEventListener('DOMContentLoaded', iniciarApp);
