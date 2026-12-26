import assert from "node:assert/strict";
import {test} from "node:test";
import {createGraph,loadPlane} from "../src/lib/math-space/construction.mjs";

test("moving A updates barycentric points and only their descendants",()=>{
  const g=createGraph();
  const a=g.add("point",[],[0,0]),b=g.add("point",[],[6,0]),c=g.add("point",[],[0,6]);
  const midpoint=g.add("midpoint",[a,b]),independent=g.add("segment",[b,c]);
  const d=g.add("barycentric",[a,b,c],[1,1,1]),e=g.add("midpoint",[d,midpoint]);
  const before=g.values.get(independent);
  assert.deepEqual(g.values.get(d).p,[2,2]);
  assert.equal(g.move(a,[-3,3]),true);
  assert.deepEqual(g.values.get(d).p,[1,3]);
  assert.deepEqual(g.values.get(midpoint).p,[1.5,1.5]);
  assert.deepEqual(g.values.get(e).p,[1.25,2.25]);
  assert.equal(g.evaluated,4);
  assert.equal(g.values.get(independent),before);
  assert.equal(g.move(d,[5,5]),false);
});

test("parallel and perpendicular constructions stay valid through changes",()=>{
  const g=createGraph();
  const a=g.add("point",[],[0,0]),b=g.add("point",[],[4,0]),c=g.add("point",[],[0,3]);
  const ab=g.add("line",[a,b]),parallel=g.add("parallel",[ab,c]),perp=g.add("perpendicular",[ab,c]);
  const p=g.add("intersection",[ab,perp],[0]),missing=g.add("intersection",[ab,parallel],[0]);
  assert.deepEqual(g.values.get(p).p,[0,0]);
  g.move(b,[3,3]);
  assert.deepEqual(g.values.get(p).p,[1.5,1.5]);
  assert.equal(g.values.get(missing),null);
  g.move(b,[0,0]);
  assert.equal(g.values.get(ab),null);
  assert.equal(g.values.get(p),null);
  g.move(b,[3,3]);assert.deepEqual(g.values.get(p).p,[1.5,1.5]);
});

test("triangle circles, angle bisector, area and undefined cases",()=>{
  const g=createGraph();
  const a=g.add("point",[],[0,0]),b=g.add("point",[],[4,0]),c=g.add("point",[],[0,4]);
  const d=g.add("circle3",[a,b,c]), bi=g.add("bisector",[b,a,c]);
  const poly=g.add("polygon",[a,b,c]), area=g.add("area",[poly]);
  const zero=g.add("barycentric",[a,b,c],[1,-1,0]);
  assert.deepEqual(g.values.get(d).c,[2,2]);
  assert.equal(g.values.get(bi).d[0],g.values.get(bi).d[1]);
  assert.equal(g.values.get(area).text,"8 đv²");
  assert.equal(g.values.get(zero),null);
  g.move(c,[2,0]);assert.equal(g.values.get(d),null);assert.equal(g.values.get(area),null);
});

test("JSON preserves IDs, restores dependencies, rejects cycles and opens version 1 drawings",()=>{
  const old={version:1,mode:"plane",points:[[0,0],[2,0]],edges:[[0,1]],circles:[]};
  const g=loadPlane(old);
  const middle=g.add("midpoint",["g1","g2"]),snapshot=g.snapshot();
  g.move("g1",[0,2]);assert.deepEqual(g.values.get(middle).p,[1,1]);
  const restored=loadPlane(JSON.parse(JSON.stringify({version:2,mode:"plane",objects:snapshot})));
  assert.deepEqual(restored.snapshot(),snapshot);
  assert.deepEqual(restored.values.get(middle).p,[1,0]);
  restored.remove("g1");assert.equal(restored.nodes.has(middle),false);
  assert.throws(()=>createGraph([{id:"g1",kind:"midpoint",name:"A",deps:["g1","g2"]}]));
  assert.throws(()=>loadPlane({version:2,mode:"plane"}));
});
