// Charge web/particules.wasm, simule 600 pas et relit les positions dans la memoire du module.
const fs = require("fs");
const path = require("path");
const bytes = fs.readFileSync(path.join(__dirname, "..", "web/particules.wasm"));

WebAssembly.instantiate(bytes, {}).then(({ instance }) => {
  const sim = instance.exports;
  if (sim.__wasm_call_ctors) sim.__wasm_call_ctors();
  const [width, height] = [412, 915];
  const count = sim.particle_count() >>> 0;
  const ptr = sim.blood_alloc(count * 16, 16) >>> 0;
  if (!ptr) throw new Error("blood_alloc a echoue");
  sim.init(ptr, count, width, height, 1);
  const first = new Float32Array(sim.memory.buffer, ptr, count * 4).slice();
  const before = sim.memory.buffer.byteLength;
  const times = [];
  for (let i = 0; i < 600; i++) {
    // Un pas sur cent est absurde : dt enorme ou illisible, doigt hors du cadre.
    const odd = i % 100 === 99;
    const dt = odd ? [1e30, Infinity, NaN][i % 3] : 1 / 60;
    const x = odd ? 1e9 : 206 + 150 * Math.cos(i / 40);
    const y = odd ? NaN : 457 + 300 * Math.sin(i / 55);
    const t = process.hrtime.bigint();
    sim.step(ptr, count, dt, width, height, x, y, i % 150 < 100 ? 1 : 0);
    times.push(Number(process.hrtime.bigint() - t) / 1e6);
    const s = new Float32Array(sim.memory.buffer, ptr, count * 4);
    for (let k = 0; k < count * 4; k += 4) {
      const ok = s[k] >= 0 && s[k] <= width && s[k + 1] >= 0 && s[k + 1] <= height &&
        Number.isFinite(s[k + 2]) && Number.isFinite(s[k + 3]);
      if (!ok) throw new Error("particule " + k / 4 + " hors cadre au pas " + i);
    }
  }
  const last = new Float32Array(sim.memory.buffer, ptr, count * 4);
  let moved = 0;
  for (let k = 0; k < count * 4; k += 4) {
    if (Math.hypot(last[k] - first[k], last[k + 1] - first[k + 1]) > 5) moved++;
  }
  const after = sim.memory.buffer.byteLength;
  times.sort((a, b) => a - b);
  console.log("600 pas, " + count + " particules, toutes dans le cadre a chaque pas");
  console.log("deplacees de plus de 5 px : " + moved);
  console.log("memoire du module : " + before + " -> " + after + " octets");
  console.log("pas median " + times[300].toFixed(3) + " ms, p99 " + times[594].toFixed(3) + " ms");
  if (before !== after || moved === 0) process.exit(1);
});
