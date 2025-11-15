// --- Constants ---
// This is the BASE URL for the embedded Bengaluru map from your index.html
const BASE_MAP_EMBED_URL = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d248849.5665863327!2d77.46612543981884!3d12.95445953537722!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bae1670c9b44e6d%3A0xf8dfc3e8517e4fe0!2sBengaluru%2C%20Karnataka!5e0!3m2!1sen!2sin!4v1715876535552!5m2!1sen!2sin";

// --- Add event listeners when the page is loaded ---
document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const btnGetRoutes = document.getElementById('btn-get-routes');
    const btnFindZones = document.getElementById('btn-find-zones');
    const btnCompanion = document.getElementById('btn-companion');

    // Attach Event Listeners
    btnGetRoutes.addEventListener('click', getSafeRoutes);
    btnFindZones.addEventListener('click', findSafeZones);
    btnCompanion.addEventListener('click', toggleListen);
    
    // Initialize speech recognition
    setupSpeechRecognition();
});

// --- Helper function for random numbers ---
function getRandomInt(min, max) {
    min = Math.ceil(min);
    max = Math.floor(max);
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// --- Helper to reset map to default view ---
function resetMapToDefault() {
    const mapFrame = document.getElementById('map-iframe');
    if (mapFrame.src !== BASE_MAP_EMBED_URL) {
        mapFrame.src = BASE_MAP_EMBED_URL;
    }
}

// --- 1. MOCK FEATURE: Safe Routes (NOW DYNAMIC!) ---
async function getSafeRoutes() {
    const btnGetRoutes = document.getElementById('btn-get-routes');
    const routeInfoBox = document.getElementById('route-info-box');
    const fastestRouteInfo = document.getElementById('fastest-route-info');
    const safestRouteInfo = document.getElementById('safest-route-info');

    // --- NEW: Read from input fields to look real ---
    const startLocation = document.getElementById('start-location').value;
    const endLocation = document.getElementById('end-location').value;

    // Simple check to make it feel interactive
    if (!startLocation || !endLocation) {
        alert("Please enter both a start and end location.");
        return;
    }
    
    clearMapData(); // Clear old pins/routes
    
    btnGetRoutes.disabled = true; // Disable button while "loading"
    btnGetRoutes.textContent = "Calculating...";

    // 1. "Mock" the network delay
    await new Promise(resolve => setTimeout(resolve, 1500)); // 1.5-second fake delay
    
    // 2. Create DYNAMIC fake data (Bengaluru realistic)
    const fastestTime = getRandomInt(25, 40); // e.g., 25-40 min walk
    const fastestDist = (fastestTime / 15).toFixed(1); // Fake distance
    const fastestScore = getRandomInt(60, 75);

    const safestTime = fastestTime + getRandomInt(5, 10); // 5-10 mins longer
    const safestDist = (parseFloat(fastestDist) + Math.random()).toFixed(1); // A bit longer
    const safestScore = getRandomInt(88, 97);
    
    // 3. Update the info box
    fastestRouteInfo.innerHTML = `<strong>Fastest Route:</strong> ${fastestTime} min (${fastestDist} km) <br> Safety Score: ${fastestScore}/100`;
    safestRouteInfo.innerHTML = `<strong>Safest Route:</strong> ${safestTime} min (${safestDist} km) <br> Safety Score: ${safestScore}/100`;
    routeInfoBox.style.display = 'block';

    // 4. Add FAKE routes to the map-overlay
    const mapOverlay = document.getElementById('map-overlay');
    
    const route1 = document.createElement('div');
    route1.className = 'fake-route fastest';
    
    const route2 = document.createElement('div');
    route2.className = 'fake-route safest';
    
    mapOverlay.appendChild(route1);
    mapOverlay.appendChild(route2);
    
    // Re-enable button
    btnGetRoutes.disabled = false;
    btnGetRoutes.textContent = "Find Safe Route";
}


async function findSafeZones() {
    const btnFindZones = document.getElementById('btn-find-zones');
    
    clearMapData(); 
    btnFindZones.disabled = true; 
    btnFindZones.textContent = "Finding...";

    await new Promise(resolve => setTimeout(resolve, 1000)); 

    const mockSafeZones = [
        { name: "Police Station (Koramangala)", top: `${getRandomInt(60, 70)}%`, left: `${getRandomInt(65, 75)}%` },
        { name: "St. John's Hospital (Koramangala)", top: `${getRandomInt(55, 65)}%`, left: `${getRandomInt(50, 60)}%` },
        { name: "Police Station (Malleswaram)", top: `${getRandomInt(20, 30)}%`, left: `${getRandomInt(30, 40)}%` }
    ];

    const mapOverlay = document.getElementById('map-overlay');

    mockSafeZones.forEach(zone => {
        const pin = document.createElement('div');
        pin.className = 'fake-pin';
        pin.title = zone.name;
        pin.style.top = zone.top;
        pin.style.left = zone.left;
        mapOverlay.appendChild(pin);
    });
    
    btnFindZones.disabled = false;
    btnFindZones.textContent = "Find Safety Now";
}


const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition;
let isListening = false;
const DISTRESS_KEYWORDS = ['help', 'stop', 'leave me alone', 'get away'];

function setupSpeechRecognition() {
    const btnCompanion = document.getElementById('btn-companion');
    const companionStatus = document.getElementById('companion-status');

    if (SpeechRecognition) {
        recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.lang = 'en-US';
        recognition.interimResults = false;

        recognition.onresult = (event) => {
            const lastResult = event.results[event.results.length - 1];
            const text = lastResult[0].transcript.toLowerCase().trim();
            
            console.log('Heard:', text);
            companionStatus.textContent = `Heard: "${text}"`;

            if (DISTRESS_KEYWORDS.some(keyword => text.includes(keyword))) {
                triggerAlert(text);
            }
        };
        
        recognition.onend = () => {
            if (isListening) {
                recognition.start();
            }
        };

    } else {
        btnCompanion.disabled = true;
        companionStatus.textContent = "Speech recognition not supported in this browser.";
    }
}

function toggleListen() {
    const btnCompanion = document.getElementById('btn-companion');
    const companionBox = document.getElementById('companion-box');
    const companionStatus = document.getElementById('companion-status');

    if (!SpeechRecognition) return;

    if (isListening) {
        recognition.stop();
        isListening = false;
        btnCompanion.textContent = 'Start "Walk With Me"';
        btnCompanion.classList.remove('listening');
        companionBox.classList.remove('alert-active');
        companionStatus.textContent = "Not active.";
    } else {
        try {
            recognition.start();
            isListening = true;
            btnCompanion.textContent = 'Stop Companion (Listening...)';
            btnCompanion.classList.add('listening');
            companionStatus.textContent = "Listening for distress signals...";
        } catch (e) {
            console.error("Error starting recognition:", e);
            companionStatus.textContent = "Error starting. Please allow microphone.";
        }
    }
}

function triggerAlert(text) {
    const companionBox = document.getElementById('companion-box');
    const companionStatus = document.getElementById('companion-status');

    console.log('DISTRESS DETECTED:', text);
    companionBox.classList.add('alert-active');
    companionStatus.textContent = `ALERT: Heard "${text}"! Sending help...`;
    
    alert(`DISTRESS DETECTED!\nHeard: "${text}"\n\n(Demo) Sending alert to emergency contacts...`);
    
    if (isListening) {
        toggleListen(); 
    }
}



function clearMapData() {
    const routeInfoBox = document.getElementById('route-info-box');
    
    routeInfoBox.style.display = 'none';
    
    const mapOverlay = document.getElementById('map-overlay');
    const oldElements = mapOverlay.querySelectorAll('.fake-pin, .fake-route');
    oldElements.forEach(el => el.remove());

    resetMapToDefault();
}