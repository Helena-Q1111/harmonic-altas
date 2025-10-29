import mongoose from "mongoose";
import "./config.mjs";

mongoose.connect(process.env.DSN)
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error("MongoDB connection error:", err));

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  location: { lat: Number, lon: Number },
}, { timestamps: true });

const SoundProfileSchema = new mongoose.Schema({
  userId:      { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  timestamp:   { type: Date, default: Date.now },
  environment: {
    weather: String,
    temperature: Number
  },
  sound: {
    freq: Number,
    scaleNote: String,
    timbre: String,
    reverb: Number,
    pan: Number
  },
  location: { lat: Number, lon: Number }
});

const GlobalSoundArchiveSchema = new mongoose.Schema({
  timestamp:    { type: Date, default: Date.now },
  usersActive:  Number,
  soundProfiles:[{ type: mongoose.Schema.Types.ObjectId, ref: "SoundProfile" }],
  meanPitch:    Number
});

export const User = mongoose.model("User", UserSchema);
export const SoundProfile =mongoose.model("SoundProfile", SoundProfileSchema);
export const GlobalSoundArchive =mongoose.model("GlobalSoundArchive", GlobalSoundArchiveSchema);
