 async function findCoffeeShops() {
    const location = document.getElementById('locationInput').value;
    const resultsDiv = document.getElementById('results');
    resultsDiv.innerHTML = "Searching...";

    if (!location) {
        resultsDiv.innerHTML = "Please enter a location.";
        return;
    }

    try {
        // Step 1: Get Coordinates from Location
        const geoRes = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(location)}`);
        const geoData = await geoRes.json();

        if (geoData.length === 0) {
            resultsDiv.innerHTML = "Location not found.";
            return;
        }

        const { lat, lon } = geoData[0];

        // Step 2: Get Coffee Shops using Overpass API
        const overpassQuery = `
            [out:json];
            node
              [amenity=cafe]
              (around:2000,${lat},${lon});
            out;
        `;

        const overpassRes = await fetch("https://overpass-api.de/api/interpreter", {
            method: "POST",
            body: overpassQuery
        });

        const overpassData = await overpassRes.json();

        // Step 3: Show Results
        if (!overpassData.elements || overpassData.elements.length === 0) {
            resultsDiv.innerHTML = "No coffee shops found nearby.";
            return;
        }

        resultsDiv.innerHTML = `<h3>Nearby Coffee Shops:</h3>`;
        overpassData.elements.forEach(shop => {
            const name = shop.tags.name || "Unnamed Cafe";
            const address = shop.tags['addr:street'] || "No address available";
            resultsDiv.innerHTML += `
                <div class="shop">
                    <strong>${name}</strong><br>
                    ${address}<br>
                    Lat: ${shop.lat}, Lon: ${shop.lon}
                </div>
            `;
        });

    } catch (error) {
        console.error(error);
        resultsDiv.innerHTML = "Something went wrong. Please try again.";
    }
}
