import "./config.mjs";
import { SoundProfile } from "./db.mjs";
import express from "express";
import session from "express-session";
import path from "path";
import url from "url";
import { engine } from "express-handlebars";
import { getWeatherCurrent } from "./api/weather.mjs";
import { buildSoundProfile } from "./api/sound.mjs";
import * as auth from "./auth.mjs";

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));
const app = express();

app.engine("hbs", engine({ extname: ".hbs", defaultLayout: "layout", layoutsDir: path.join(__dirname, "views") })); 
app.set("view engine", "hbs"); 
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: false }));

app.use(session({
  secret: "harmonic",
  resave: false,
  saveUninitialized: false,
}));

app.use((req, res, next) => {
  res.locals.user = req.session?.user || null;
  next();
});

app.use((req, res, next) => {
  const openPaths = ["/login", "/register", "/api/weather", "/api/sound-profile"];
  const isOpen = openPaths.some(p => req.path.startsWith(p)) || req.path.startsWith("/public");
  if (!req.session.user && !isOpen) return res.redirect("/login");
  next();
});


app.get("/", async (req, res) => {
  try {
    const lat = 40.73;
    const lon = -73.99;

    const weather = await getWeatherCurrent({ lat, lon });
    const profile = buildSoundProfile(weather);

    if (req.session.user) {
      const newSound = new SoundProfile({
        user: req.session.user._id,
        location: { lat, lon },
        environment: {
          condition: weather.weather.text,
          temperature: weather.weather.tempC
        },
        sound: {
          freq: profile.freq,
          timbre: profile.oscillator.type,
          reverb: profile.reverb,
          filterFreq: profile.filterFreq,
          pan: profile.pan
        }
      });
      await newSound.save();
      console.log(`SoundProfile saved for ${req.session.user.username}`);
    }
    const note = freqToNote(profile.freq.toFixed(0));

    const date = new Date(weather.time.localtime);
    const formattedDate = date.toLocaleDateString("en-US", { year: "numeric", month: "2-digit", day: "2-digit" });
    const formattedTime = date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });

    res.render("index", {
      profile: {
        freq: profile.freq,
        timbre: profile.oscillator.type,
        reverb: profile.reverb,
        filterFreq: profile.filterFreq,
        pan: profile.pan
      },
      noteName: note,
      city: weather.location.name,
      region: weather.location.region,
      condition: weather.weather.text,
      tempLow: (weather.weather.tempC - 2).toFixed(1),
      tempHigh: (weather.weather.tempC + 2).toFixed(1),
    });

  } catch (err) {
    console.error("home render error:", err);
    res.render("index", { error: "Unable to load data." });
  }
  });

function freqToNote(f) {
  const notes = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  const noteNum = 12 * (Math.log(f / 440) / Math.log(2)) + 69;
  const noteIndex = Math.round(noteNum) % 12;
  const octave = Math.floor(Math.round(noteNum) / 12) - 1;
  return `${notes[noteIndex]}${octave}`;
}

app.get("/map", async (req, res) => {
  try {
    const lat = 40.73;
    const lon = -73.99;
    const weather = await getWeatherCurrent({ lat, lon });
    const profile = buildSoundProfile(weather);

    res.render("map", { 
      title: "Global Sound Map",
      profile: {
        freq: profile.freq,
        timbre: profile.oscillator.type,
        reverb: profile.reverb,
        filterFreq: profile.filterFreq,
        pan: profile.pan
      }
    });
  } catch (err) {
    console.error("map render error:", err);
    res.render("map", { title: "Global Sound Map", error: "Unable to load default sound." });
  }
});

app.get("/archive", (req, res) => res.render("archive", { title: "Archive" }));

app.get("/register", (req, res) => {
  res.set("Cache-Control", "no-store");
  res.render("register");
});

app.post("/register", async (req, res) => {
  try {
    const user = await auth.register(req.body.username, req.body.password);
    await auth.startSession(req, user);
    req.session.save(() => res.redirect("/"));
  } catch (err) {
    res.render("register", { message: err.message });
  }
});

app.get("/login", (req, res) => res.render("login"));

app.post("/login", async (req, res) => {
  try {
    const user = await auth.login(req.body.username, req.body.password);
    await auth.startSession(req, user);
    req.session.save(() => res.redirect("/"));
  } catch (err) {
    res.render("login", { message: err.message || "Login failed" });
  }
});

app.get("/logout", (req, res) => {
  req.session.destroy(() => res.redirect("/login"));
});


app.get("/api/weather/current", async (req, res) => {
  try {
    const { q, lat, lon, aqi } = req.query;
    const payload = await getWeatherCurrent({
      q,
      lat: lat ? parseFloat(lat) : undefined,
      lon: lon ? parseFloat(lon) : undefined,
      aqi: aqi === "yes" ? "yes" : "no",
    });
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

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Harmonic Atlas running on port 3000`);
});
