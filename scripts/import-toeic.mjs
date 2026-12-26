// scripts/import-toeic.mjs — CLI importer mở rộng kho bài học Nuốt TOEIC từ CSV/JSON hợp pháp
// Dùng: node scripts/import-toeic.mjs --vocab path.csv --level b1 --lesson b1-office --title "Office Ops"
import fs from "node:fs";
import path from "node:path";

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, cur, i, arr) => {
    if (cur.startsWith("--") && arr[i + 1] && !arr[i + 1].startsWith("--")) acc.push([cur.slice(2), arr[i + 1]]);
    return acc;
  }, [])
);

const dataDir = path.resolve(args.out || "public/language/data");
const level = (args.level || "b1").toLowerCase();
if (!["a1", "a2", "b1", "b2", "c1"].includes(level)) {
  console.error("Invalid --level (expected a1|a2|b1|b2|c1)");
  process.exit(1);
}

function parseCSV(text) {
  const rows = [];
  let row = [], field = "", quoted = false;
  text = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"') {
      if (quoted && text[i + 1] === '"') { field += '"'; i++; }
      else if (quoted || !field) quoted = !quoted;
      else field += ch;
    } else if (!quoted && (ch === "," || ch === "\n" || ch === "\r")) {
      row.push(field.trim()); field = "";
      if (ch !== ",") {
        if (ch === "\r" && text[i + 1] === "\n") i++;
        if (row.some(Boolean)) rows.push(row);
        row = [];
      }
    } else field += ch;
  }
  if (field || row.length) { row.push(field.trim()); rows.push(row); }
  const headers = rows.shift()?.map(h => h.toLowerCase()) || [];
  return rows.map(r => Object.fromEntries(headers.map((h, i) => [h, r[i] || ""])));
}

function loadRecords(filePath) {
  const raw = fs.readFileSync(filePath, "utf8");
  if (filePath.endsWith(".json")) {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : (parsed.items || []);
  }
  return parseCSV(raw);
}

const lessonFile = path.join(dataDir, `en-lesson-${level}.json`);
const lessons = fs.existsSync(lessonFile) ? JSON.parse(fs.readFileSync(lessonFile, "utf8")) : [];
const lessonId = args.lesson || `${level}-imported-01`;
let lesson = lessons.find(l => l.id === lessonId);
if (!lesson) {
  lesson = {
    id: lessonId,
    title: args.title || `Bài nhập ${level.toUpperCase()}`,
    words: [],
    grammar: [],
    reading: null
  };
  lessons.push(lesson);
}

let addedWords = 0, addedGrammar = 0, addedSegs = 0;

if (args.vocab) {
  const seen = new Set(lesson.words.map(w => w.term.toLowerCase()));
  for (const r of loadRecords(args.vocab)) {
    const term = r.term || r.word || "";
    const vi = r.vi || r.meaning || "";
    if (!term || !vi || seen.has(term.toLowerCase())) continue;
    seen.add(term.toLowerCase());
    lesson.words.push({
      id: `en:${lessonId}:${lesson.words.length + 1}`,
      term,
      reading: r.reading || r.ipa || "",
      pos: r.pos || "",
      vi,
      collocation: r.collocation || "",
      example: r.example || "",
      exampleVi: r.example_vi || r.exampleVi || ""
    });
    addedWords++;
  }
}

if (args.grammar) {
  const seen = new Set(lesson.grammar.map(g => g.pattern.toLowerCase()));
  for (const r of loadRecords(args.grammar)) {
    const pattern = r.pattern || r.structure || "";
    if (!pattern || seen.has(pattern.toLowerCase())) continue;
    seen.add(pattern.toLowerCase());
    lesson.grammar.push({
      pattern,
      usage: r.usage || r.definition || "",
      commonError: r.commonError || r.note || "",
      example: r.example || "",
      vi: r.vi || r.short_meaning || "",
      prompt: r.prompt || `Chọn cách dùng đúng của "${pattern}"`,
      choices: Array.isArray(r.choices) ? r.choices : [r.vi || "Đáp án đúng", "Sai cấu trúc", "Không phù hợp ngữ cảnh"],
      answer: r.answer || r.vi || "Đáp án đúng"
    });
    addedGrammar++;
  }
}

if (args.shadowing) {
  const segs = loadRecords(args.shadowing)
    .filter(r => r.text_en || r.en)
    .map(r => [r.text_en || r.en, r.text_vi || r.vi || "", Number(r.start_ms || 0), Number(r.end_ms || 0)]);
  if (segs.length) {
    lesson.reading = lesson.reading || { title: args.title || "Shadowing", sentences: [], prompt: "", choices: [], answer: "" };
    lesson.reading.sentences.push(...segs);
    addedSegs += segs.length;
  }
}

fs.mkdirSync(dataDir, { recursive: true });
fs.writeFileSync(lessonFile, JSON.stringify(lessons, null, 2) + "\n", "utf8");

// Update catalog counts accurately
const catFile = path.join(dataDir, "en-catalog.json");
const catalog = fs.existsSync(catFile) ? JSON.parse(fs.readFileSync(catFile, "utf8")) : {};
catalog[level] = lessons.map(l => ({
  id: l.id,
  title: l.title,
  words: l.words.length,
  grammar: l.grammar.length,
  reading: Boolean(l.reading?.sentences?.length)
}));
fs.writeFileSync(catFile, JSON.stringify(catalog, null, 2) + "\n", "utf8");

console.log(`Imported into ${lessonFile}: +${addedWords} words, +${addedGrammar} grammar, +${addedSegs} shadowing segments.`);
