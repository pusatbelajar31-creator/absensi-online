// --- KONFIGURASI ---
// Ganti dengan URL Web App dari Google Apps Script yang sudah Anda deploy
const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbwwRFDMsRrWtG6VqdTKv_pa2WGYQu8vvIAHbtZY9qne9HfTJmgjKEUwa7FubHCJU-Q4/exec";

// Tentukan titik lokasi sekolah/kampus dan radius yang diizinkan (dalam meter)
const TARGET_LATITUDE = -6.9089066; // Contoh: Latitude Gedung Sate, Bandung
const TARGET_LONGITUDE = 106.95402691; // Contoh: Longitude Gedung Sate, Bandung
const ALLOWED_RADIUS = 200; // Jarak dalam meter

// --- ELEMEN HTML ---
const absenForm = document.getElementById("absenForm");
const submitBtn = document.getElementById("submitBtn");
const btnText = document.getElementById("btnText");
const spinner = document.getElementById("spinner");
const statusDiv = document.getElementById("status");

// --- EVENT LISTENER ---
absenForm.addEventListener("submit", (e) => {
    e.preventDefault();
    setLoading(true);
    navigator.geolocation.getCurrentPosition(onSuccess, onError, { enableHighAccuracy: true });
});

// --- FUNGSI ---
function onSuccess(position) {
    const userLat = position.coords.latitude;
    const userLon = position.coords.longitude;

    const distance = calculateDistance(userLat, userLon, TARGET_LATITUDE, TARGET_LONGITUDE);

    const data = {
        nama: document.getElementById("nama").value,
        nis: document.getElementById("nis").value,
        latitude: userLat,
        longitude: userLon,
    };

    if (distance <= ALLOWED_RADIUS) {
        data.status = "Hadir";
        data.keterangan = `Berhasil absen dalam radius ${distance.toFixed(0)} meter.`;
        sendData(data);
    } else {
        data.status = "Di Luar Jangkauan";
        data.keterangan = `Gagal, jarak Anda ${distance.toFixed(0)} meter dari lokasi.`;
        sendData(data); // Tetap kirim data meski gagal untuk pencatatan
    }
}

function onError(error) {
    displayStatus(`Gagal mendapatkan lokasi: ${error.message}`, 'danger');
    setLoading(false);
}

function sendData(data) {
    fetch(WEB_APP_URL, {
        method: 'POST',
        mode: 'no-cors', // Penting untuk menghindari error CORS
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    })
    .then(() => {
        // Karena mode no-cors, kita tidak bisa membaca response. Asumsikan sukses.
        displayStatus(data.keterangan, data.status === "Hadir" ? 'success' : 'danger');
        absenForm.reset();
        setLoading(false);
    })
    .catch((error) => {
        displayStatus(`Terjadi error: ${error}`, 'danger');
        setLoading(false);
    });
}

function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371e3; // Radius bumi dalam meter
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Jarak dalam meter
}

function setLoading(isLoading) {
    if (isLoading) {
        btnText.classList.add("d-none");
        spinner.classList.remove("d-none");
        submitBtn.disabled = true;
    } else {
        btnText.classList.remove("d-none");
        spinner.classList.add("d-none");
        submitBtn.disabled = false;
    }
}

function displayStatus(message, type) {
    statusDiv.innerHTML = `<div class="alert alert-${type}" role="alert">${message}</div>`;
}