import type { Hai, JihaiValue } from "./types/hai";
import { constructHai } from "./hai";

const jihaiByDigit: JihaiValue[] = ["ton", "nan", "sya", "pei", "haku", "hatsu", "tyun"];
const kindBySuffix = { m: "manzu", p: "pinzu", s: "souzu" } as const;

// "123m55z" -> 1m 2m 3m haku haku, in written order
export function tiles(notation: string): Hai[] {
  const result: Hai[] = [];
  for (const [, digits, suffix] of notation.matchAll(/(\d+)([mpsz])/g)) {
    for (const digit of digits) {
      const value = Number(digit);
      result.push(
        suffix === "z"
          ? constructHai("jihai", jihaiByDigit[value - 1])
          : constructHai(kindBySuffix[suffix as "m" | "p" | "s"], value),
      );
    }
  }
  return result;
}
