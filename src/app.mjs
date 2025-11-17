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
import { Server } from "socket.io";
import http from "http";

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));
const app = express();
const server = http.createServer(app);
const io = new Server(server);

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
    const last = req.session.lastProfile;

    if (!last) {
      return res.render("index", {
        profile: {
          freq: "",
          timbre: "",
          reverb: "",
          filterFreq: "",
          pan: ""
        },
        noteName: "",
        city: "Your City",
        region: "",
        condition: "",
        tempLow: "",
        tempHigh: ""
      });
    }

    const { lat, lon, profile, weather } = last;

    if (req.session.user) {
      const newSound = new SoundProfile({
        user: req.session.user._id,
        location: { lat, lon },
        environment: {
          condition: weather.weather.text,
          temperature: weather.weather.tempC
        },
        sound: {
          freq: profile.freq.toFixed(2),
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
        freq: profile.freq.toFixed(2),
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
  return `${notes[noteIndex]}${octave}`; }

app.get("/map", async (req, res) => {
  try {
    const last = req.session.lastProfile;
    const lat = last?.lat ?? 40.73;
    const lon = last?.lon ?? -73.99;
    const weather = last.weather;
    const profile = last.profile;

    res.render("map", { 
      title: "Global Sound Map",
      lastProfile: { lat, lon, profile, weather }
    });
  } catch (err) {
    console.error("map render error:", err);
    res.render("map", { title: "Global Sound Map", error: "Unable to load default sound." });
  }
});


app.get("/archive", (req, res) => {
  res.render("archive", { title: "Archive Harmony" });
});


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

    req.session.lastProfile = {
      lat, lon,
      profile,
      weather
    };
    await req.session.save();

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
          pan: profile.pan,
          filterFreq: profile.filterFreq
        }
      });
      await newSound.save();
    }

    const noteName = freqToNote(profile.freq);

    res.json({
      lat,
      lon,
      profile,
      weather,
      noteName,
      city: weather.location.name,
      region: weather.location.region
    });
  } catch (err) {
    console.error("sound-profile error:", err);
    res.status(500).json({ error: "failed to generate sound profile" });
  }
});

app.get("/api/archive", async (req, res) => {
  try {
    const from = new Date(parseInt(req.query.from));
    const to = new Date(parseInt(req.query.to));

    const entries = await SoundProfile.find({
      timestamp: { $gte: from, $lte: to }
    }).lean();

    res.json({ entries });

  } catch (err) {
    console.error("archive query error:", err);
    res.status(500).json({ error: "archive query failed" });
  }
});



let activeUsers = [];

io.on("connection", (socket) => {
  console.log("new user connected");
  io.to(socket.id).emit("update-harmony", activeUsers);

  socket.on("join-harmony", (userData) => {
    activeUsers.push({
    id: socket.id,
    username: userData.username,
    lat: userData.lat,
    lon: userData.lon,

    freq: userData.freq,
    timbre: userData.timbre,
    pan: userData.pan,
    reverb: userData.reverb,
    filterFreq: userData.filterFreq
  });
    io.emit("update-harmony", activeUsers);
  });

  socket.on("disconnect", () => {
    activeUsers = activeUsers.filter(u => u.id !== socket.id);
    io.emit("update-harmony", activeUsers);
  });
});


const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Listening on ${PORT}`));
