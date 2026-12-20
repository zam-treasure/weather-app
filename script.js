const form = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const statusMessage = document.getElementById("status-message");
const weatherCard = document.getElementById("weather-card");

// Map Open-Meteo WMO weather codes to readable text
function getWeatherDescription(code) {
  const weatherCodes = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Foggy",
    48: "Depositing rime fog",
    51: "Light drizzle",
    53: "Moderate drizzle",
    55: "Dense drizzle",
    61: "Slight rain",
    63: "Moderate rain",
    65: "Heavy rain",
    71: "Slight snow",
    73: "Moderate snow",
    75: "Heavy snow",
    80: "Slight rain showers",
    81: "Moderate rain showers",
    82: "Violent rain showers",
    95: "Thunderstorm",
  };
  return weatherCodes[code] || "Unknown condition";
}

async function getWeather(city) {
  statusMessage.textContent = "Loading...";
  weatherCard.classList.add("hidden");

  try {
    // 1. Get coordinates from the Geocoding API
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
    const geoResponse = await fetch(geoUrl);
    const geoData = await geoResponse.json();

    if (!geoData.results || geoData.results.length === 0) {
      throw new Error("City not found. Try another search.");
    }

    const { latitude, longitude, name, country, admin1 } = geoData.results[0];

    // 2. Get weather data from the Forecast API
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&temperature_unit=fahrenheit&wind_speed_unit=mph`;
    const weatherResponse = await fetch(weatherUrl);
    const weatherData = await weatherResponse.json();

    const current = weatherData.current;

    // 3. Update the DOM
    const locationLabel = admin1 ? `${name}, ${admin1}, ${country}` : `${name}, ${country}`;
    document.getElementById("city-name").textContent = locationLabel;
    document.getElementById("condition").textContent = getWeatherDescription(current.weather_code);
    document.getElementById("temperature").textContent = Math.round(current.temperature_2m);
    document.getElementById("feels-like").textContent = Math.round(current.apparent_temperature);
    document.getElementById("humidity").textContent = current.relative_humidity_2m;
    document.getElementById("wind").textContent = Math.round(current.wind_speed_10m);

    statusMessage.textContent = "";
    weatherCard.classList.remove("hidden");
  } catch (error) {
    statusMessage.textContent = error.message;
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const city = cityInput.value.trim();
  if (city) {
    getWeather(city);
  }
});
