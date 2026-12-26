import assert from "node:assert/strict";
import {test} from "node:test";
import {angle,barycentric,distance,preset,readDrawing,section} from "../src/lib/math-space/geometry.mjs";
import {complex,parseExpression} from "../src/lib/math-space/algebra.mjs";

test("section intersects convex-solid edges and removes vertex duplicates",()=>{
  const {points,edges}=preset("cube");
  assert.equal(section(points,edges,2,0).length,4);
  assert.equal(section(points,edges,2,2).length,4);
  assert.deepEqual(section(points,edges,2,3),[]);
  assert.ok(section(points,edges,0,-1).every(p=>p[0]===-1));
});

test("measures in 2D and 3D and computes barycentric coordinates",()=>{
  assert.equal(distance([0,0,0],[1,2,2]),3);
  assert.equal(angle([1,0],[0,0],[0,1]),90);
  assert.equal(angle([0,0],[0,0],[0,1]),null);
  assert.deepEqual(barycentric([[0,0],[3,0],[0,3]],[1,1,1]),[1,1]);
  assert.equal(barycentric([[0,0],[3,0],[0,3]],[1,-1,0]),null);
});

test("local drawing files reject invalid data and mixed modes",()=>{
  const payload={version:1,mode:"plane",...preset("triangle")};
  assert.deepEqual(readDrawing(payload,"plane"),preset("triangle"));
  assert.throws(()=>readDrawing(payload,"solid"));
  assert.throws(()=>readDrawing({...payload,edges:[[0,99]]},"plane"));
  assert.throws(()=>readDrawing({...payload,points:[[Infinity,0]]},"plane"));
});

test("calculator handles associativity and rejects code instead of executing it",()=>{
  assert.equal(parseExpression("-2^2 + 2^3^2")(0),508);
  assert.equal(parseExpression("sqrt(4*x)+sin(pi/2)")(4),5);
  assert.throws(()=>parseExpression("window.location"));
  assert.throws(()=>parseExpression("2x"));
  assert.deepEqual(complex([1,2],[3,-1],"*"),[5,5]);
  assert.equal(complex([1,2],[0,0],"/"),null);
});
