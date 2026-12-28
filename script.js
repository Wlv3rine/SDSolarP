
// =====================================
// 1. CREAR EL MAPA
// =====================================

// Coordenadas centrales del Distrito Nacional
const mapa = L.map('map').setView(
    [18.4861, -69.9312], 13
);

// Agregar el mapa de OpenStreetMap
L.tileLayer(
    'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    {
        attribution: '&copy; OpenStreetMap'
    }
).addTo(mapa);


// =====================================
// 2. PUNTOS DEL MAPA
// =====================================

// Estos puntos son demostrativos.
// Sustituir por coordenadas verificadas.

const puntos = [
    {
        nombre: 'Punto de reciclaje demostrativo',
        tipo: 'reciclaje',
        lat: 18.4820,
        lng: -69.9290
    },
    {
        nombre: 'Centro de acopio por verificar',
        tipo: 'reciclaje',
        lat: 18.4900,
        lng: -69.9400
    },
    {
        nombre: 'Parque Mirador Sur',
        tipo: 'parque',
        lat: 18.4450,
        lng: -69.9700
    },
    {
        nombre: 'Parque Independencia',
        tipo: 'parque',
        lat: 18.4700,
        lng: -69.8930
    },
    {
        nombre: 'Referencia de transporte Metro',
        tipo: 'transporte',
        lat: 18.4865,
        lng: -69.9315
    }
];

// Grupo donde colocaremos los marcadores
const marcadores = L.layerGroup().addTo(mapa);


// Función para mostrar puntos
function mostrarPuntos(categoria = 'todos') {

    // Limpiar marcadores anteriores
    marcadores.clearLayers();

    // Recorrer todos los puntos
    puntos.forEach(punto => {

        // Comprobar si pertenece a la categoría
        if (categoria === 'todos' || punto.tipo === categoria) {

            const marcador = L.marker([
                punto.lat,
                punto.lng
            ]);

            marcador.bindPopup(`
                <strong>${punto.nombre}</strong>
                <br>
                Categoría: ${punto.tipo}
            `);

            marcador.addTo(marcadores);
        }

    });
}

// Mostrar todos los puntos al iniciar
mostrarPuntos();


// =====================================
// 3. FILTROS DEL MAPA
// =====================================

const botones = document.querySelectorAll('.filter');

botones.forEach(boton => {

    boton.addEventListener('click', () => {

        // Quitar selección anterior
        botones.forEach(b => b.classList.remove('active'));

        // Activar el botón seleccionado
        boton.classList.add('active');

        // Obtener la categoría
        const categoria = boton.dataset.type;

        // Actualizar el mapa
        mostrarPuntos(categoria);

    });

});


// =====================================
// 4. CONEXION CON API GUBERNAMENTAL
// =====================================

// API de datos abiertos del Ministerio
// de Administración Pública (MAP).

const API_URL =
'https://map.gob.do/api/datos_abiertos/data=servicios_publicos&format=json';


// Seleccionar elementos HTML
const botonAPI = document.getElementById('consultarAPI');

const estadoAPI = document.getElementById('apiEstado');

const resultadosAPI = document.getElementById('apiResultados');


// Función para obtener el nombre de un servicio
function obtenerNombre(item) {

    return item.nombre ||
           item.servicio ||
           item.name ||
           item.descripcion ||
           'Servicio público';
}


// Función para consultar los datos
async function consultarGobierno() {

    // Mostrar mensaje de carga
    estadoAPI.textContent = 'Consultando información gubernamental...';

    resultadosAPI.innerHTML = '';

    botonAPI.disabled = true;

    try {

        // Realizar solicitud a la API
        const respuesta = await fetch(API_URL);

        // Comprobar si la respuesta es correcta
        if (!respuesta.ok) {
            throw new Error('No fue posible consultar la API.');
        }

        // Convertir respuesta a JSON
        const datos = await respuesta.json();

        // Intentar encontrar la lista de servicios
        const servicios = Array.isArray(datos)
            ? datos
            : datos.data ||
              datos.resultados ||
              datos.servicios ||
              datos.results ||
              [];

        if (!Array.isArray(servicios) || servicios.length === 0) {
            resultadosAPI.textContent =
                'La API respondió, pero no se encontró una lista de servicios reconocible.';
            estadoAPI.textContent = 'Consulta completada.';
            return;
        }

        // Mostrar resultados
        servicios.forEach(servicio => {

            const tarjeta = document.createElement('article');

            tarjeta.className = 'api-item';

            const titulo = document.createElement('h4');
            titulo.textContent = obtenerNombre(servicio);

            const descripcion = document.createElement('p');

            descripcion.textContent =
                servicio.institucion ||
                servicio.descripcion ||
                servicio.nombre_institucion ||
                'Información publicada por el Gobierno dominicano.';

            tarjeta.appendChild(titulo);
            tarjeta.appendChild(descripcion);

            resultadosAPI.appendChild(tarjeta);

        });

        estadoAPI.textContent =
            `Se encontraron ${servicios.length} registros.`;

    } catch (error) {

        console.error('Error de API:', error);

        estadoAPI.textContent =
            'No se pudo conectar con la API. Puede existir un problema de conexión, CORS o disponibilidad del servicio.';

        resultadosAPI.innerHTML = `
            <p>
                Puedes consultar los datos directamente en el
                <a href="https://map.gob.do/api/datos_abiertos"
                   target="_blank">
                   portal del MAP
                </a>.
            </p>
        `;

    } finally {

        // Habilitar nuevamente el botón
        botonAPI.disabled = false;

    }

}


// Activar consulta al presionar el botón
botonAPI.addEventListener('click', consultarGobierno);
