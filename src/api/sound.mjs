class SoundProfileBuilder {
  constructor() {
    this.baseFreq = 65.41;
    this.scale = [0, 2, 4, 5, 7, 9, 11];
    this.octaveSpan = 20;
    this.totalOctaves = 5;
  }

  latLonToFreq(lat, lon) {
    const { baseFreq, scale, octaveSpan, totalOctaves } = this;
    let lonAbs = (lon + 180) % 360;
    let segment = Math.floor(lonAbs / octaveSpan);
    let inSegment = (lonAbs % octaveSpan) / octaveSpan;
    if (segment % 2 === 1) inSegment = 1 - inSegment;
    let octave = segment % totalOctaves;
    const lonFracStr = Math.abs(lon).toString().split(".")[1] || "0";
    const lonDigits = lonFracStr.slice(0, 6).padEnd(6, "0");
    const lonVal = parseInt(lonDigits) || 0;
    const degreeIndex = lonVal % 7;
    const degree = scale[degreeIndex];
    const jitterCents = Math.sin(lat * 10) * 10; 

    octave += 2;
    if (octave > totalOctaves) octave = totalOctaves;
    const semitone = octave * 12 + degree;
    const freq = baseFreq * Math.pow(2, (semitone * 100 + jitterCents) / 1200);
    return Math.min(2093.0, Math.max(baseFreq, freq));
  }

  weatherCodeToOsc(code) {
    if (code === 1000) return "fatsine";
    if ([1003, 1006, 1009].includes(code)) return "fattriangle";
    if (code >= 1180 && code <= 1246) return "fatsawtooth";
    if (code >= 1210 && code <= 1264) return "pulse";
    if ([1030, 1135, 1147].includes(code)) return "fmsine";
    if (code >= 1273 && code <= 1282) return "fatsawtooth";
    return "fattriangle";
  }

  humidityToReverb(humidity) {
    return Math.min(1, (humidity / 100) * 0.5);
  }

  hourToFilter(hour) {
    if (hour >= 18 || hour < 6) return 500;
    return 20000;
  }

  build(weatherData) {
    const { location, time, weather } = weatherData;

    return {
      freq: this.latLonToFreq(location.lat, location.lon),
      oscillator: { type: this.weatherCodeToOsc(weather.code) },
      reverb: this.humidityToReverb(weather.humidity),
      filterFreq: this.hourToFilter(time.hourLocal),
      pan: 0
    };
  }
}
const builder = new SoundProfileBuilder();

export function buildSoundProfile(weatherData) {
  return builder.build(weatherData);
}
