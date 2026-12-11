import fs from 'node:fs';
import path from 'node:path';
import { Chess } from 'chess.js';

const FILES = ['a', 'b', 'c', 'd', 'e'];
const BASE_URL =
  'https://raw.githubusercontent.com/lichess-org/chess-openings/master';

function pgnToMovesSan(pgn) {
  return pgn
    .replace(/\d+\.+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function normalizeEpd(fen) {
  return fen.split(' ').slice(0, 4).join(' ');
}

async function run() {
  const entries = [];
  const bookMap = new Map();
  const startEpd = normalizeEpd(new Chess().fen());

  const addBookEdge = (epd, san) => {
    let set = bookMap.get(epd);
    if (!set) {
      set = new Set();
      bookMap.set(epd, set);
    }
    set.add(san);
  };

  for (const letter of FILES) {
    const url = `${BASE_URL}/${letter}.tsv`;
    console.log(`Fetching ${url}...`);
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Failed to fetch ${url}: ${res.status}`);
    }
    const text = await res.text();
    const lines = text.split(/\r?\n/).slice(1);

    for (const line of lines) {
      if (!line.trim()) continue;
      const parts = line.split('\t');
      if (parts.length < 3) continue;
      const [eco, name, pgn] = parts;
      const movesSan = pgnToMovesSan(pgn);
      if (movesSan.length === 0) continue;

      const chess = new Chess();
      let valid = true;
      let prevEpd = startEpd;
      for (const san of movesSan) {
        try {
          chess.move(san);
          addBookEdge(prevEpd, san);
          prevEpd = normalizeEpd(chess.fen());
        } catch {
          valid = false;
          break;
        }
      }
      if (!valid) continue;

      entries.push({
        e: eco.trim(),
        n: name.trim(),
        m: movesSan,
        f: prevEpd,
      });
    }
  }

  const bookObj = {};
  for (const [epd, set] of bookMap.entries()) {
    bookObj[epd] = Array.from(set);
  }

  const outDir = path.resolve('src/data');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(
    path.join(outDir, 'eco-openings.json'),
    JSON.stringify(entries),
    'utf8'
  );
  fs.writeFileSync(
    path.join(outDir, 'eco-book.json'),
    JSON.stringify(bookObj),
    'utf8'
  );
  console.log(
    `Saved ${entries.length} ECO openings and ${Object.keys(bookObj).length} book positions.`
  );
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
