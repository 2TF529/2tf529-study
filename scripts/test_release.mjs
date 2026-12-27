import {test} from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import {readFile} from "node:fs/promises";
import {evaluate,convertBase,nPr,nCr,binomialPMF} from "../src/lib/calculator/engine.mjs";

test("calculator rejects invalid calls and stops at numeric overflow",()=>{
  for(const expr of ["sin(30,1)","gcd(1)","log(2,4,8)","tan(90)","1/0","sqrt(-1)","171!"]) assert.throws(()=>evaluate(expr));
  assert.throws(()=>nCr(1e10,5e9));
  assert.throws(()=>nPr(1e10,5e9));
  assert.ok(Number.isFinite(nCr(1024,512)));
  assert.equal(nPr(5,2),20);
  assert.equal(evaluate("log(2,8)"),3);
  assert.equal(evaluate("max(3,5,4)"),5);
  assert.equal(evaluate("-2^2"),-4);
  assert.equal(evaluate("2^3^2"),512);
  assert.equal(convertBase(0,10,2),"0");
  assert.equal(convertBase("-FF",16,10),"-255");
  assert.equal(binomialPMF(4,2,0.5),0.375);
});
test("ambiguous or incomplete answer keys stay outside the score denominator",async()=>{
  const src=await readFile(new URL("../public/js/exam.js",import.meta.url),"utf8");
  const ctx=vm.createContext({});
  vm.runInContext(src.slice(0,src.lastIndexOf("init();")),ctx);
  const single={type:"single",options:["A. a","B. b","A. c","B. d"],answer:"C"};
  assert.equal(ctx.hasQuestionAnswer(single),false);
  assert.equal(ctx.hasQuestionAnswer({...single,answer:"A"}),false);
  assert.equal(ctx.hasQuestionAnswer({...single,options:["A. a","B. b","C. c"]}),true);
  const tf={type:"true_false",statements:["x","y"],answer:["D",null]};
  assert.equal(ctx.hasQuestionAnswer(tf),false);
  assert.equal(ctx.hasQuestionAnswer({...tf,answer:["D","S"]}),true);
});

test("exam image routing is restricted to the known asset origins",async()=>{
  const src=await readFile(new URL("../public/js/exam.js",import.meta.url),"utf8");
  const ctx=vm.createContext({URL,document:{baseURI:"https://local.test/thi"}});
  vm.runInContext(src.slice(0,src.lastIndexOf("init();")),ctx);
  const cdn="https://cdn.jsdelivr.net/gh/2TF529/2tf529-assets@main/";
  assert.match(ctx.examImageSource(cdn+"l9/toan/a.webp"),/^https:\/\/raw\.githubusercontent\.com\/2TF529\/2tf529-assets\/[0-9a-f]{40}\/l9\/toan\/a\.webp$/);
  assert.equal(ctx.examImageSource(cdn+"l12/tong-hop/hsa/assets/set/a.webp"),"/assets/hsa/set/a.webp");
  assert.equal(ctx.examImageSource("other.webp"),"other.webp");
});
