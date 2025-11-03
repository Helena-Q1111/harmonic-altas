function latLonToFreq(lat, lon) {
  const minFreq = 65.41; // C2
  const maxFreq = 2093.0; // C7
  const n = (Math.sin(lat * 0.5) + Math.cos(lon * 0.5) + 2) / 4; // normalize 0-1
  return minFreq + n * (maxFreq - minFreq);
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
