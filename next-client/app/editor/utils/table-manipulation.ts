import { isFormulaCell } from "./formula/addressing";
import { appT } from "@/app/i18n/app-translator";
import { type ReferenceShift, shiftFormulaReferences } from "./formula/shift-references";
import type { TableData } from "./tableParser";
import { serializeTable } from "./tableSerializer";

function parseRow(line: string): string[] {
  // Split on unescaped pipes only; `\|` stays inside its cell.
  const parts = line.split(/(?<!\\)\|/);
  // Drop first and last (empty strings from leading/trailing |)
  return parts.slice(1, parts.length - 1).map((c) => c.trim());
}

function isSeparatorRow(line: string): boolean {
  return /^\s*\|[\s:|-]+\|\s*$/.test(line);
}

function serializeRow(cells: string[]): string {
  const padded = cells.map((c) => ` ${c.padEnd(Math.max(c.length, 6), " ")} `);
  return `|${padded.join("|")}|`;
}

function serializeSeparator(cells: string[]): string {
  const padded = cells.map((c) => ` ${c.padEnd(Math.max(c.length, 8), "-")} `);
  return `|${padded.join("|")}|`;
}

export function addRow(lines: string[], tableEnd: number): string[] {
  // Determine column count from the last data row in the table
  const lastDataLine = lines[tableEnd];
  const cols = parseRow(lastDataLine).length;
  const newRow = serializeRow(Array(cols).fill(""));
  const result = [...lines];
  result.splice(tableEnd + 1, 0, newRow);
  return result;
}

// Insert an empty row immediately after `insertAfterLineIdx` in the full
// lines array. Column count is inferred from the referenced line.
export function insertRowAt(lines: string[], insertAfterLineIdx: number): string[] {
  const refLine = lines[insertAfterLineIdx];
  const cols = parseRow(refLine).length;
  const newRow = serializeRow(Array(cols).fill(""));
  const result = [...lines];
  result.splice(insertAfterLineIdx + 1, 0, newRow);
  return result;
}

// Insert an empty column immediately after `colIdx` (0-based) in every row
// of the table spanning `tableStart..tableEnd`.
export function insertColumnAt(
  lines: string[],
  colIdx: number,
  tableStart: number,
  tableEnd: number,
): string[] {
  const result = [...lines];
  for (let i = tableStart; i <= tableEnd; i++) {
    const isSep = isSeparatorRow(result[i]);
    const cells = parseRow(result[i]);
    cells.splice(colIdx + 1, 0, isSep ? " -------- " : "");
    result[i] = isSep ? serializeSeparator(cells) : serializeRow(cells);
  }
  return result;
}

export function addColumn(lines: string[], tableStart: number, tableEnd: number): string[] {
  const result = [...lines];
  for (let i = tableStart; i <= tableEnd; i++) {
    if (isSeparatorRow(result[i])) {
      result[i] = result[i].replace(/\|\s*$/, "| -------- |");
    } else {
      result[i] = result[i].replace(/\|\s*$/, "|          |");
    }
  }
  return result;
}

export function removeRow(lines: string[], lineIdx: number, tableStart: number): string[] {
  // Protect header row and separator row
  if (lineIdx === tableStart || lineIdx === tableStart + 1) return lines;
  const result = [...lines];
  result.splice(lineIdx, 1);
  return result;
}

export function removeColumn(
  lines: string[],
  colIdx: number,
  tableStart: number,
  tableEnd: number,
): string[] {
  const result = [...lines];
  for (let i = tableStart; i <= tableEnd; i++) {
    const isSep = isSeparatorRow(result[i]);
    const cells = parseRow(result[i]);
    if (colIdx < 0 || colIdx >= cells.length) continue;
    cells.splice(colIdx, 1);
    result[i] = isSep ? serializeSeparator(cells) : serializeRow(cells);
  }
  return result;
}

// Rewrites every formula cell in `tableStart..tableEnd` for a row/column
// insert or delete (see shift-references.ts). Only the formula text inside
// each cell changes; pipes, padding and indentation stay as they were.
export function shiftTableFormulas(
  lines: string[],
  tableStart: number,
  tableEnd: number,
  shift: ReferenceShift,
): string[] {
  const result = [...lines];
  for (let i = tableStart; i <= tableEnd; i++) {
    if (isSeparatorRow(result[i])) continue;
    const parts = result[i].split(/(?<!\\)\|/);
    for (let p = 1; p < parts.length - 1; p++) {
      const cell = parts[p].trim();
      if (!isFormulaCell(cell)) continue;
      const shifted = shiftFormulaReferences(cell, shift);
      parts[p] = parts[p].replace(cell, () => shifted);
    }
    result[i] = parts.join("|");
  }
  return result;
}

// shiftTableFormulas for parsed table data (moves and sorts work on it).
export function shiftDataFormulas(data: TableData, shift: ReferenceShift): TableData {
  const shiftCell = (cell: string) => (isFormulaCell(cell) ? shiftFormulaReferences(cell, shift) : cell);
  return { ...data, headers: data.headers.map(shiftCell), rows: data.rows.map((row) => row.map(shiftCell)) };
}

type Alignment = "none" | "left" | "center" | "right";

function detectAlignment(cell: string): Alignment {
  const t = cell.trim();
  if (t.startsWith(":") && t.endsWith(":")) return "center";
  if (t.endsWith(":")) return "right";
  if (t.startsWith(":")) return "left";
  return "none";
}

function nextAlignment(current: Alignment): Alignment {
  const cycle: Alignment[] = ["none", "left", "center", "right"];
  const idx = cycle.indexOf(current);
  return cycle[(idx + 1) % cycle.length];
}

function alignmentToSeparator(alignment: Alignment): string {
  switch (alignment) {
    case "left":   return ":-------";
    case "center": return ":------:";
    case "right":  return "-------:";
    default:       return "--------";
  }
}

export function cycleAlignment(
  lines: string[],
  colIdx: number,
  tableStart: number,
): { lines: string[]; newAlignment: Alignment } {
  const result = [...lines];
  const sepIdx = tableStart + 1;
  const cells = parseRow(result[sepIdx]);
  if (colIdx < 0 || colIdx >= cells.length) return { lines: result, newAlignment: "none" };

  const current = detectAlignment(cells[colIdx]);
  const next = nextAlignment(current);
  cells[colIdx] = alignmentToSeparator(next);
  result[sepIdx] = serializeSeparator(cells);
  return { lines: result, newAlignment: next };
}

export function getColumnAlignment(lines: string[], colIdx: number, tableStart: number): Alignment {
  const sepIdx = tableStart + 1;
  if (sepIdx >= lines.length) return "none";
  const cells = parseRow(lines[sepIdx]);
  if (colIdx < 0 || colIdx >= cells.length) return "none";
  return detectAlignment(cells[colIdx]);
}

function escapeCSVCell(cell: string): string {
  if (cell.includes(",") || cell.includes('"') || cell.includes("\n")) {
    return `"${cell.replace(/"/g, '""')}"`;
  }
  return cell;
}

export function tableToCSV(lines: string[], tableStart: number, tableEnd: number): string {
  const rows: string[] = [];
  for (let i = tableStart; i <= tableEnd; i++) {
    if (isSeparatorRow(lines[i])) continue;
    const cells = parseRow(lines[i]).map(escapeCSVCell);
    rows.push(cells.join(","));
  }
  return rows.join("\n");
}

// Splits one CSV/TSV line into cells, honoring double-quoted fields (with
// "" as an escaped quote) so a delimiter or newline inside quotes doesn't
// split the field — mirrors what escapeCSVCell produces on the way out.
function splitDelimitedLine(line: string, delimiter: string): string[] {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (inQuotes) {
      if (char === '"') {
        if (line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        current += char;
      }
    } else if (char === '"' && current === "") {
      inQuotes = true;
    } else if (char === delimiter) {
      cells.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  cells.push(current);
  return cells;
}

// Detects whether pasted text is shaped like tabular data worth offering to
// convert: at least two lines, sharing a delimiter (tab takes priority since
// that's what spreadsheet apps put on the clipboard; comma is the plain-CSV
// fallback) that appears a consistent number of times per line. Returns null
// for anything that doesn't clearly qualify, so ambiguous prose is left alone.
export function detectDelimitedTable(text: string): "\t" | "," | null {
  const lines = text.replace(/\r\n/g, "\n").split("\n").filter((l) => l.length > 0);
  if (lines.length < 2) return null;

  for (const delimiter of ["\t", ","] as const) {
    const counts = lines.map((l) => splitDelimitedLine(l, delimiter).length);
    if (counts[0] > 1 && counts.every((c) => c === counts[0])) {
      return delimiter;
    }
  }
  return null;
}

// Converts delimited text (as detected by detectDelimitedTable) into a
// Markdown table, treating the first row as the header.
export function delimitedTextToMarkdownTable(text: string, delimiter: "\t" | ","): string {
  const lines = text.replace(/\r\n/g, "\n").split("\n").filter((l) => l.length > 0);
  const rows = lines.map((l) => splitDelimitedLine(l, delimiter).map((c) => c.trim()));
  const colCount = rows[0].length;

  const out = [serializeRow(rows[0])];
  out.push(serializeSeparator(Array(colCount).fill("")));
  for (let i = 1; i < rows.length; i++) {
    const cells = rows[i].length === colCount ? rows[i] : [...rows[i], ...Array(colCount - rows[i].length).fill("")].slice(0, colCount);
    out.push(serializeRow(cells));
  }
  return out.join("\n");
}

// Swaps data row `rowIdx` with its neighbour in `direction`; null when the
// neighbour doesn't exist.
export function moveTableRow(data: TableData, rowIdx: number, direction: 1 | -1): TableData | null {
  const target = rowIdx + direction;
  if (rowIdx < 0 || rowIdx >= data.rows.length || target < 0 || target >= data.rows.length) return null;
  const rows = [...data.rows];
  [rows[rowIdx], rows[target]] = [rows[target], rows[rowIdx]];
  return { ...data, rows };
}

// Swaps column `colIdx` (header, alignment and every row's cell) with its
// neighbour in `direction`; null when the neighbour doesn't exist.
export function moveTableColumn(data: TableData, colIdx: number, direction: 1 | -1): TableData | null {
  const target = colIdx + direction;
  const colCount = data.headers.length;
  if (colIdx < 0 || colIdx >= colCount || target < 0 || target >= colCount) return null;
  const swap = <T>(items: T[]) => {
    const next = [...items];
    [next[colIdx], next[target]] = [next[target], next[colIdx]];
    return next;
  };
  return {
    headers: swap(data.headers),
    alignments: swap(data.alignments),
    rows: data.rows.map(swap),
  };
}

// One object per data row keyed by header. Blank headers become
// "Column N" and duplicates get a numeric suffix so no value is lost.
export function tableToJSON(data: TableData): string {
  const seen = new Map<string, number>();
  const keys = data.headers.map((header, i) => {
    const base = header.replace(/\\\|/g, "|").trim() || `Column ${i + 1}`;
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    return count === 0 ? base : `${base} ${count + 1}`;
  });
  const records = data.rows.map((row) =>
    Object.fromEntries(keys.map((key, i) => [key, (row[i] ?? "").replace(/\\\|/g, "|")])),
  );
  return JSON.stringify(records, null, 2);
}

// Splits clipboard text copied from a spreadsheet (TSV) or CSV into a grid
// of cell values, honoring quoted fields.
export function parseDelimitedText(text: string, delimiter: "\t" | ","): string[][] {
  return text
    .replace(/\r\n/g, "\n")
    .split("\n")
    .filter((line) => line.length > 0)
    .map((line) => splitDelimitedLine(line, delimiter));
}

// An empty table: `Header 1…cols` over `rows` blank rows (both at least 1).
export function createEmptyTable(cols: number, rows: number): string {
  const colCount = Math.max(1, Math.floor(cols));
  const rowCount = Math.max(1, Math.floor(rows));
  return serializeTable({
    headers: Array.from({ length: colCount }, (_, i) => appT("editor")("cm.tableHeader", { n: i + 1 })),
    rows: Array.from({ length: rowCount }, () => Array<string>(colCount).fill("")),
    alignments: Array(colCount).fill("left"),
  });
}
