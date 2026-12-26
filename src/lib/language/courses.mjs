export const courses = {
  kanji: {code:"ja",lang:"ja-JP",name:"Nuốt Kanji",language:"Tiếng Nhật",glyph:"あ",tag:"JLPT N5–N1",words:84,lessons:10,levels:["n5","n4","n3","n2","n1"]},
  hsk: {code:"zh",lang:"zh-CN",name:"Nuốt HSK",language:"Tiếng Trung",glyph:"汉",tag:"HSK 1–6 · 7–9",words:100,lessons:12,levels:["hsk1","hsk2","hsk3","hsk4","hsk5","hsk6","hsk7-9"]},
  topik: {code:"ko",lang:"ko-KR",name:"Nuốt TOPIK",language:"Tiếng Hàn",glyph:"한",tag:"TOPIK 1–6",words:92,lessons:11,levels:["topik1","topik2","topik3","topik4","topik5","topik6"]},
  toeic: {code:"en",lang:"en-US",name:"Nuốt TOEIC",language:"Tiếng Anh",glyph:"En",tag:"A1–C1 · TOEIC L&R",words:50,lessons:5,levels:["a1","a2","b1","b2","c1"]},
};
export const levelName = level => level.startsWith("hsk")?"HSK "+level.slice(3):level.startsWith("topik")?"TOPIK "+level.slice(5):level.toUpperCase();
export const studyTabs = [
  ["home","Học tiếp"],["foundation","Nền tảng"],["words","Từ vựng"],["grammar","Ngữ pháp"],["dictionary","Từ điển"],
  ["writing","Luyện viết"],["audio","Nghe và Shadowing"],["reading","Đọc hiểu"],["exams","Luyện đề"],["notebook","Sổ tay và ôn tập"],["progress","Tiến độ"]
];
