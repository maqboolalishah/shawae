// Names as pearls: Morse code, round for a dot and long for a dash.
const CODE: Record<string, string> = {
  A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..", J: ".---", K: "-.-", L: ".-..", M: "--",
  N: "-.", O: "---", P: ".--.", Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--..",
  0: "-----", 1: ".----", 2: "..---", 3: "...--", 4: "....-", 5: ".....", 6: "-....", 7: "--...", 8: "---..", 9: "----.", "&": ".-...",
};
export interface Letter { char: string; code: string }
export const toMorse = (text: string): Letter[] => [...text.normalize("NFD").toUpperCase().trim().replace(/\s+/g, " ")].filter((c) => c === " " || CODE[c]).map((char) => ({ char, code: CODE[char] ?? "" }));

// `len` is how much thread a bead takes up, where a round pearl is 1.
export interface Bead { kind: "dot" | "dash" | "seed"; len: number; key: string }
export const SEED = 0.4;
export function spell(text: string): Bead[] {
  const letters = toMorse(text), out: Bead[] = [];
  letters.forEach((l, i) => {
    const seeds = l.char === " " ? 3 : i && letters[i - 1].char !== " " ? 3 : 0;
    for (let k = 0; k < seeds; k++) out.push({ kind: "seed", len: SEED, key: `${i}s${k}` });
    [...l.code].forEach((c, k) => out.push({ kind: c === "." ? "dot" : "dash", len: c === "." ? 1 : 2.16, key: `${i}${l.char}${k}` }));
  });
  return out;
}
