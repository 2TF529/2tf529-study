import assert from "node:assert/strict";
import {test} from "node:test";
import {planeIntersection,planeSection,planeThrough,preset,readDrawing,solidVolume} from "../src/lib/math-space/geometry.mjs";
import {approximateZeros,normalizeExpression,parseExpression} from "../src/lib/math-space/algebra.mjs";

test("solid volume, oblique cuts and intersections use 3D coordinates",()=>{
  const cube=preset("cube");
  assert.equal(solidVolume(cube.points,cube.faces),64);
  assert.equal(solidVolume(cube.points,cube.faces.slice(1)),null);
  const cut=planeThrough([0,0,0],[1,0,1],[0,1,1]);
  const poly=planeSection(cube.points,cube.edges,cut.normal,cut.offset);
  assert.equal(poly.length,6);
  assert.ok(poly.every(([x,y,z])=>Math.abs(x+y-z)<1e-8));
  const horizontal=planeThrough([0,0,1],[2,0,1],[0,2,1]);
  const line=planeIntersection(cut,horizontal);
  assert.ok(Math.abs(line.p[2]-1)<1e-8&&Math.abs(line.p[0]+line.p[1]-1)<1e-8);
  assert.equal(planeIntersection(cut,cut),null);
  assert.equal(planeThrough([0,0,0],[1,1,1],[2,2,2]),null);
  for(const k of ["box","tetrahedron","pyramid","prism","frustum","cylinder","cone","sphere"]){
    const drawing=preset(k);
    assert.ok(solidVolume(drawing.points,drawing.faces)>0,k);
  }
});

test("opening a solid recomputes derived points from validated parents",()=>{
  const data={version:1,mode:"solid",points:[[0,0,0],[4,2,0],[42,42,42]],edges:[],circles:[],relations:[{id:2,deps:[0,1]}]};
  const result=readDrawing(data,"solid");
  assert.deepEqual(result.points[2],[2,1,0]);
  assert.throws(()=>readDrawing({...data,relations:[{id:1,deps:[0,2]}]},"solid"));
});

test("graph tools accept Vietnamese notation and find crossings without reporting poles",()=>{
  const expr=parseExpression(normalizeExpression("2x² − √(4) + 0,5"));
  assert.equal(expr(2),6.5);
  const roots=approximateZeros(x=>x*x-2,-4,4);
  assert.equal(roots.length,2);
  assert.ok(roots.every(x=>Math.abs(x*x-2)<1e-6));
  assert.deepEqual(approximateZeros(x=>1/(x-.713),-2,2),[]);
});
