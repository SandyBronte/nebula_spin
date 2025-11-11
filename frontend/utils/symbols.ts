const SYMBOLS = ["🪐", "🌌", "✨", "☄️", "🌙", "⭐", "🛰️", "🚀"];

export function randomTriple(): [string, string, string] {
  const pick = () => SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
  return [pick(), pick(), pick()];
}

export function encodeTriple([a, b, c]: [string, string, string]): number {
  const base = SYMBOLS.length; // 8
  const idx = (s: string) => {
    const i = SYMBOLS.indexOf(s);
    return i >= 0 ? i : 0;
  };
  // base-N 编码：a + b*base + c*base^2
  return idx(a) + idx(b) * base + idx(c) * base * base;
}

export function decodeNumber(n: number): [string, string, string] {
  const base = SYMBOLS.length;
  const a = n % base;
  const b = Math.floor(n / base) % base;
  const c = Math.floor(n / (base * base)) % base;
  return [SYMBOLS[a], SYMBOLS[b], SYMBOLS[c]];
}


