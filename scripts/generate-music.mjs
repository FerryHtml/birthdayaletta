import { mkdirSync, writeFileSync } from "node:fs";

// An original, gently plucked instrumental. No external music or licensing dependency.
const rate = 22050;
const duration = 32;
const samples = new Float64Array(rate * duration);
const chords = [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 67]];
function note(midi, start, length, volume) {
  const frequency = 440 * 2 ** ((midi - 69) / 12);
  for (let i = 0; i < length * rate; i++) {
    const t = i / rate;
    const envelope = (1 - Math.exp(-t * 60)) * Math.exp(-t * 1.7) * Math.min(1, (length - t) * 4);
    const tone = Math.sin(2 * Math.PI * frequency * t) + .22 * Math.sin(2 * Math.PI * frequency * 2 * t) + .06 * Math.sin(2 * Math.PI * frequency * 3 * t);
    samples[(Math.floor(start * rate) + i) % samples.length] += tone * envelope * volume;
  }
}
for (let bar = 0; bar < 8; bar++) {
  const chord = chords[bar % 4];
  const start = bar * 4;
  note(chord[0] - 12, start, 4, .13);
  [0, 1, 2, 3, 2, 1, 3, 2].forEach((degree, index) => note(chord[degree] + (index % 3 === 0 ? 12 : 0), start + index * .5, 2.8, .12));
}
const header = Buffer.alloc(44);
const data = Buffer.alloc(samples.length * 2);
header.write("RIFF", 0); header.writeUInt32LE(36 + data.length, 4); header.write("WAVEfmt ", 8);
header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20); header.writeUInt16LE(1, 22);
header.writeUInt32LE(rate, 24); header.writeUInt32LE(rate * 2, 28); header.writeUInt16LE(2, 32);
header.writeUInt16LE(16, 34); header.write("data", 36); header.writeUInt32LE(data.length, 40);
for (let i = 0; i < samples.length; i++) data.writeInt16LE(Math.round(Math.tanh(samples[i]) * 24000), i * 2);
mkdirSync("public/audio", { recursive: true });
writeFileSync("public/audio/pastel-reverie.wav", Buffer.concat([header, data]));
console.log("Created original 32-second instrumental: public/audio/pastel-reverie.wav");
