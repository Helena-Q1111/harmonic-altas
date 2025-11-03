function latLonToFreq(lat, lon) {
  const minFreq = 65.41;  // C2
  const maxFreq = 2093.0; // C7

  let n = (Math.sin(lat * 0.5) + Math.cos(lon * 0.5) + 2) / 4; // 0–1

  const latFrac = Math.abs(lat % 1);
  const lonFrac = Math.abs(lon % 1);
  const microJitter = (Math.sin(latFrac * 100) + Math.cos(lonFrac * 100)) * 0.02; // ±2%
  n = Math.min(1, Math.max(0, n + microJitter));

  const cMajor = [0, 2, 4, 5, 7, 9, 11]; 
  const steps = 60; // roughly 5 octaves
  const index = Math.floor(n * steps);
  const octave = Math.floor(index / cMajor.length);
  const degree = cMajor[index % cMajor.length];
  const semitone = octave * 12 + degree;

  const freq = 65.41 * Math.pow(2, semitone / 12); // 65.41 = C2
  return Math.min(maxFreq, freq);
}


function weatherCodeToOsc(code) {
  if (code === 1000) return "sine"; // sunny
  if ([1003, 1006, 1009].includes(code)) return "triangle"; // cloudy
  if (code >= 1180 && code <= 1246) return "sawtooth"; // rainy
  if (code >= 1210 && code <= 1264) return "square"; // snowy
  if ([1030, 1135, 1147].includes(code)) return "sine2"; // foggy
  if (code >= 1273 && code <= 1282) return "sawtooth"; // thunder
  return "triangle";
}

function humidityToReverb(humidity) {
  return Math.min(1, humidity / 100 * 0.5); 
}

function hourToFilter(hour) {
  if (hour >= 18 || hour < 6) return 500; // night - lowpass filter
  return 20000;
}

export function buildSoundProfile(weatherData) {
  const { location, time, weather } = weatherData;
  const freq = latLonToFreq(location.lat, location.lon);
  const oscillatorType = weatherCodeToOsc(weather.code);
  const reverb = humidityToReverb(weather.humidity);
  const filterFreq = hourToFilter(time.hourLocal);
  const pan = Math.sin(location.lon / 180 * Math.PI);

  return {
    freq,
    oscillator: { type: oscillatorType },
    reverb,
    filterFreq,
    pan
  };
}
