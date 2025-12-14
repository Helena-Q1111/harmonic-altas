class SoundProfileBuilder {
  constructor() {
    this.baseFreq = 65.41;
    this.scale = [0, 2, 4, 5, 7, 9, 11];
    this.octaveSpan = 20;
    this.totalOctaves = 5;
  }

  latLonToFreq(lat, lon) {
    const { baseFreq, scale, totalOctaves } = this;

    const unit = 1e-5;

    // ----- 经度：只决定音名（scale 中的 0..6），采用三角波对称规律 -----
    // 归一化到 [0,360)
    const lonNorm = ((lon + 180) % 360 + 360) % 360;
    const lonUnits = Math.floor(lonNorm / unit);
    const degreeCycle = scale.length; // 7
    let lonPos = lonUnits % (2 * degreeCycle);
    if (lonPos > degreeCycle) lonPos = 2 * degreeCycle - lonPos; // 三角：0..6..0
    const degreeIndex = Math.max(0, Math.min(degreeCycle - 1, lonPos)); // 0..6
    const degree = scale[degreeIndex];

    // ----- 纬度：只决定八度（每 unit 对应 1 八度），采用三角波并以纬度符号决定方向 -----
    const latClamped = Math.max(-90, Math.min(90, lat));
    const latAbs = Math.abs(latClamped);
    const latUnits = Math.floor(latAbs / unit);
    const latHalfCycle = Math.floor(90 / unit);
    let latPos = latUnits % (2 * latHalfCycle);
    if (latPos > latHalfCycle) latPos = 2 * latHalfCycle - latPos; // 三角：0..half..0
    // 中心化并四舍五入为整八度偏移
    const latCentered = latPos - latHalfCycle / 2;
    let octavesFromLat = Math.round(latCentered);
    octavesFromLat = (latClamped >= 0) ? octavesFromLat : -octavesFromLat;

    // 限制八度范围，防止频率极端（可按需调整上限）
    const maxOctaveLimit = Math.max(0, totalOctaves);
    octavesFromLat = Math.max(-maxOctaveLimit, Math.min(maxOctaveLimit, octavesFromLat));

    // 基础八度偏移（保持与原逻辑相近的基准）
    const baseOctave = 2;
    let finalOctave = baseOctave + octavesFromLat;
    if (finalOctave < 0) finalOctave = 0;
    if (finalOctave > totalOctaves) finalOctave = totalOctaves;

    // 计算半音并转换为频率（经度只改变 degree，不改变 octave）
    const semitone = finalOctave * 12 + degree;
    const freq = baseFreq * Math.pow(2, semitone / 12);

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
