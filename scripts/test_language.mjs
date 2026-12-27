import assert from "node:assert/strict";
import {readFile,readdir} from "node:fs/promises";
import {test} from "node:test";
import {encodeWords,parseWords,searchText,newState,reviewList,schedule,validateBackup,wordKey} from "../src/lib/language/engine.mjs";
import {minAssignment,orderedScore,recognize} from "../src/lib/language/strokes.mjs";
import {courses} from "../src/lib/language/courses.mjs";

test("SRS separates new, due and free modes and updates ease",()=>{
  const now=20000;
  const good=schedule(null,"good",now),easy=schedule(good,"easy",now);
  assert.ok(easy.ease>good.ease);
  const cards={seen:easy,late:{...good,due:0}};
  assert.deepEqual(reviewList(["seen","late","new"],cards,"due",now),["late"]);
  assert.deepEqual(reviewList(["seen","late","new"],cards,"new",now),["new"]);
  assert.deepEqual(reviewList(["seen"],cards,"due",now),[]);
  assert.deepEqual(reviewList(["seen"],cards,"free",now),["seen"]);
  assert.ok(schedule(easy,"again",now).due<easy.due);
});

test("Unicode search and import/export keep Vietnamese, kana, Hangul and Chinese",()=>{
  assert.equal(searchText("Đọc VĂN"),"doc van");
  assert.equal(searchText("nǐ hǎo"),searchText("ni3 hao3"));
  assert.equal(searchText("lǜ"),searchText("lv4"));
  assert.equal(searchText("にほん"),"にほん".normalize("NFKD"));
  assert.equal(searchText("한글"),searchText("한글"));
  const words=[{term:"你好",vi:'chào, "bạn"',reading:"nǐ hǎo",folder:"Nhập môn",note:"dòng 1\ndòng 2"},
    {term:"先生",vi:"thầy cô",reading:"せんせい",folder:"",note:""},
    {term:"학교",vi:"trường học",reading:"hakgyo",folder:"",note:""}];
  assert.deepEqual(parseWords(encodeWords(words,"csv"),"csv"),words);
  assert.deepEqual(parseWords(encodeWords(words,"json"),"json"),words);
  assert.equal(wordKey({...words[0],note:"ghi chú đổi"}),wordKey(words[0]));
  assert.throws(()=>parseWords('term,vi\n"unclosed',"csv"));
});

test("backup validation preserves SRS and strips prototype keys",()=>{
  const state=newState();
  state.review.example=schedule(null,"good",55000);
  state.courses.ok=true;
  const checked=validateBackup(JSON.parse(JSON.stringify({version:1,code:"ja",state})),"ja");
  assert.deepEqual(checked.review.example,state.review.example);
  assert.equal(checked.courses.ok,true);
  assert.throws(()=>validateBackup({version:1,code:"zh",state},"ja"));
  const hostile=JSON.parse('{"version":1,"code":"ja","state":{"notebook":[],"courses":{"__proto__":true,"prototype":true,"ok":true}}}');
  assert.deepEqual(validateBackup(hostile,"ja").courses,{ok:true});
});

test("ordered stroke scoring preserves direction while recognition checks every candidate within two strokes",()=>{
  const h=[[0,0],[10,0]],v=[[5,0],[5,10]],d=[[2,3],[3,5]];
  assert.equal(minAssignment([[8,1],[3,9]]),4);
  assert.ok(orderedScore([[...h].reverse(),v],[h,v])[0]>.35);
  assert.equal(orderedScore([h],[h,v]),null);
  const matches=recognize([v,[...h].reverse()],[
    {glyph:"extra",strokes:[h,v,d,d]},
    {glyph:"excluded",strokes:[h,v,d,d,d]},
    {glyph:"direct",strokes:[h,v]},
    {glyph:"fewer",strokes:[h]},
  ]);
  assert.equal(matches[0].glyph,"direct");
  assert.ok(matches[0].loss<1e-9);
  assert.ok(matches.some(x=>x.glyph==="extra")&&matches.some(x=>x.glyph==="fewer"));
  assert.ok(!matches.some(x=>x.glyph==="excluded"));
});

test("each published course level has real lessons and dictionaries are paginable",async()=>{
  const dir=new URL("../public/language/data/",import.meta.url);
  const get=async name=>JSON.parse(await readFile(new URL(name+".json",dir),"utf8"));
  const allIds=new Set();
  for(const course of Object.values(courses)){
    const catalog=await get(course.code+"-catalog");let words=0,lessons=0;
    for(const level of course.levels){
      assert.ok(catalog[level].length);
      for(const lesson of await get(course.code+"-lesson-"+level)){
        lessons++;words+=lesson.words.length;
        assert.ok(lesson.words.length&&lesson.grammar.length);
        if(lesson.reading)assert.ok(lesson.reading.sentences.every(p=>{
          if(p.length===2)return Boolean(p[0]&&p[1]);
          if(p.length===4)return Boolean(p[0]&&p[1])&&Number.isFinite(p[2])&&Number.isFinite(p[3])&&p[2]>=0&&p[3]>p[2];
          return false;
        }));
        for(const w of lesson.words){
          assert.equal(allIds.has(w.id),false);allIds.add(w.id);
        }
      }
    }
    assert.equal(words,course.words);assert.equal(lessons,course.lessons);
    const dict=await get(course.code+"-dict");
    assert.ok(course.code==="en"?dict.items.length>=dict.items.length&&dict.items.length>=40:dict.items.length>400);
    assert.equal(new Set(dict.items.map(x=>x.g)).size,dict.items.length);
  }
  assert.ok((await get("radicals")).every(r=>r.g&&r.d));
  const files=await readdir(dir);assert.ok(files.length<60);
});

