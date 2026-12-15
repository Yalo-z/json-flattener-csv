// Fastest Nested JSON Flattener to Dotted CSV (Node.js 22, stdlib only).
//
// Grading: read the single /input/<id>.in, write /output/<id>.out.
// Local fallback (no /input file): stdin -> stdout, for the sample.
//
// Shape of the work: JSON.parse once (C-speed, handles every escape),
// then one iterative flatten per row into [column, cell] pairs while a
// Set collects the columns. Columns sort with JavaScript's default
// string order (UTF-16 code units, whole names) exactly as the brief
// pins it. Each row is then laid into a pre-filled array by column
// index -- a Map, so "__proto__" and "constructor" are ordinary names,
// and a dotted key lands in the same column as the nested path.
// Cells: strings as decoded, numbers/booleans via String() (the same
// spelling JSON.stringify gives: 1e+21, 1e-7, -2.5), arrays compact
// JSON.stringify, null and missing both empty, empty objects nameless.
// CSV quoting only where a field holds , " LF or CR, quotes doubled.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';

let text;
let outPath = null;
try {
  for (const name of readdirSync('/input')) {
    if (name.endsWith('.in')) {
      text = readFileSync('/input/' + name, 'utf8');
      outPath = '/output/' + name.slice(0, -3) + '.out';
      break;
    }
  }
} catch {
  // No /input directory: stdin fallback below.
}
if (text === undefined) text = readFileSync(0, 'utf8');

const rows = JSON.parse(text);
const columns = new Set();
const flatRows = new Array(rows.length);

// Iterative flatten with an explicit stack (nesting reaches 32 deep,
// and recursion would pay a call per object). Stack entries are
// [object, prefix]; children push in reverse so pairs stay in the
// input's field order, though only the column set depends on it.
for (let r = 0; r < rows.length; r++) {
  const pairs = [];
  const stack = [[rows[r], '']];
  while (stack.length > 0) {
    const [obj, prefix] = stack.pop();
    const keys = Object.keys(obj);
    for (let i = keys.length - 1; i >= 0; i--) {
      const key = keys[i];
      const value = obj[key];
      const name = prefix === '' ? key : prefix + '.' + key;
      if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
        stack.push([value, name]);
      } else {
        columns.add(name);
        let cell;
        if (value === null) cell = '';
        else if (typeof value === 'string') cell = value;
        else if (Array.isArray(value)) cell = JSON.stringify(value);
        else cell = String(value); // number or boolean
        pairs.push(name, cell);
      }
    }
  }
  flatRows[r] = pairs;
}

const header = [...columns].sort();
const index = new Map();
for (let i = 0; i < header.length; i++) index.set(header[i], i);

function quote(field) {
  if (
    field.indexOf(',') === -1 &&
    field.indexOf('"') === -1 &&
    field.indexOf('\n') === -1 &&
    field.indexOf('\r') === -1
  ) {
    return field;
  }
  // Most quoted fields hold a comma or newline, not a quote: skip the
  // replace scan for those.
  return field.indexOf('"') === -1
    ? '"' + field + '"'
    : '"' + field.replaceAll('"', '""') + '"';
}

const lines = new Array(rows.length + 1);
lines[0] = header.map(quote).join(',');
const width = header.length;
for (let r = 0; r < rows.length; r++) {
  const cells = new Array(width).fill('');
  const pairs = flatRows[r];
  for (let i = 0; i < pairs.length; i += 2) {
    cells[index.get(pairs[i])] = quote(pairs[i + 1]);
  }
  lines[r + 1] = cells.join(',');
}
// Empty input [] is one empty header line; [{}] is header + one row,
// each line LF-terminated, the last included.
const out = lines.join('\n') + '\n';

if (outPath === null) {
  process.stdout.write(out);
} else {
  mkdirSync('/output', { recursive: true });
  writeFileSync(outPath, out);
}
