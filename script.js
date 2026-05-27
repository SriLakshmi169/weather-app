// Simple Weather App (no async/await)
// IMPORTANT:
// - To keep your API key hidden from GitHub and from the browser,
//   we call our own backend endpoint: /api/weather?city=...
// - The backend reads the real key from .env (OPENWEATHER_API_KEY).

const cityInputEl = document.getElementById("cityInput");
const weatherFormEl = document.getElementById("weatherForm");
const loadingTextEl = document.getElementById("loadingText");
const errorTextEl = document.getElementById("errorText");

const cityNameEl = document.getElementById("cityName");
const tempCEl = document.getElementById("tempC");
const descriptionEl = document.getElementById("description");
const humidityEl = document.getElementById("humidity");
const weatherIconEl = document.getElementById("weatherIcon");
const heroSummaryEl = document.getElementById("heroSummary");
const lastUpdatedEl = document.getElementById("lastUpdated");
const autoRefreshEl = document.getElementById("autoRefresh");

// Tracks the most recent city for auto-refresh.
let currentCity = "";
let isLoading = false;
let refreshSecondsLeft = 10;

function setLoading(message) {
  loadingTextEl.textContent = message;
}

function clearStatus() {
  loadingTextEl.textContent = "";
  errorTextEl.textContent = "";
}

function showError(message) {
  errorTextEl.textContent = message;
}

function renderWeather(data) {
  // OpenWeatherMap returns:
  // - data.name (city name)
  // - data.main.temp (temperature)
  // - data.weather[0].description (weather description)
  // - data.main.humidity (humidity)
  const prettyCity =
    data.sys && data.sys.country ? `${data.name}, ${data.sys.country}` : data.name;

  cityNameEl.textContent = `City: ${prettyCity}`;
  tempCEl.textContent = Math.round(data.main.temp);
  const w0 = data.weather && data.weather[0] ? data.weather[0] : null;
  const desc = w0 && w0.description ? w0.description : "-";
  descriptionEl.textContent = desc;
  humidityEl.textContent = data.main.humidity;

  // Show the OpenWeather icon (safe to use in the browser; no API key needed)
  if (w0 && w0.icon) {
    weatherIconEl.src = `https://openweathermap.org/img/wn/${w0.icon}@2x.png`;
    weatherIconEl.alt = desc;
  } else {
    weatherIconEl.src = "";
    weatherIconEl.alt = "";
  }

  // A more "real app" summary line
  heroSummaryEl.textContent = desc;

  // Last updated time
  const now = new Date();
  lastUpdatedEl.textContent = `Last updated: ${now.toLocaleTimeString()}`;

  // Theme based on weather condition id
  setThemeFromWeather(w0 ? w0.id : null);
}

function setThemeFromWeather(weatherId) {
  const body = document.body;
  body.classList.remove(
    "theme-clear",
    "theme-clouds",
    "theme-rain",
    "theme-snow",
    "theme-thunder",
    "theme-mist"
  );

  if (weatherId == null) return;

  // OpenWeather condition groups:
  // 2xx Thunderstorm, 3xx Drizzle, 5xx Rain, 6xx Snow, 7xx Atmosphere (mist), 800 Clear, 80x Clouds
  if (weatherId >= 200 && weatherId < 300) body.classList.add("theme-thunder");
  else if (weatherId >= 300 && weatherId < 600) body.classList.add("theme-rain");
  else if (weatherId >= 600 && weatherId < 700) body.classList.add("theme-snow");
  else if (weatherId >= 700 && weatherId < 800) body.classList.add("theme-mist");
  else if (weatherId === 800) body.classList.add("theme-clear");
  else if (weatherId > 800 && weatherId < 900) body.classList.add("theme-clouds");
}

function fetchWeather(city) {
  if (!city) return;
  if (isLoading) return; // avoid overlapping requests from setInterval

  isLoading = true;
  clearStatus();
  setLoading("Loading weather...");

  // Promise flow (no async/await):
  // fetch(url)
  //   .then(response => response.json())        // parse JSON body
  //   .then(data => { ...check errors... })   // render if ok
  //   .catch(error => show error message)      // network/JSON/API errors
  const url = `/api/weather?city=${encodeURIComponent(city)}`;

  fetch(url)
    .then((response) =>
      response.json().then((data) => {
        // Our backend returns either:
        // - the OpenWeatherMap JSON (on success), OR
        // - { message: "..." } (on error)
        if (!response.ok) {
          const msg = data && data.message ? data.message : "Could not fetch weather.";
          throw new Error(msg);
        }
        return data;
      })
    )
    .then((data) => {
      renderWeather(data);
      refreshSecondsLeft = 10;
    })
    .catch((err) => {
      // Handles invalid city names, missing API key, network failures, etc.
      showError(err.message || "Something went wrong.");
    })
    .then(() => {
      // Runs after both success and failure.
      isLoading = false;
      setLoading("");
    });
}

// User can enter a city name
weatherFormEl.addEventListener("submit", function (e) {
  e.preventDefault();

  const typedCity = cityInputEl.value.trim();
  currentCity = typedCity;

  if (!typedCity) {
    showError("Please enter a city name.");
    return;
  }

  fetchWeather(typedCity);
});

// Auto-refresh weather every 10 seconds in the background.
setInterval(function () {
  // Only refresh if the user has already searched for a city.
  if (currentCity) {
    fetchWeather(currentCity);
  }
}, 10000);

// Small UI detail: countdown until next auto-refresh (feels more "app-like").
setInterval(function () {
  if (!currentCity) {
    autoRefreshEl.textContent = "Auto refresh: -";
    refreshSecondsLeft = 10;
    return;
  }
  refreshSecondsLeft -= 1;
  if (refreshSecondsLeft < 0) refreshSecondsLeft = 10;
  autoRefreshEl.textContent = `Auto refresh: ${refreshSecondsLeft}s`;
}, 1000);

