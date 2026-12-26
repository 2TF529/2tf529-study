import assert from "node:assert/strict";
import {webcrypto} from "node:crypto";
import {readFile} from "node:fs/promises";
import {test} from "node:test";
import vm from "node:vm";

const script = await readFile(new URL("../public/js/supabase.js", import.meta.url), "utf8");
const A = "10000000-0000-4000-8000-000000000001", B = "10000000-0000-4000-8000-000000000002";
const ID = "20000000-0000-4000-8000-000000000001";
const attempt = {
  attemptId: ID, examId: "test-exam", title: "Test exam", score: 8, correctCount: 8,
  totalQuestions: 10, durationSeconds: 33, isPractice: false, date: "2026-06-04T12:00:00.000Z",
};
const body = (value, status=200, headers) => new Response(value == null ? null : JSON.stringify(value), {status,headers});

function storage(){
  const result = {};
  Object.defineProperties(result,{
    getItem:{value:k=>Object.hasOwn(result,k)?result[k]:null},
    setItem:{value:(k,v)=>{result[k]=String(v);}},
    removeItem:{value:k=>delete result[k]},
  });
  return result;
}
function harness({uid=A, clockValue=Date.parse("2026-06-04T12:00:00Z"), expired=false, sessionStore=storage(),
                  pathname="/thi.html", suffix="", fetcher}={}){
  const localStorage=storage(), sessionStorage=sessionStore, window=new EventTarget(),document=new EventTarget();
  const requests=[],timers=new Map(),navigator={onLine:true};
  let clock=clockValue, timerId=1, redirected, rewritten;
  class MockDate extends Date {static now(){return clock;}}
  document.getElementById=()=>null;
  const url=new URL("https://study.test"+pathname+suffix);
  const location={origin:url.origin,pathname,url:url.href,href:url.href,hash:url.hash,assign:next=>{redirected=new URL(next);}};
  const useUser = (id, expire=false) => localStorage.setItem("sb_session",JSON.stringify({
    access_token:"access-"+id,refresh_token:"refresh-"+id,user:{id},
    expires_at:Math.floor(clock/1000)+(expire?-5:3600),
  }));
  if(uid)useUser(uid,expired);
  vm.runInNewContext(script,{
    localStorage,sessionStorage,window,document,navigator,location,history:{replaceState:(_a,_b,x)=>{rewritten=x;}},
    Date:MockDate,URL,URLSearchParams,AbortController,Blob,CustomEvent,TextEncoder,btoa,crypto:webcrypto,
    setTimeout:(callback,delay)=>{const id=timerId++;timers.set(id,{callback,delay});return id;},
    clearTimeout:id=>timers.delete(id),
    fetch:async (target,options)=>{
      const request={url:new URL(target),options};requests.push(request);
      if(!fetcher)throw new Error("unexpected request");
      return fetcher(request);
    },
  });
  return {api:window.supabase,localStorage,sessionStorage,useUser,navigator,requests,timers,window,
    advance:ms=>{clock+=ms;}, get redirect(){return redirected;},get rewritten(){return rewritten;}};
}

test("email login ignores a saved username map and starts a new session",async()=>{
  const h=harness({uid:null,fetcher:({url,options})=>{
    assert.equal(url.searchParams.get("grant_type"),"password");
    assert.equal(JSON.parse(options.body).email,"new@example.test");
    return body({access_token:"new-access",refresh_token:"new-refresh",user:{id:B}});
  }});
  h.localStorage.setItem("account_username_map",'{"alice":"new@example.test"}');
  await assert.rejects(h.api.signInWithPassword("alice","password"),/email/);
  assert.equal(h.requests.length,0);
  await h.api.signInWithPassword(" NEW@example.test ","password");
  assert.equal(h.api.getUser().id,B);
});

test("OAuth binds the returned code to a verifier in the original tab",async()=>{
  const start=harness({uid:null,pathname:"/tai-khoan.html"});
  await start.api.loginWithOAuth("github");
  assert.equal(start.redirect.searchParams.get("code_challenge_method"),"s256");
  assert.ok(start.redirect.searchParams.get("code_challenge").length>=43);
  const comeback=harness({uid:null,pathname:"/tai-khoan.html",suffix:"?code=test-code",sessionStore:start.sessionStorage,
    fetcher:({url,options})=>{
      assert.equal(url.searchParams.get("grant_type"),"pkce");
      const payload=JSON.parse(options.body);
      assert.equal(payload.auth_code,"test-code");
      assert.ok(payload.code_verifier.length>=43);
      return body({access_token:"oauth-access",refresh_token:"oauth-refresh",user:{id:A}});
    }});
  await comeback.api.initSupabase();
  assert.equal(comeback.api.getUser().id,A);
  assert.equal(comeback.rewritten,"/tai-khoan.html");
  const unbound=harness({uid:null,pathname:"/tai-khoan.html",suffix:"?code=unbound"});
  await unbound.api.initSupabase();
  assert.equal(unbound.api.getUser(),null);
  assert.equal(unbound.requests.length,0);
});

test("refresh and RPC are coalesced, preserve admin fields, and serve the short TTL cache",async()=>{
  const h=harness({expired:true,fetcher:({url,options})=>{
    if(url.searchParams.get("grant_type")==="refresh_token"){
      return body({access_token:"renewed",refresh_token:"rotated",user:{id:A},expires_in:3600});
    }
    assert.equal(options.headers.Authorization,"Bearer renewed");
    if(url.pathname.endsWith("get_my_user_stats"))return body([{completed_exams:6,current_streak:3,admin_score_override:9}]);
    if(url.pathname.endsWith("get_global_leaderboard"))return body([{user_id:A,total_exams:6,streak:3}]);
    throw Error("unexpected RPC");
  }});
  const stats=await Promise.all([h.api.fetchUserStats(),h.api.fetchUserStats(),h.api.fetchGlobalLeaderboard(99),h.api.fetchGlobalLeaderboard(20)]);
  assert.equal(stats[0].current_streak,3);
  assert.equal(stats[1].admin_score_override,9);
  assert.equal(stats[2][0].total_exams,6);
  assert.equal((await h.api.fetchUserStats()).completed_exams,6);
  assert.equal(h.requests.length,3);
});

test("logout or a new account prevents a late refresh from restoring the previous account",async()=>{
  let finish;
  const h=harness({expired:true,fetcher:({url})=>{
    if(url.searchParams.get("grant_type")==="refresh_token")return new Promise(resolve=>{finish=resolve;});
    return body(null,204);
  }});
  await Promise.resolve();
  assert.ok(finish);
  await h.api.logout();
  h.useUser(B);
  finish(body({access_token:"late",refresh_token:"late-refresh",user:{id:A}}));
  await h.api.initSupabase();
  assert.equal(h.api.getUser().id,B);
});

test("offline queue survives a flush, idempotently handles duplicates and only sends the rightful owner",async()=>{
  const written=new Map();
  const h=harness({fetcher:({url,options})=>{
    const uid=options.headers.Authorization.replace("Bearer access-","");
    if(options.method==="POST"){
      const row=JSON.parse(options.body);
      assert.equal(row.user_id,uid);
      assert.equal(row.attempt_id,ID);
      assert.equal(options.headers.Prefer,"return=minimal");
      const key=uid+":"+row.attempt_id;
      if(written.has(key))return body({code:"23505"},409);
      written.set(key,row);
      return body(null,201);
    }
    assert.equal(url.searchParams.get("user_id"),"eq."+uid);
    assert.equal(url.searchParams.get("attempt_id"),"eq."+ID);
    return body([{exam_id:attempt.examId}]);
  }});
  const events=[];h.window.addEventListener("study-sync-change",event=>events.push(event.detail.outcome));
  h.navigator.onLine=false;
  h.api.saveExamResult({...attempt,user_id:B},A);
  await h.api.flushOutbox();
  assert.equal(h.api.pendingHistory().length,1);
  assert.equal(h.requests.length,0);
  h.useUser(B);
  assert.equal(h.api.pendingHistory().length,0);
  h.navigator.onLine=true;await h.api.flushOutbox();
  assert.equal(h.requests.length,0);
  h.useUser(A);await h.api.flushOutbox();
  assert.equal(written.size,1);
  assert.equal(h.api.pendingHistory().length,0);
  h.api.saveExamResult(attempt,A);await h.api.flushOutbox();
  assert.equal(written.size,1);
  assert.equal(events.filter(x=>x==="synced").length,2);
  assert.throws(()=>h.api.saveExamResult({...attempt,score:99},A),/không hợp lệ/);
});

test("429 and 5xx retry with backoff, and retain results after the attempt budget is spent",async()=>{
  const h=harness({fetcher:()=>body({},h.requests.length===1?429:503,{"Retry-After":"40"})});
  h.api.saveExamResult(attempt,A);
  await h.api.flushOutbox();await h.api.flushOutbox();
  assert.equal(h.requests.length,1);
  h.advance(39000);await h.api.flushOutbox();assert.equal(h.requests.length,1);
  for(let i=0;i<5;i++){h.advance(60000);await h.api.flushOutbox();}
  assert.equal(h.api.resultStatus(ID),"error");
  h.advance(300000);await h.api.flushOutbox();assert.equal(h.requests.length,6);
  h.api.retrySync(ID);await h.api.flushOutbox();
  assert.equal(h.requests.length,7);
});

test("history is keyset paginated with tie-breaking IDs and an account-specific first-page cache",async()=>{
  const date="2026-06-04T12:11:00.123456+00:00";
  const h=harness({fetcher:({url})=>{
    const uid=url.searchParams.get("user_id");
    if(uid==="eq."+B)return body([]);
    assert.equal(uid,"eq."+A);
    assert.equal(url.searchParams.get("order"),"created_at.desc,id.desc");
    assert.equal(url.searchParams.get("limit"),"3");
    if(url.searchParams.has("or"))assert.equal(url.searchParams.get("or"),`(created_at.lt.${date},and(created_at.eq.${date},id.lt.9007199254740996))`);
    const data=url.searchParams.has("or")?["9007199254740995"]:["9007199254740997","9007199254740996","9007199254740995"];
    return body(data.map(id=>({id,created_at:date,score:"7.50",exam_id:"test-exam"})));
  }});
  const first=await h.api.fetchCloudHistory({limit:2});
  assert.equal(first.items.length,2);
  assert.equal(first.next.id,"9007199254740996");
  const next=await h.api.fetchCloudHistory({limit:2,after:first.next});
  assert.equal(next.items[0].score,7.5);
  assert.equal(next.next,null);
  h.useUser(B);
  assert.equal((await h.api.fetchCloudHistory({limit:2})).items.length,0);
  assert.equal(h.requests.length,3);
});
