// Small, dependency-free CSV helpers. Handles quoted fields, commas/semicolons/tabs
// (Excel in some regions saves with semicolons; pasting from a spreadsheet gives tabs),
// Windows line endings and a byte-order mark.

export type Delimiter = "," | ";" | "\t";

/** Pick the delimiter that splits the first few lines most consistently. */
export function detectDelimiter(text: string): Delimiter {
  const sample = text.replace(/^﻿/, "").split(/\r?\n/).filter((l) => l.trim()).slice(0, 5);
  const candidates: Delimiter[] = ["\t", ";", ","];
  let best: Delimiter = ",";
  let bestScore = 0;
  for (const d of candidates) {
    const counts = sample.map((l) => splitLine(l, d).length);
    const min = Math.min(...counts);
    if (min > 1 && min > bestScore) {
      best = d;
      bestScore = min;
    }
  }
  return best;
}

function splitLine(line: string, d: Delimiter): string[] {
  return parseCsv(line, d)[0] ?? [];
}

/** Parse CSV text into rows of cells. Empty lines are dropped. */
export function parseCsv(input: string, delimiter?: Delimiter): string[][] {
  const text = input.replace(/^﻿/, "");
  const d = delimiter ?? detectDelimiter(text);
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          quoted = false;
        }
      } else {
        cell += ch;
      }
      continue;
    }
    if (ch === '"' && cell.trim() === "") {
      quoted = true;
      cell = "";
    } else if (ch === d) {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      if (row.some((c) => c.trim() !== "")) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }
  row.push(cell);
  if (row.some((c) => c.trim() !== "")) rows.push(row);
  return rows.map((r) => r.map((c) => c.trim()));
}

/** Turn rows into CSV text. Neutralises values that spreadsheet apps would run as formulas. */
export function toCsv(rows: (string | number | null | undefined)[][]): string {
  const cell = (v: string | number | null | undefined) => {
    let s = v === null || v === undefined ? "" : String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return "﻿" + rows.map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";
}
