function normalizeQ({ q, lat, lon }) {
  if (q && typeof q === "string" && q.trim()) return q.trim();
  if (Number.isFinite(lat) && Number.isFinite(lon)) return `${lat},${lon}`;
  throw new Error("Weather query requires either q or lat/lon");
}

function parseHourLocal(localtimeStr) {
  if (typeof localtimeStr !== "string") return null;
  const parts = localtimeStr.split(" ");
  if (parts.length < 2) return null;
  const hh = parts[1].split(":")[0];
  const val = Number(hh);
  return Number.isFinite(val) ? val : null;
}

function normalizeCurrentPayload(json) {
  const loc = json?.location ?? {};
  const cur = json?.current ?? {};
  const con = cur?.condition ?? {};

  const hourLocal = parseHourLocal(loc.localtime);

  const windMs = typeof cur.wind_kph === "number" ? cur.wind_kph / 3.6 : null;

  return {
    source: "weatherapi/current",
    location: {
      name: loc.name,
      region: loc.region,
      country: loc.country,
      lat: loc.lat,
      lon: loc.lon,
      tzId: loc.tz_id
    },
    time: {
      localtime: loc.localtime,
      localEpoch: loc.localtime_epoch,
      hourLocal
    },
    weather: {
      code: con.code,
      text: con.text,
      tempC: cur.temp_c,
      humidity: cur.humidity,
      windMs,
      isDay: cur.is_day === 1
    },
    raw: json
  };
}

export async function getWeatherCurrent({ q, lat, lon, aqi = "no" }) {
  const key = process.env.WEATHER_KEY;
  if (!key) throw new Error("WEATHER_KEY is not set in .env");

  const qParam = normalizeQ({ q, lat, lon });
  const url = `https://api.weatherapi.com/v1/current.json?key=${key}&q=${encodeURIComponent(qParam)}&aqi=${aqi}`;

  const res = await fetch(url);
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`WeatherAPI current error ${res.status}: ${text}`);
  }
  const data = await res.json();
  return normalizeCurrentPayload(data);
}
