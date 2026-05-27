const path = require("path");
const express = require("express");

require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

// Serve the existing frontend files (index.html, style.css, script.js)
app.use(express.static(path.join(__dirname)));

app.get("/api/weather", (req, res) => {
  const city = String(req.query.city || "").trim();
  const apiKey = process.env.OPENWEATHER_API_KEY;

  if (!city) {
    return res.status(400).json({ message: "Please provide a city name." });
  }

  if (!apiKey) {
    return res.status(500).json({
      message:
        "Missing OPENWEATHER_API_KEY in .env (this key stays on the server).",
    });
  }

  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
    city
  )}&appid=${apiKey}&units=metric&lang=en`;

  // Promise flow:
  // fetch(OpenWeather URL)
  //   .then(r => r.json())
  //   .then(data => return to browser)
  //   .catch(err => send error)
  fetch(url)
    .then((response) =>
      response.json().then((data) => {
        if (!response.ok) {
          const msg = data && data.message ? data.message : "Weather API error.";
          return res.status(response.status).json({ message: msg });
        }
        return res.json(data);
      })
    )
    .catch(() => {
      res.status(500).json({ message: "Network error while fetching weather." });
    });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

