import "./config.mjs";
import "./db.mjs";
import express from "express";
import path from "path";
import url from "url";
import { engine } from "express-handlebars";
import { getWeatherCurrent } from "./api/weather.mjs";
import { buildSoundProfile } from "./api/sound.mjs";


const __dirname = path.dirname(url.fileURLToPath(import.meta.url));
const app = express();

app.engine("hbs", engine({ extname: ".hbs", defaultLayout: "layout", layoutsDir: path.join(__dirname, "views") }));
app.set("view engine", "hbs");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: false }));

app.get("/", (req, res) => res.render("index", { message: "Skeleton running" }));
app.get("/map", (req, res) => res.render("map", { title: "Global Sound Map" }));
app.get("/archive", (req, res) => res.render("archive", { title: "Archive" }));

app.get("/api/weather/current", async (req, res) => {
  try {
    const q = req.query.q;
    const lat = req.query.lat ? parseFloat(req.query.lat) : undefined;
    const lon = req.query.lon ? parseFloat(req.query.lon) : undefined;
    const aqi = req.query.aqi === "yes" ? "yes" : "no";

    const payload = await getWeatherCurrent({ q, lat, lon, aqi });
    res.json(payload);
  } catch (err) {
    console.error("weather/current error:", err);
    res.status(502).json({ error: "weather fetch failed" });
  }
});

app.get("/api/sound-profile", async (req, res) => {
  try {
    const lat = parseFloat(req.query.lat);
    const lon = parseFloat(req.query.lon);
    const weather = await getWeatherCurrent({ lat, lon });
    const profile = buildSoundProfile(weather);
    res.json(profile);
  } catch (err) {
    console.error("sound-profile error:", err);
    res.status(500).json({ error: "failed to generate sound profile" });
  }
});


app.listen(process.env.PORT ?? 3000, () => {
  console.log("Harmonic Atlas skeleton running on port 3000");
});
