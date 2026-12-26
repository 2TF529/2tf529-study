import {courses,levelName} from "./courses.mjs";
import {displayDate,newState,schedule,validateBackup,validateWord,wordKey} from "./engine.mjs";
import {loader,progressStore} from "./storage.mjs";
import {bar,button,field,node,section,select,saveFile,speak,stopSpeak} from "./ui.js";

const root=document.getElementById("language-course");
const code=root.dataset.code,route=root.dataset.route,course=courses[route];
const load=loader(root.dataset.revision),store=progressStore(code);
const find=key=>root.querySelector("[data-"+key+"]");
const panel=find("panel"),status=find("status"),levelMenu=find("level"),lessonMenu=find("lesson");
const notice=(message="")=>{status.textContent=message;};
const today=()=>new Intl.DateTimeFormat("sv-SE").format(new Date());
const query=new URL(location.href).searchParams;
let activeTab=query.get("tab")||"home", state=newState(), catalog, lessons=[], level,lesson, controller, loadController;
let persistent=true;
const tabButtons=[...root.querySelectorAll("[data-tab]")];
if(!tabButtons.some(b=>b.dataset.tab===activeTab))activeTab="home";

const full=find("focus");
full.addEventListener("click",async()=>{
  if(root.classList.contains("is-focus")){root.classList.remove("is-focus");full.setAttribute("aria-pressed","false");return;}
  if(document.fullscreenElement===root){await document.exitFullscreen();return;}
  try{await root.requestFullscreen();}catch{root.classList.add("is-focus");full.setAttribute("aria-pressed","true");}
});
document.addEventListener("fullscreenchange",()=>full.setAttribute("aria-pressed",String(document.fullscreenElement===root)));
const nav=root.querySelector("#language-navigation"),toggle=find("nav-toggle");
if(matchMedia("(max-width: 780px)").matches){nav.hidden=true;toggle.setAttribute("aria-expanded","false");}
toggle.addEventListener("click",()=>{nav.hidden=!nav.hidden;toggle.setAttribute("aria-expanded",String(!nav.hidden));});

function putOptions(el,items,value){
  el.replaceChildren(...items.map(([id,text])=>new Option(text,id)));el.value=value;
}
async function change(callback){
  if(!persistent){state=callback(state)||state;notice("Kho tiến độ bị chặn. Thay đổi chỉ còn trong tab đang mở.");return state;}
  state=await store.change(callback);return state;
}
function quiet(callback){return change(callback).catch(error=>notice(error.message));}
function skill(kind){return quiet(s=>{s.skills[kind]=Math.min(1000000,(s.skills[kind]||0)+1);});}
function hard(word){return quiet(s=>{s.difficult[word.id]=Math.min(10000,(s.difficult[word.id]||0)+1);});}
function say(text){if(!speak(text,course.lang))notice("Không có giọng đọc cục bộ cho "+course.language.toLowerCase()+".");}
async function addNote(word){
  try{
    const item=validateWord(word);
    await change(s=>{
      if(s.notebook.some(w=>wordKey(w)===wordKey(item)))return;
      if(s.notebook.length>=2500)throw new Error("Sổ tay đã đủ 2.500 thẻ.");
      s.notebook.push(item);
    });
    notice("Đã lưu vào sổ tay.");
  }catch(error){notice(error.message);}
}
function rate(word,rating){
  return change(s=>{
    if(!Object.hasOwn(s.review,word.id))s.today[today()]=(s.today[today()]||0)+1;
    for(const date of Object.keys(s.today).sort().slice(0,Math.max(0,Object.keys(s.today).length-365)))delete s.today[date];
    s.review[word.id]=schedule(s.review[word.id],rating);
    if(rating==="again")s.difficult[word.id]=(s.difficult[word.id]||0)+1;
  });
}
function resume(index){
  const id=lesson.id;
  return quiet(s=>{s.resume[id]=index;});
}
function setQuery(params){
  const url=new URL(location.href);
  for(const [key,value] of Object.entries(params)){
    if(value==null)url.searchParams.delete(key);else url.searchParams.set(key,value);
  }
  history.replaceState(null,"",url);
}
function go(tab,params={}){
  activeTab=tab;
  setQuery({tab,...params});
  draw();
}
const modules={
  foundation:()=>import("./foundation.js"),
  writing:()=>import("./writing.js"),
  audio:()=>import("./audio.js"),
  lessons:()=>import("./lesson.js")
};
function openHome(ctx){
  const levels=node("div",null,{class:"nx-metrics"});
  for(const [i,key] of course.levels.entries()){
    const done=catalog[key].filter(t=>state.courses[key+":"+t.id]).length;
    const open=button(levelName(key)+" · "+done+"/"+catalog[key].length,()=>chooseLevel(key),ctx.signal);
    open.style.borderTopColor=["#4c8b75","#687ea1","#986848","#80629a","#ac5949","#688457","#7766a0"][i%7];
    open.setAttribute("aria-pressed",String(key===level));
    levels.append(open);
  }
  const all=course.levels.flatMap(l=>catalog[l].map(t=>[l,t]));
  const pending=all.find(([l,t])=>!state.courses[l+":"+t.id]);
  const selected=state.settings.path==="sequence"&&pending?pending:[level,catalog[level].find(l=>l.id===lesson.id)];
  const content=node("article");
  content.append(node("h3",selected[1].title),node("p",levelName(selected[0])+" · "+selected[1].words+" từ · "+selected[1].grammar+" mẫu"),
    bar(button("Học từ vựng",()=>chooseLevel(selected[0],selected[1].id,"words"),ctx.signal),
      button("Mở ngữ pháp",()=>chooseLevel(selected[0],selected[1].id,"grammar"),ctx.signal),
      button("Đánh dấu xong bài hiện tại",async()=>{const key=level+":"+lesson.id;await quiet(s=>{s.courses[key]=true;});if(!ctx.signal.aborted)draw();},ctx.signal)));
  panel.replaceChildren(node("h3","Học tiếp"),section(content),node("h3","Lộ trình theo cấp"),section(levels),
    node("p","Đây là học liệu mở đầu do 2TF529 biên soạn. Các cấp là gợi ý học, không phải danh sách chính thức của kỳ thi.",{class:"nx-muted"}));
}
function openExams(){
  const items=section();
  const lessonLinks=Object.values(catalog).flat().filter(l=>l.reading).length;
  const [exam,subject]=({ja:["jlpt","tieng-nhat"],zh:["hsk","tieng-trung"],ko:["topik","tieng-han"]})[code];
  const id="nnn-"+exam+"-doc-mau-01";
  const file="data/l12/"+subject+"/"+exam+"/"+id+".json";
  items.append(node("a",exam.toUpperCase()+" · Bài tự luyện đọc mở đầu (3 câu, 8 phút)",{
    class:"btn",href:"/thi.html?"+new URLSearchParams({id,file})}));
  if(code==="ja"){
    items.append(node("p","Mở danh mục JLPT hiện có của 2TF529 và xem nguồn ghi trên từng đề trước khi làm."),
      node("a","Mở danh mục JLPT trên 2TF529 →",{class:"btn secondary",href:"/explore.html?subject=tieng-nhat&type=jlpt"}));
  }else items.append(node("p","Khóa này chưa có đề chính thức được xác minh quyền phân phối."));
  items.append(node("p",`Bạn có thể luyện với ${lessonLinks} đoạn đọc có câu hỏi nguyên bản. Đây là bài tự luyện, không phải đề thi chính thức.`));
  panel.replaceChildren(node("h3","Luyện đề"),items);
}
function openProgress(ctx){
  const reviews=Object.values(state.review),due=reviews.filter(item=>item.due<=Date.now()).length,remembered=reviews.filter(item=>item.days>=7).length;
  const target=node("input",null,{type:"number",min:1,max:100,value:state.settings.goal,"aria-label":"Mục tiêu từ mới mỗi ngày"});
  const path=select([["free","Học tự do"],["sequence","Gợi ý theo thứ tự"]],state.settings.path,"Lộ trình học");
  const stats=node("div",null,{class:"nx-metrics"});
  for(const [name,value] of [["Từ mới hôm nay",`${state.today[today()]||0}/${state.settings.goal}`],["Đến hạn",due],["Đã nhớ ≥ 7 ngày",remembered],
    ["Bài đã xong",Object.values(state.courses).filter(Boolean).length],["Từ từng đánh dấu khó",Object.keys(state.difficult).length]]){
    const row=node("div");row.append(node("b",value),node("span",name));stats.append(row);
  }
  const nextDates={};
  for(const card of reviews)if(card.due>Date.now()){const key=new Date(card.due).toISOString().slice(0,10);nextDates[key]=(nextDates[key]||0)+1;}
  const dates=Object.entries(nextDates).sort().slice(0,7).map(([key,n])=>node("p",displayDate(new Date(key+"T12:00:00"))+" · "+n+" từ"));
  const skills=Object.entries({vocab:"Từ vựng",grammar:"Ngữ pháp",reading:"Đọc hiểu",listening:"Nghe",writing:"Viết"}).map(([id,label])=>node("p",label+" · "+(state.skills[id]||0)+" lượt"));
  const levels=course.levels.map(key=>node("p",levelName(key)+" · "+catalog[key].filter(t=>state.courses[key+":"+t.id]).length+"/"+catalog[key].length+" bài"));
  const input=node("input",null,{type:"file",accept:"application/json,.json"});
  input.addEventListener("change",async()=>{
    const file=input.files[0];if(!file)return;
    try{
      if(file.size>3*1024*1024)throw Error("Bản sao lưu tối đa 3 MiB.");
      const restored=validateBackup(JSON.parse(await file.text()),code);
      if(!confirm("Khôi phục sẽ thay thế tiến độ của khóa này trên trình duyệt. Tiếp tục?"))return;
      await change(()=>restored);
      await chooseLevel(course.levels.includes(restored.settings.level)?restored.settings.level:level,restored.settings.lesson,"progress");
      notice("Đã khôi phục tiến độ.");
    }catch(error){notice(error.message);}
  },{signal:ctx.signal});
  panel.replaceChildren(node("h3","Tiến độ học"),section(stats,
    bar(field("Mục tiêu mỗi ngày",target),field("Lộ trình",path),button("Lưu mục tiêu",async()=>{
      await quiet(s=>{s.settings.goal=Math.max(1,Math.min(100,Math.trunc(target.valueAsNumber||8)));s.settings.path=path.value;});
      if(!ctx.signal.aborted)draw();
    },ctx.signal))),section(node("h3","Các ngày ôn sắp tới"),...(dates.length?dates:[node("p","Chưa có thẻ được lên lịch.")])),
    section(node("h3","Theo cấp và kỹ năng"),...levels,...skills),section(node("h3","Dữ liệu trên thiết bị"),
      bar(button("Sao lưu JSON",()=>saveFile(JSON.stringify({version:1,code,state},null,2),`2tf529-${route}.json`),ctx.signal),
        button("Xóa cache bài học",async()=>{
          try{await load.clear();notice("Đã xóa cache tải bài. Tiến độ vẫn ở kho cục bộ.");}
          catch{notice("Trình duyệt không cho phép xóa cache.");}
        },ctx.signal)),field("Khôi phục bản sao lưu",input)));
}

async function draw(){
  if(!lesson)return;
  controller?.abort();stopSpeak();
  const local=controller=new AbortController();
  const tab=activeTab;
  for(const b of tabButtons)b.dataset.tab===tab?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current");
  panel.replaceChildren();
  if(persistent)notice("");
  const ctx={code,route,course,panel,signal:local.signal,lesson,state,getState:()=>state,load,notice,say,skill,hard,addNote,rate,resume,change,go};
  try{
    if(tab==="home")return openHome(ctx);
    if(tab==="progress")return openProgress(ctx);
    if(tab==="exams")return openExams();
    panel.append(node("p","Đang mở bài…"));
    const kind=["audio","writing","foundation"].includes(tab)?tab:"lessons";
    const mod=await modules[kind]();
    if(local.signal.aborted)return;
    panel.replaceChildren();
    const action=({foundation:mod.mountFoundation,writing:mod.mountWriting,audio:mod.mountAudio})[tab]||mod[tab];
    await action(ctx);
  }catch(error){if(!local.signal.aborted){panel.replaceChildren(node("p",error.message));}}
}
async function chooseLevel(next,preferred,nextTab=activeTab){
  if(!Object.hasOwn(catalog,next))return;
  loadController?.abort();
  const request=loadController=new AbortController();
  try{
    putOptions(levelMenu,course.levels.map(key=>[key,levelName(key)]),next);
    const data=await load.get(code+"-lesson-"+next,request.signal);
    if(request.signal.aborted)return;
    lessons=data;level=next;
    const desired=preferred||state.settings.lesson;
    lesson=lessons.find(m=>m.id===desired)||lessons[0];
    putOptions(lessonMenu,lessons.map(m=>[m.id,m.title]),lesson.id);
    activeTab=nextTab;
    setQuery({level,lesson:lesson.id,tab:activeTab});
    quiet(s=>{s.settings.level=level;s.settings.lesson=lesson.id;});
    await draw();
  }catch(error){if(!request.signal.aborted)notice(error.message);}
}
levelMenu.addEventListener("change",()=>chooseLevel(levelMenu.value));
lessonMenu.addEventListener("change",()=>{
  lesson=lessons.find(row=>row.id===lessonMenu.value)||lesson;
  setQuery({lesson:lesson.id});quiet(s=>{s.settings.lesson=lesson.id;});draw();
});
for(const b of tabButtons)b.addEventListener("click",()=>{go(b.dataset.tab);if(matchMedia("(max-width: 780px)").matches){nav.hidden=true;toggle.setAttribute("aria-expanded","false");}});
window.addEventListener("pagehide",()=>{controller?.abort();loadController?.abort();stopSpeak();});
window.addEventListener("pageshow",e=>{if(e.persisted&&lesson)draw();});
async function init(){
  notice("Đang tải khóa học…");
  try{state=await store.read();}catch{persistent=false;}
  try{
    catalog=await load.get(code+"-catalog");
    const next=[query.get("level"),state.settings.level,course.levels[0]].find(key=>Object.hasOwn(catalog,key));
    await chooseLevel(next,query.get("lesson"));
  }catch(error){notice(error.message);panel.replaceChildren(button("Thử tải lại",init));}
}
init();
