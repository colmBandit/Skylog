const HttpError = require('../utils/HttpError');
const { weatherApiKey } = require('../config/env');

// Proxies WeatherAPI.com so the API key never reaches the browser.
exports.getCurrentWeather = async (req, res) => {
  if (!weatherApiKey) throw new HttpError(503, 'Weather service is not configured');

  const lat = Number(req.query.lat);
  const lon = Number(req.query.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    throw new HttpError(400, 'lat and lon query parameters are required');
  }

  const url = new URL('https://api.weatherapi.com/v1/current.json');
  url.searchParams.set('key', weatherApiKey);
  url.searchParams.set('q', `${lat},${lon}`);

  const response = await fetch(url);
  if (!response.ok) throw new HttpError(502, 'Weather service unavailable');

  const data = await response.json();
  res.json({
    location: data.location?.name,
    tempC: data.current?.temp_c,
    condition: data.current?.condition?.text,
  });
};
