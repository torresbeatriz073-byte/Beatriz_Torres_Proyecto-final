import { cafes } from './products.js';
import { obtenerClimaQuito, obtenerFraseDelDia } from './apis.js';

// ---- Estado Global del Carrito ----
let carrito = [];

// ---- Elementos del DOM ----
const productosGrid = document.getElementById('productos-grid');
const buscarCafeInput = document.getElementById('buscar-cafe');
const filtrarOrigenSelect = document.getElementById('filtrar-origen');
const carritoItemsUl = document.getElementById('carrito-items');
const resumenSubtotal = document.getElementById('resumen-subtotal');
const resumenEnvio = document.getElementById('resumen-envio');
const resumenTotal = document.getElementById('resumen-total');
const zonaEntregaSelect = document.getElementById('zona-entrega');

// Tarifas de envío por zona de Quito
const tarifasEnvio = {
    Norte: 2.50,
    Centro: 1.80,
    Sur: 3.00,
    Valles: 3.50
};

// ---- Funciones de Inicialización de APIs ----
async function cargarWidgets() {
    // Carga de Clima
    const climaLoading = document.getElementById('clima-loading');
    const climaDatos = document.getElementById('clima-datos');
    try {
        const clima = await obtenerClimaQuito();
        climaLoading.classList.add('hidden');
        climaDatos.textContent = `${clima.temperature}°C - Viento: ${clima.windspeed} km/h`;
        climaDatos.classList.remove('hidden');
    } catch (err) {
        climaLoading.classList.add('hidden');
        climaDatos.textContent = "Clima no disponible";
        climaDatos.classList.remove('hidden');
    }

    // Carga de Frase
    const fraseLoading = document.getElementById('frase-loading');
    const fraseTexto = document.getElementById('frase-texto');
    const fraseAutor = document.getElementById('frase-autor');
    try {
        const frase = await obtenerFraseDelDia();
        fraseLoading.classList.add('hidden');
        fraseTexto.textContent = `"${frase.texto}"`;
        fraseAutor.textContent = `— ${frase.autor}`;
        fraseTexto.classList.remove('hidden');
        fraseAutor.classList.remove('hidden');
    } catch (err) {
        fraseLoading.classList.add('hidden');
        fraseTexto.textContent = "El café es un lenguaje universal.";
        fraseTexto.classList.remove('hidden');
    }
}

// ---- Renderizar Catálogo de Cafés ----
function renderizarProductos(productosFiltrados) {
    productosGrid.innerHTML = '';
    
    if (productosFiltrados.length === 0) {
        productosGrid.innerHTML = '<p class="sin-resultados">No se encontraron cafés que coincidan con la búsqueda.</p>';
        return;
    }

    productosFiltrados.forEach(({ id, nombre, origen, notas, precio }) => {
        const card = document.createElement('article');
        card.className = 'producto-card';
        card.setAttribute('aria-label', `Producto: ${nombre}`);
        
        card.innerHTML = `
            <span class="origen-badge">${origen}</span>
            <h3 class="producto-nombre">${nombre}</h3>
            <p class="producto-notas"><em>Notas: ${notas}</em></p>
            <p class="producto-precio">$${precio.toFixed(2)}</p>
            <button class="btn-agregar" data-id="${id}">Agregar al pedido</button>
        `;
        productosGrid.appendChild(card);
    });

    // Añadir eventos a los botones de agregar
    document.querySelectorAll('.btn-agregar').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(e.target.dataset.id);
            agregarAlCarrito(id);
        });
    });
}

// ---- Gestión del Carrito ----
function agregarAlCarrito(id) {
    const itemEncontrado = cafes.find(c => c.id === id);
    if (!itemEncontrado) return;

    // Verificar si ya está en el carrito
    const itemCarrito = carrito.find(item => item.id === id);
    if (itemCarrito) {
        itemCarrito.cantidad += 1;
    } else {
        carrito.push({ ...itemEncontrado, cantidad: 1 });
    }
    actualizarCarritoDOM();
}

function eliminarDelCarrito(id) {
    carrito = carrito.filter(item => item.id !== id);
    actualizarCarritoDOM();
}

function actualizarCarritoDOM() {
    carritoItemsUl.innerHTML = '';
    
    if (carrito.length === 0) {
        carritoItemsUl.innerHTML = '<li class="carrito-vacio">El carrito está vacío. Agrega algún café del catálogo.</li>';
        calcularTotales(0);
        return;
    }

    let subtotalAcumulado = 0;

    carrito.forEach(({ id, nombre, precio, cantidad }) => {
        const itemCost = precio * cantidad;
        subtotalAcumulado += itemCost;

        const li = document.createElement('li');
        li.className = 'carrito-item';
        li.innerHTML = `
            <div>
                <strong>${nombre}</strong> (x${cantidad}) 
                <span style="color: #8d5b4c;">$${itemCost.toFixed(2)}</span>
            </div>
            <button class="btn-eliminar" data-id="${id}">❌</button>
        `;
        carritoItemsUl.appendChild(li);
    });

    // Delegación de eventos para eliminar
    carritoItemsUl.querySelectorAll('.btn-eliminar').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(e.target.dataset.id);
            eliminarDelCarrito(id);
        });
    });

    calcularTotales(subtotalAcumulado);
}

function calcularTotales(subtotal) {
    const zonaSeleccionada = zonaEntregaSelect.value;
    const costoEnvio = tarifasEnvio[zonaSeleccionada] || 0;
    const total = subtotal > 0 ? (subtotal + costoEnvio) : 0;

    resumenSubtotal.textContent = `$${subtotal.toFixed(2)}`;
    resumenEnvio.textContent = `$${costoEnvio.toFixed(2)}`;
    resumenTotal.textContent = `$${total.toFixed(2)}`;
}

// ---- Eventos Filtros y Búsquedas ----
buscarCafeInput.addEventListener('input', filtrarCatalogo);
filtrarOrigenSelect.addEventListener('change', filtrarCatalogo);
zonaEntregaSelect.addEventListener('change', () => {
    // Recalcular con el subtotal actual
    const subtotalActual = carrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
    calcularTotales(subtotalActual);
});

function filtrarCatalogo() {
    const busqueda = buscarCafeInput.value.toLowerCase().trim();
    const origen = filtrarOrigenSelect.value;

    const filtrados = cafes.filter(cafe => {
        const coincideNombre = cafe.nombre.toLowerCase().includes(busqueda);
        const coincideOrigen = (origen === 'todos') || (cafe.origen === origen);
        return coincideNombre && coincideOrigen;
    });

    renderizarProductos(filtrados);
}

// ---- Validación de Formulario en Tiempo Real ----
const form = document.getElementById('formulario-contacto');
const fields = {
    nombre: { el: document.getElementById('nombre'), err: document.getElementById('error-nombre') },
    email: { el: document.getElementById('email'), err: document.getElementById('error-email') },
    telefono: { el: document.getElementById('telefono'), err: document.getElementById('error-telefono') },
    mensaje: { el: document.getElementById('mensaje'), err: document.getElementById('error-mensaje') }
};

form.addEventListener('submit', (e) => {
    e.preventDefault();
    let esValido = true;

    // Validación de cada campo
    if (fields.nombre.el.value.trim() === '') {
        fields.nombre.err.textContent = "El nombre es obligatorio.";
        esValido = false;
    } else {
        fields.nombre.err.textContent = "";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(fields.email.el.value.trim())) {
        fields.email.err.textContent = "Por favor, introduce un correo electrónico válido.";
        esValido = false;
    } else {
        fields.email.err.textContent = "";
    }

    if (fields.telefono.el.value.trim().length < 7) {
        fields.telefono.err.textContent = "El teléfono debe tener un formato válido.";
        esValido = false;
    } else {
        fields.telefono.err.textContent = "";
    }

    if (fields.mensaje.el.value.trim() === '') {
        fields.mensaje.err.textContent = "El mensaje no puede estar vacío.";
        esValido = false;
    } else {
        fields.mensaje.err.textContent = "";
    }

    if (esValido) {
        document.getElementById('form-success').classList.remove('hidden');
        form.reset();
        setTimeout(() => {
            document.getElementById('form-success').classList.add('hidden');
        }, 5000);
    }
});

// Inicializar la App al cargar el script
renderizarProductos(cafes);
cargarWidgets();