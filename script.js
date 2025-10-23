let map;
let userMarker;
let directionsService;
let directionsRenderer;

// Array GLOBAL de baños para usar en todas las funciones
const banos = [
    { nombre: "Baño gratuito - Soriana Hiper", lat: 18.916969043796232, lng: -99.23769353359627 },
    { nombre: "Baño gratuito - Soriana palmas", lat: 18.905622706616988, lng: -99.23267778240695 },
    { nombre: "Baño gratuito - Bodega Aurrera", lat: 18.926341719596735, lng: -99.23782140089845},
    { nombre: "Baño gratuito - Soriana Gobernadores", lat: 18.947287520721392, lng: -99.23352986676625},
    { nombre: "Baño gratuito - Walmart D10", lat: 18.958023254952483, lng: -99.23750102468942},
    { nombre: "Baño gratuito - Soriana Selva", lat: 18.934399669229514, lng: -99.2322653529487},
    { nombre: "Baño gratuito - Fresko", lat: 18.93383136311623, lng: -99.22960460169702},
    { nombre: "Baño gratuito - Walmart selva", lat: 18.933049783968386, lng: -99.22742539247724},
    { nombre: "Baño gratuito - Sumesa", lat: 18.942091961414675, lng: -99.21666053885212},
    { nombre: "Baño gratuito - Chedraui 1", lat: 18.921592015602062, lng: -99.2188075241168},
    { nombre: "Baño gratuito - Bodega Aurrera Luna", lat: 18.92242992417846, lng: -99.21058710801465},
    { nombre: "Baño gratuito - Chedraui Flores", lat: 18.920971912800738, lng: -99.19770310587981},
    { nombre: "Baño gratuito - La comer galerias", lat: 18.934450263030033, lng: -99.19533429611539},
    { nombre: "Baño gratuito - Forum", lat: 18.92573484478215, lng: -99.19809354304923},
    { nombre: "Baño gratuito - Galerias", lat: 18.936205860189165, lng: -99.19297119221544},
    { nombre: "Baño gratuito - Averanda", lat: 18.934027162662968, lng: -99.19754349198197},
    { nombre: "Baño gratuito - Plaza Cuernavaca", lat: 18.935620541300562, lng: -99.22917142973652},
    { nombre: "Baño gratuito - Bugambilias", lat: 18.933669463380838, lng: -99.2283119748932},
    { nombre: "Baño gratuito - Plaza cascada", lat: 18.924032336020115, lng: -99.2197554710761},
    { nombre: "Baño gratuito - Cancha Tlaltenango", lat: 18.946709617211553, lng: -99.243810721875},
    { nombre: "Baño gratuito - CELE Centro", lat: 18.92221975934322, lng: -99.23651301342815},
];

function initMap() {
    // Centro en Cuernavaca
    const cuernavaca = { lat: 18.9261, lng: -99.2308 };

    map = new google.maps.Map(document.getElementById("map"), {
        zoom: 13,
        center: cuernavaca,
    });

    // Inicializar servicios de direcciones
    directionsService = new google.maps.DirectionsService();
    directionsRenderer = new google.maps.DirectionsRenderer();
    directionsRenderer.setMap(map);

    // Crear botón de ubicación personalizado
    createLocationButton();

    // Crear marcadores usando el array GLOBAL
    crearMarcadores();
}

function crearMarcadores() {
    banos.forEach((bano) => {
        const marker = new google.maps.Marker({
            position: { lat: bano.lat, lng: bano.lng },
            map: map,
            title: bano.nombre,
        });

        // Agregar evento de clic para calcular ruta
        marker.addListener('click', function() {
            if (userMarker) {
                calculateRoute(userMarker.getPosition(), marker.getPosition(), bano.nombre);
            } else {
                alert('Primero activa tu ubicación actual');
            }
        });
    });
}

function createLocationButton() {
    const locationButton = document.createElement('button');
    locationButton.innerHTML = '📍 Mi Ubicación';
    locationButton.classList.add('custom-map-control-button');
    
    locationButton.addEventListener('click', () => {
        // Intentar obtener ubicación del usuario
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const userLocation = {
                        lat: position.coords.latitude,
                        lng: position.coords.longitude
                    };

                    // Centrar mapa en la ubicación del usuario
                    map.setCenter(userLocation);
                    map.setZoom(15);

                    // Remover marcador anterior si existe
                    if (userMarker) {
                        userMarker.setMap(null);
                    }

                    // Crear nuevo marcador de ubicación
                    userMarker = new google.maps.Marker({
                        position: userLocation,
                        map: map,
                        title: 'Tu ubicación actual',
                        icon: {
                            url: 'https://maps.google.com/mapfiles/ms/icons/blue-dot.png'
                        }
                    });

                    // Encontrar el baño más cercano
                    findNearestBathroom(userLocation);
                },
                () => {
                    alert('Error: No se pudo obtener tu ubicación');
                }
            );
        } else {
            alert('Tu navegador no soporta geolocalización');
        }
    });

    // Agregar botón al mapa
    map.controls[google.maps.ControlPosition.TOP_RIGHT].push(locationButton);
}

function findNearestBathroom(userLocation) {
    let nearestBathroom = null;
    let shortestDistance = Infinity;

    // Usar el array GLOBAL de baños
    banos.forEach((bano) => {
        const distance = calculateDistance(
            userLocation.lat, 
            userLocation.lng, 
            bano.lat, 
            bano.lng
        );

        if (distance < shortestDistance) {
            shortestDistance = distance;
            nearestBathroom = bano;
        }
    });

    if (nearestBathroom) {
        // Mostrar información del baño más cercano
        const infoWindow = new google.maps.InfoWindow({
            content: `
                <div style="padding: 10px;">
                    <h3>🚽 Baño más cercano</h3>
                    <p><strong>${nearestBathroom.nombre}</strong></p>
                    <p>Distancia: ${shortestDistance.toFixed(2)} km</p>
                    <button onclick="calculateRouteToNearest()" style="
                        background: #00ADB5; 
                        color: white; 
                        border: none; 
                        padding: 8px 12px; 
                        border-radius: 5px; 
                        cursor: pointer;
                        margin-top: 5px;
                    ">
                        🗺️ Cómo llegar
                    </button>
                </div>
            `
        });

        // Crear marcador especial para el baño más cercano
        const nearestMarker = new google.maps.Marker({
            position: { lat: nearestBathroom.lat, lng: nearestBathroom.lng },
            map: map,
            title: 'Baño más cercano',
            icon: {
                url: 'https://maps.google.com/mapfiles/ms/icons/green-dot.png'
            }
        });

        infoWindow.open(map, nearestMarker);

        // Guardar referencia para calcular ruta
        window.nearestBathroomLocation = { 
            lat: nearestBathroom.lat, 
            lng: nearestBathroom.lng,
            nombre: nearestBathroom.nombre
        };
    }
}

function calculateRouteToNearest() {
    if (userMarker && window.nearestBathroomLocation) {
        calculateRoute(
            userMarker.getPosition(), 
            window.nearestBathroomLocation, 
            window.nearestBathroomLocation.nombre
        );
    }
}

function calculateRoute(origin, destination, destinationName) {
    const request = {
        origin: origin,
        destination: destination,
        travelMode: 'WALKING'
    };

    directionsService.route(request, function(result, status) {
        if (status == 'OK') {
            directionsRenderer.setDirections(result);
            
            // Mostrar información de la ruta
            const route = result.routes[0].legs[0];
            const infoWindow = new google.maps.InfoWindow({
                content: `
                    <div style="padding: 10px;">
                        <h3>🗺️ Ruta al baño</h3>
                        <p><strong>Destino:</strong> ${destinationName}</p>
                        <p><strong>Distancia:</strong> ${route.distance.text}</p>
                        <p><strong>Tiempo estimado:</strong> ${route.duration.text}</p>
                        <button onclick="clearRoute()" style="
                            background: #ff6b6b; 
                            color: white; 
                            border: none; 
                            padding: 8px 12px; 
                            border-radius: 5px; 
                            cursor: pointer;
                            margin-top: 5px;
                        ">
                            ❌ Limpiar ruta
                        </button>
                    </div>
                `
            });
            
            infoWindow.open(map);
        } else {
            alert('Error calculando la ruta: ' + status);
        }
    });
}

function clearRoute() {
    directionsRenderer.setDirections({routes: []});
}

function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Radio de la Tierra en km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
        Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
}

function abrirFormulario() {
    window.open("https://docs.google.com/forms/d/e/1FAIpQLScSo0swrro6fbhIrPY8JnoqK8JAK3sZ3QgbZzbFuA-CAghyfQ/viewform?usp=dialog", "_blank");
}

// Modo oscuro
document.addEventListener('DOMContentLoaded', function() {
    const darkModeToggle = document.getElementById('btn-dark-mode');
    const body = document.body;
    
    const savedMode = localStorage.getItem('darkMode');
    if (savedMode === 'true') {
        body.classList.add('dark-mode');
        darkModeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    }
    
    darkModeToggle.addEventListener('click', function() {
        const isDarkMode = body.classList.toggle('dark-mode');
        if (isDarkMode) {
            darkModeToggle.innerHTML = '<i class="fas fa-sun"></i>';
            localStorage.setItem('darkMode', 'true');
        } else {
            darkModeToggle.innerHTML = '<i class="fas fa-moon"></i>';
            localStorage.setItem('darkMode', 'false');
        }
    });
});