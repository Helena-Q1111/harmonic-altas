import "./config.mjs";
import "./db.mjs";
import express from "express";
import path from "path";
import url from "url";
import { engine } from "express-handlebars";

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

app.listen(process.env.PORT ?? 3000, () => {
  console.log("Harmonic Atlas skeleton running on port 3000");
});
