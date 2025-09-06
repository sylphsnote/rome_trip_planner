// Initialize the interactive map
var map = L.map('map-container', {
    dragging: true,
    zoomControl: true,
    scrollWheelZoom: true,
    doubleClickZoom: true
}).setView([41.9028, 12.4964], 13);

// Add the Mapbox tile layer
L.tileLayer('https://api.mapbox.com/styles/v1/{id}/tiles/{z}/{x}/{y}?access_token={accessToken}', {
    attribution: 'Map data &copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors, <a href="https://creativecommons.org/licenses/by-sa/2.0/">CC-BY-SA</a>, Imagery © <a href="https://www.mapbox.com/">Mapbox</a>',
    maxZoom: 18,
    id: 'mapbox/streets-v11',
    accessToken: MAPBOX_ACCESS_TOKEN
}).addTo(map);

// --- Custom Marker Icons ---
const defaultIcon = new L.Icon({
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

const selectedIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

// --- Get references to our HTML elements ---
const itineraryList = document.getElementById('itinerary-list');
const individualTotalEl = document.getElementById('individual-total');
const passTotalEl = document.getElementById('pass-total');
const omniaTotalEl = document.getElementById('omnia-total');
const recommendationEl = document.getElementById('recommendation');
const tripDaysEl = document.getElementById('trip-days');
const transportTripsEl = document.getElementById('transport-trips');
const resetBtn = document.getElementById('reset-btn');

// --- Add event listeners ---
tripDaysEl.addEventListener('change', updatePlanner);
transportTripsEl.addEventListener('change', updatePlanner);
resetBtn.addEventListener('click', resetApp);
document.querySelectorAll('input[name="travel-mode"]').forEach(elem => {
    elem.addEventListener('change', updatePlanner);
});

// --- Data and State ---
const attractions = [
    { 
        name: 'Colosseum', 
        lat: 41.8902, lng: 12.4922, 
        price: 18, discountPrice: 7.50, 
        description: 'Iconic ancient Roman amphitheater.',
        imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/de/Colosseo_2020.jpg/330px-Colosseo_2020.jpg' 
    },
    { 
        name: 'Borghese Gallery and Museum', 
        lat: 41.9141, lng: 12.4922, 
        price: 15, discountPrice: 8.50, 
        description: 'Art gallery with masterpieces by Bernini and Caravaggio.',
        imageUrl: 'https://www.museumsrome.com/images/2018/Galeria-Borghese-en-Roma.jpg'
    },
    { 
        name: 'Roman Forum & Palatine Hill', 
        lat: 41.8925, lng: 12.4853, 
        price: 18, discountPrice: 7.50, 
        description: 'The heart of ancient Rome, with ruins of temples and government buildings.',
        imageUrl: 'https://amymorgan.co/wp-content/uploads/2019/07/Roman-Forum-and-Palatine-Hill-14.jpg'
    },
    
    { 
        name: 'Pantheon', 
        lat: 41.8986, lng: 12.4769, 
        price: 5, discountPrice: 2, 
        description: 'Former Roman temple, now a church, with a stunning concrete dome.',
        imageUrl: 'https://www.italiandualcitizenship.net/wp-content/uploads/2019/03/History-of-the-Pantheon-Italy.jpg'
    },
    { 
        name: 'Castel Sant\'Angelo', 
        lat: 41.9031, lng: 12.4663, 
        price: 14, discountPrice: 7.00, 
        description: 'A towering cylindrical fortress and museum.',
        imageUrl: 'https://cdn.shortpixel.ai/spai/q_lossy+w_726+h_408+to_auto+ret_img/www.rome.info/wp-content/uploads/f-castel-sant-angelo-bridge.jpg'
    },
    { 
        name: 'Capitoline Museums', 
        lat: 41.8930, lng: 12.4825, 
        price: 16, discountPrice: 8.00, 
        description: 'The world\'s first public museum, housing classical art.',
        imageUrl: 'https://www.barcelo.com/guia-turismo/wp-content/uploads/2020/03/Plaza-campidoglio.jpg'
    },
    { 
        name: 'Baths of Caracalla', 
        lat: 41.8790, lng: 12.4941, 
        price: 8, discountPrice: 4.00, 
        description: 'Vast ruins of ancient Roman public baths.',
        imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/Baths_of_Caracalla%2C_facing_Caldarium.jpg/330px-Baths_of_Caracalla%2C_facing_Caldarium.jpg'
    },
    { 
        name: 'Trajan\'s Market', 
        lat: 41.8953, lng: 12.4856, 
        price: 12, discountPrice: 6.00, 
        description: 'Ruins of a large commercial complex, considered the world\'s first shopping mall.',
        imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/98/Mercati_di_Traiano_-_Roma.jpg/960px-Mercati_di_Traiano_-_Roma.jpg'
    },
    { 
        name: 'Vatican Museums & Sistine Chapel', 
        lat: 41.9065, lng: 12.4536, 
        price: 20, discountPrice: 20, 
        description: 'Home to immense art collections and Michelangelo\'s iconic ceiling.',
        imageUrl: 'https://substackcdn.com/image/fetch/$s_!Ar4y!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2Fbd8d5c94-fb4a-4bd7-8128-8a07b423a373_3024x2270.jpeg'
    },
    { 
        name: 'Vatican City (St. Peter\'s Basilica)', 
        lat: 41.9022, lng: 12.4539, 
        price: 0, discountPrice: 0, 
        description: 'The largest church in the world, an essential site of pilgrimage.',
        imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f5/Basilica_di_San_Pietro_in_Vaticano_September_2015-1a.jpg/960px-Basilica_di_San_Pietro_in_Vaticano_September_2015-1a.jpg'
    }
];
let selectedAttractions = [];
const ROMA_PASS_PRICE = 52;
const OMNIA_CARD_PRICE = 149;
let markerReferences = {};
let routeLayer = null;

// --- Main App Functions ---
function resetApp() {
    selectedAttractions = [];
    tripDaysEl.value = 3;
    transportTripsEl.value = 4;
    document.querySelector('input[name="travel-mode"][value="walking"]').checked = true;
    updatePlanner();
}

async function fetchRouteSummary() {
    const distanceEl = document.getElementById('total-distance');
    const timeEl = document.getElementById('total-time');
    const routeBreakdownEl = document.getElementById('route-breakdown');

    if (routeLayer) map.removeLayer(routeLayer);
    routeBreakdownEl.innerHTML = '';

    if (selectedAttractions.length < 2) {
        distanceEl.textContent = '0';
        timeEl.textContent = '0';
        return;
    }

    const travelMode = document.querySelector('input[name="travel-mode"]:checked').value;
    const coordinates = selectedAttractions.map(a => `${a.lng},${a.lat}`).join(';');
    const url = `https://api.mapbox.com/directions/v5/mapbox/${travelMode}/${coordinates}?overview=full&geometries=geojson&steps=true&access_token=${MAPBOX_ACCESS_TOKEN}`;

    try {
        const response = await fetch(url);
        const data = await response.json();
        const route = data.routes[0];
        
        distanceEl.textContent = (route.distance / 1000).toFixed(1);
        timeEl.textContent = Math.round(route.duration / 60);

        const legs = route.legs;
        legs.forEach((leg, index) => {
            const legDistance = (leg.distance / 1000).toFixed(1);
            const legDuration = Math.round(leg.duration / 60);
            const fromAttraction = selectedAttractions[index].name;
            const toAttraction = selectedAttractions[index + 1].name;
            const listItem = document.createElement('li');
            listItem.textContent = `${fromAttraction} → ${toAttraction}: ${legDistance} km (${legDuration} min)`;
            routeBreakdownEl.appendChild(listItem);
        });

        const routeCoordinates = route.geometry.coordinates;
        const latLngs = routeCoordinates.map(coord => [coord[1], coord[0]]);
        routeLayer = L.polyline(latLngs, { color: 'blue', weight: 5, opacity: 0.7 }).addTo(map);
        map.fitBounds(routeLayer.getBounds());
    } catch (error) {
        console.error('Error fetching route:', error);
        distanceEl.textContent = 'Error';
        timeEl.textContent = 'Error';
    }
}

async function updatePlanner() {
    itineraryList.innerHTML = '';
    let individualTotal = 0;
    const transportRecommendationEl = document.getElementById('transport-recommendation');

    // Update markers on the map
    Object.keys(markerReferences).forEach(attractionName => {
        const marker = markerReferences[attractionName];
        const isSelected = selectedAttractions.some(a => a.name === attractionName);
        marker.setIcon(isSelected ? selectedIcon : defaultIcon);
    });

    // --- Transport Cost Calculation (No Change) ---
    const tripDays = parseInt(tripDaysEl.value) || 0;
    const dailyTrips = parseInt(transportTripsEl.value) || 0;
    const singleTicketPrice = 1.50;
    const dailyPassPrice = 7.00;
    const pass48hPrice = 12.50;
    const pass72hPrice = 18.00;
    let transportTotal = 0;
    let transportChoice = "No transport needed";
    if (tripDays > 0 && dailyTrips > 0) {
        let costWithSingleTickets = (dailyTrips * singleTicketPrice) * tripDays;
        if ((dailyTrips * singleTicketPrice) > dailyPassPrice) {
            costWithSingleTickets = dailyPassPrice * tripDays;
        }
        let costWithMultiDayPass = Infinity;
        let multiDayPassName = "";
        if (tripDays <= 1) {
            costWithMultiDayPass = dailyPassPrice;
            multiDayPassName = "24h Pass";
        } else if (tripDays <= 2) {
            costWithMultiDayPass = pass48hPrice;
            multiDayPassName = "48h Pass";
        } else if (tripDays <= 3) {
            costWithMultiDayPass = pass72hPrice;
            multiDayPassName = "72h Pass";
        } else {
            costWithMultiDayPass = pass72hPrice + dailyPassPrice * (tripDays - 3);
            multiDayPassName = `72h Pass + ${tripDays - 3}x 24h Pass`;
        }
        if (costWithSingleTickets < costWithMultiDayPass) {
            transportTotal = costWithSingleTickets;
            transportChoice = `Daily Tickets/Passes (€${transportTotal.toFixed(2)})`;
        } else {
            transportTotal = costWithMultiDayPass;
            transportChoice = `${multiDayPassName} (€${transportTotal.toFixed(2)})`;
        }
    }
    transportRecommendationEl.textContent = transportChoice;

    // --- Calculate Pass and Individual Totals ---
    const sortedSelection = [...selectedAttractions].sort((a, b) => b.price - a.price);
    
    // Roma Pass total: Base price + discounted price for 3rd and later attractions
    let passTotal = ROMA_PASS_PRICE;
    for (let i = 2; i < sortedSelection.length; i++) {
        passTotal += sortedSelection[i].discountPrice;
    }

    // OMNIA Card total: Base price + discounted price for attractions not covered by the base.
    let omniaTotal = OMNIA_CARD_PRICE;

    // The base OMNIA card already covers Vatican Museums and the two most expensive attractions.
    const attractionsToPayForWithOmnia = selectedAttractions.filter(attraction => {
        // Exclude the Vatican Museums and the two most expensive attractions from the list of selected ones
        const isVatican = attraction.name === 'Vatican Museums & Sistine Chapel';
        const isTopTwo = sortedSelection.slice(0, 2).some(topAtt => topAtt.name === attraction.name);
        return !isVatican && !isTopTwo;
    });

    attractionsToPayForWithOmnia.forEach(attraction => {
        omniaTotal += attraction.discountPrice;
    });

    // Individual tickets total
    individualTotal = selectedAttractions.reduce((sum, attraction) => sum + attraction.price, 0);

    // --- Add transport costs to relevant totals ---
    individualTotal += transportTotal;
    
    // Both passes already include public transport.

    // --- Update UI with Final Costs ---
    itineraryList.innerHTML = '';
    selectedAttractions.forEach(attraction => {
        const listItem = document.createElement('li');
        const removeBtn = document.createElement('button');
        removeBtn.textContent = '✖';
        removeBtn.style.marginLeft = '10px';
        removeBtn.style.cursor = 'pointer';
        removeBtn.onclick = () => removeAttraction(attraction);
        const textNode = document.createTextNode(`${attraction.name} (€${attraction.price})`);
        listItem.appendChild(textNode);
        listItem.appendChild(removeBtn);
        itineraryList.appendChild(listItem);
    });

    individualTotalEl.textContent = individualTotal.toFixed(2);
    passTotalEl.textContent = passTotal.toFixed(2);
    omniaTotalEl.textContent = omniaTotal.toFixed(2);

    // --- Provide Recommendation ---
    if (selectedAttractions.length > 0) {
        const costs = [
            { name: 'Individual Tickets', price: individualTotal },
            { name: 'the Roma Pass', price: passTotal },
            { name: 'the OMNIA Card', price: omniaTotal }
        ];
        const bestOption = costs.sort((a, b) => a.price - b.price)[0];
        recommendationEl.textContent = `Recommendation: The best value is ${bestOption.name} at €${bestOption.price.toFixed(2)}.`;
        recommendationEl.style.color = 'green';
    } else {
        recommendationEl.textContent = 'Select attractions to see a recommendation.';
    }

    // Fetch and display route summary
    fetchRouteSummary();
}

function removeAttraction(attractionToRemove) {
    const index = selectedAttractions.findIndex(attraction => attraction.name === attractionToRemove.name);
    if (index > -1) {
        selectedAttractions.splice(index, 1);
    }
    updatePlanner();
}

attractions.forEach(attraction => {
    const marker = L.marker([attraction.lat, attraction.lng], { icon: defaultIcon }).addTo(map);
    
    // --- Popup Content ---
    const popupContent = `<div style="text-align: center;"><img src="${attraction.imageUrl}" alt="${attraction.name}" style="width:150px; height:auto; border-radius:5px; margin-bottom: 5px;"><h4 style="margin:10px 0 5px 0;">${attraction.name}</h4><p style="margin:0; font-size:12px;">${attraction.description}</p></div>`;
    
    // --- Bind Tooltip and Popup ---
    marker.bindTooltip(attraction.name, {
        permanent: true,
        direction: 'top',
        offset: [0, -20],
        className: 'marker-label'
    });
    
    // Bind the popup, but don't open it automatically on click.
    marker.bindPopup(popupContent);

    // --- Adjust Event Listeners for Hover and Click ---
    marker.on('mouseover', function(e) {
        this.openPopup();
    });

    marker.on('mouseout', function(e) {
        this.closePopup();
    });

    marker.on('click', () => {
        const index = selectedAttractions.findIndex(a => a.name === attraction.name);
        if (index > -1) {
            removeAttraction(attraction);
        } else {
            selectedAttractions.push(attraction);
            updatePlanner();
        }
    });

    markerReferences[attraction.name] = marker;
});