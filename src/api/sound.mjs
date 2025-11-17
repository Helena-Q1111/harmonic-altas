function latLonToFreq(lat, lon) {
  const baseFreq = 65.41;
  const scale = [0, 2, 4, 5, 7, 9, 11];
  const octaveSpan = 20;
  const totalOctaves = 5;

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




function weatherCodeToOsc(code) {
  if (code === 1000) return "fatsine"; // sunny
  if ([1003, 1006, 1009].includes(code))
    return "fattriangle"; // cloudy
  if (code >= 1180 && code <= 1246)
    return "fatsawtooth"; // rainy
  if (code >= 1210 && code <= 1264)
    return "pulse"; // snowy
  if ([1030, 1135, 1147].includes(code))
    return "fmsine"; // foggy
  if (code >= 1273 && code <= 1282)
    return "fatsawtooth"; // thunder
  return "fattriangle";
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
  const pan = 0.5;

  return {
    freq,
    oscillator: { type: oscillatorType },
    reverb,
    filterFreq,
    pan
  };
}
