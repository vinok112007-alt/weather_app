// script.js
const apiKey = "e5da7bb47fa4546f4f668921270a0f45"; // Replace with your OpenWeatherMap API key
let users = {}; // simple in-memory user store
let currentWeatherData = null;
let unit = "metric"; // default Celsius

// ---------------- AUTH ----------------
function showRegister() {
  document.getElementById("loginPage").style.display = "none";
  document.getElementById("registerPage").style.display = "block";
}
function showLogin() {
  document.getElementById("registerPage").style.display = "none";
  document.getElementById("loginPage").style.display = "block";
}
function register() {
  const u = document.getElementById("regUser").value;
  const p = document.getElementById("regPass").value;
  if (u && p) {
    users[u] = p;
    alert("Registration successful! Please login.");
    showLogin();
  } else {
    alert("Enter username & password!");
  }
}
function login() {
  const u = document.getElementById("loginUser").value;
  const p = document.getElementById("loginPass").value;
  if (users[u] && users[u] === p) {
    document.getElementById("loginPage").style.display = "none";
    document.getElementById("dashboard").style.display = "block";
  } else {
    alert("Invalid credentials or not registered!");
  }
}

// ---------------- CLOCK ----------------
function updateClock() {
  const now = new Date();
  document.getElementById("clock").textContent = now.toLocaleTimeString();
  document.getElementById("date").textContent = now.toLocaleDateString("en-US", {
    weekday: "long", year: "numeric", month: "long", day: "numeric"
  });
}
setInterval(updateClock, 1000);
updateClock();

// ---------------- WEATHER ----------------
async function getWeather(city) {
  if (!city) {
    city = document.getElementById("cityInput").value;
    if (!city) { alert("Enter city name!"); return; }
  }
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=${unit}`;
  const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=${unit}`;
  try {
    const [wRes, fRes] = await Promise.all([fetch(url), fetch(forecastUrl)]);
    const weatherData = await wRes.json();
    const forecastData = await fRes.json();
    if (weatherData.cod === "404") { alert("City not found!"); return; }
    currentWeatherData = { weatherData, forecastData };
    displayWeather();
  } catch (err) { alert("Error fetching weather!"); console.error(err); }
}

function displayWeather() {
  const { weatherData, forecastData } = currentWeatherData;
  document.getElementById("cityName").textContent = weatherData.name;
  document.getElementById("temperature").textContent = `🌡 ${weatherData.main.temp} ${unit==="metric"?"°C":"°F"}`;
  document.getElementById("description").textContent = `☁ ${weatherData.weather[0].description}`;
  document.getElementById("icon").src = `https://openweathermap.org/img/wn/${weatherData.weather[0].icon}@2x.png`;
  document.getElementById("weatherCard").style.display = "block";

  // Extra info
  document.getElementById("feelsLike").textContent = `Feels like: ${weatherData.main.feels_like} ${unit==="metric"?"°C":"°F"}`;
  document.getElementById("humidity").textContent = `Humidity: ${weatherData.main.humidity}%`;
  document.getElementById("wind").textContent = `Wind: ${weatherData.wind.speed} ${unit==="metric"?"m/s":"mph"}`;

  // Sunrise & Sunset
  const sunriseTime = new Date(weatherData.sys.sunrise * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const sunsetTime = new Date(weatherData.sys.sunset * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  document.getElementById("sunrise").textContent = `🌅 Sunrise: ${sunriseTime}`;
  document.getElementById("sunset").textContent = `🌇 Sunset: ${sunsetTime}`;

  // Dynamic background
  setBackground(weatherData.weather[0].main);

  // Forecast
  const forecastContainer = document.getElementById("forecast");
  forecastContainer.innerHTML = "";
  for (let i = 0; i < forecastData.list.length; i += 8) {
    const day = forecastData.list[i];
    const date = new Date(day.dt_txt).toLocaleDateString("en-US", { weekday: "short" });
    forecastContainer.innerHTML += `
      <div class="forecast-day">
        <h4>${date}</h4>
        <p>${day.main.temp} ${unit==="metric"?"°C":"°F"}</p>
        <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png" alt="icon">
      </div>
    `;
  }
}

// ---------------- GEOLOCATION ----------------
function getLocationWeather() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(async (position) => {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;
      const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=${unit}`;
      const response = await fetch(url);
      const data = await response.json();
      getWeather(data.name);
    });
  } else {
    alert("Geolocation not supported!");
  }
}

// ---------------- BACKGROUND ----------------
function setBackground(condition) {
  let bg;
  switch (condition.toLowerCase()) {
    case "clear":
      bg = "linear-gradient(to right, #fbc2eb, #a6c1ee)";
      break;
    case "clouds":
      bg = "linear-gradient(to right, #bdc3c7, #2c3e50)";
      break;
    case "rain":
      bg = "linear-gradient(to right, #00c6fb, #005bea)";
      break;
    case "snow":
      bg = "linear-gradient(to right, #e0eafc, #cfdef3)";
      break;
    default:
      bg = "linear-gradient(to right, #74ebd5, #ACB6E5)";
  }
  document.body.style.background = bg;
}

// ---------------- TOGGLE UNIT ----------------
function toggleUnit() {
  unit = unit === "metric" ? "imperial" : "metric";
  if (currentWeatherData) {
    getWeather(currentWeatherData.weatherData.name);
  }
}
