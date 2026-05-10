// app.js
const apiKey = '7Ubj1syNMug6z8SY4kUInikD0rRg8DHP'; 
let map, startCoords, destCoords;
let minBudget = 0;
let maxBudget = 0;
let userProfile = getUserProfile();
let currencySymbol = userProfile.symbol || '₹';

function initApp() {
    checkAuth();
    map = tt.map({ key: apiKey, container: 'map', center: [78.4867, 17.3850], zoom: 5 });
    map.addControl(new tt.FullscreenControl());
    map.addControl(new tt.NavigationControl());

    // Auto-fill destination if clicked from Home Page
    const tempDest = localStorage.getItem('tempDest');
    if(tempDest) {
        document.getElementById('destLocation').value = tempDest;
        localStorage.removeItem('tempDest');
    }
}

// --- 1. Geolocation ---
function useCurrentLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(position => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
            
            // Reverse Geocode to get City Name
            tt.services.reverseGeocode({
                key: apiKey,
                position: [lon, lat]
            }).then(response => {
                const address = response.addresses[0].address;
                const city = address.municipality || address.countrySubdivision;
                document.getElementById('startLocation').value = city;
                startCoords = { lng: lon, lat: lat };
                alert(`Located: ${city}`);
            });
        }, () => alert("Location access denied."));
    } else {
        alert("Geolocation is not supported by this browser.");
    }
}

// --- 2. Routing ---
async function calculateRoute() {
    const startName = document.getElementById('startLocation').value;
    const destName = document.getElementById('destLocation').value;
    
    if(!startName || !destName) { alert("Please enter locations"); return; }

    try {
        // Only search if we don't have coords from Geolocation
        if(!startCoords) {
            const startRes = await tt.services.fuzzySearch({ key: apiKey, query: startName });
            startCoords = startRes.results[0].position;
        }
        const destRes = await tt.services.fuzzySearch({ key: apiKey, query: destName });
        destCoords = destRes.results[0].position;

        addToHistory(startName, destName);

        tt.services.calculateRoute({ key: apiKey, locations: [startCoords, destCoords] })
        .then(res => {
            const geojson = res.toGeoJson();
            if (map.getLayer('route')) { map.removeLayer('route'); map.removeSource('route'); }
            map.addLayer({
                'id': 'route', 'type': 'line',
                'source': { 'type': 'geojson', 'data': geojson },
                'paint': { 'line-color': '#e84393', 'line-width': 6 }
            });
            const bounds = new tt.LngLatBounds();
            geojson.features[0].geometry.coordinates.forEach(p => bounds.extend(tt.LngLat.convert(p)));
            map.fitBounds(bounds, { padding: 50 });
            document.getElementById('controls').style.display = 'block';
        });
    } catch (e) { alert("Location not found"); }
}

// --- 3. Find Places & Pricing Logic ---
function findNearby(category) {
    if (!destCoords) return;
    
    let queryTerm = '', minPrice = 0, maxPrice = 0;

    // Set prices based on USER REQUIREMENT
    if (category === 'hotel') {
        queryTerm = 'hotel';
        minPrice = 1500; maxPrice = 7000;
    } else if (category === 'restaurant') {
        queryTerm = 'restaurant';
        minPrice = 100; maxPrice = 1000;
    } else {
        queryTerm = 'tourist attraction';
        minPrice = 20; maxPrice = 50;
    }

    tt.services.fuzzySearch({ key: apiKey, query: queryTerm, center: destCoords, radius: 5000, limit: 10 })
    .then(response => {
        const listDiv = document.getElementById('results-list');
        listDiv.innerHTML = `<h4>Found ${response.results.length} ${category}s</h4>`;
        
        response.results.forEach(place => {
            // Random price within specific range
            const actualPrice = Math.floor(Math.random() * (maxPrice - minPrice + 1)) + minPrice;
            
            const item = document.createElement('div');
            item.className = 'place-card';
            item.innerHTML = `
                <b>${place.poi.name}</b><br>
                <small>${place.address.freeformAddress}</small>
                <div style="display:flex; justify-content:space-between; margin-top:5px;">
                    <span style="color:#2d3436; font-weight:bold;">${currencySymbol}${actualPrice}/head</span>
                    <button onclick="addToBudget(${minPrice}, ${maxPrice})" style="background:#00b894; color:white; border:none; padding:3px 8px; cursor:pointer; border-radius:3px;">+ Add</button>
                </div>`;
            listDiv.appendChild(item);
            new tt.Marker().setLngLat(place.position).setPopup(new tt.Popup().setHTML(place.poi.name)).addTo(map);
        });
    });
}

// --- 4. Min/Max Budget Calculator ---
function addToBudget(min, max) {
    minBudget += min;
    maxBudget += max;
    document.getElementById('budget-display').innerText = `${currencySymbol}${minBudget} - ${currencySymbol}${maxBudget}`;
}

// --- 5. Share Trip ---
function shareTrip() {
    const start = document.getElementById('startLocation').value;
    const dest = document.getElementById('destLocation').value;
    const budget = document.getElementById('budget-display').innerText;
    
    const text = `Plan with TripPlanner Pro! %0A 🚗 Trip: ${start} to ${dest} %0A 💰 Est. Budget: ${budget} %0A Check it out!`;
    
    // Open WhatsApp
    window.open(`https://wa.me/?text=${text}`, '_blank');
}