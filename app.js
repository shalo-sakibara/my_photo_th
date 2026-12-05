// Укажите адрес опубликованного Worker:
const SEND_ENDPOINT = "https://geomail-location.emelaaleska.workers.dev/api/location";

const statusEl = document.getElementById("status");
const noticeEl = document.getElementById("notice");
let alreadySent = false;

function status(message) { statusEl.textContent = message; }

function getLocationOnce() {
  if (!("geolocation" in navigator)) {
    status("Этот браузер не поддерживает геолокацию.");
    return;
  }

  navigator.geolocation.getCurrentPosition(async (position) => {
    if (alreadySent) return;
    alreadySent = true;

    const payload = {
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
      accuracy: position.coords.accuracy,
      timestamp: new Date(position.timestamp).toISOString()
    };

    try {
      const response = await fetch(SEND_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error("send_failed");
      noticeEl.hidden = true;
      status("Геолокация отправлена.");
    } catch (_) {
      status("Не удалось отправить координаты. Попробуйте открыть ссылку ещё раз.");
    }
  }, (error) => {
    if (error.code === error.PERMISSION_DENIED) {
      status("Доступ к местоположению не разрешён.");
    } else if (error.code === error.TIMEOUT) {
      status("Не удалось определить местоположение: превышено время ожидания.");
    } else {
      status("Не удалось определить местоположение.");
    }
  }, {
    enableHighAccuracy: true,
    timeout: 20000,
    maximumAge: 0
  });
}

// Браузер должен открыть страницу по HTTPS.
window.addEventListener("load", getLocationOnce, { once: true });
