import {courses,levelName} from "./courses.mjs";
import {displayDate,newState,schedule,validateBackup,validateWord,wordKey} from "./engine.mjs";
import {loader,progressStore} from "./storage.mjs";
import {action,bar,button,field,getXP,icon,meter,node,section,select,saveFile,speak,stopSpeak,xpTier} from "./ui.js";

const root=document.getElementById("language-course");
const code=root.dataset.code,route=root.dataset.route,course=courses[route];
const load=loader(root.dataset.revision),store=progressStore(code);
const find=key=>root.querySelector("[data-"+key+"]");
const panel=find("panel"),status=find("status");
const notice=(message="")=>{status.textContent=message;};
const today=()=>new Intl.DateTimeFormat("sv-SE").format(new Date());
const query=new URL(location.href).searchParams;
let activeTab=query.get("tab")||"home", state=newState(), catalog, level,lesson, controller, loadController;
let persistent=true;
const tabButtons=[...root.querySelectorAll("[data-tab]")];
const skills=new Set(["words","grammar","reading","audio","writing"]);
const tabIcons={home:"book",foundation:"grid",dictionary:"search",exams:"pen",notebook:"bookmark",progress:"check",
  words:"cards",grammar:"pen",reading:"book",audio:"audio",writing:"pen"};
for(const item of tabButtons){item.classList.add("nx-action");item.prepend(icon(tabIcons[item.dataset.tab]));}
if(!tabButtons.some(b=>b.dataset.tab===activeTab))activeTab="home";

const full=find("focus");
full.classList.add("nx-action");full.prepend(icon("focus"));
find("course-home").addEventListener("click",()=>go("home"));
full.addEventListener("click",async()=>{
  if(root.classList.contains("is-focus")){root.classList.remove("is-focus");full.setAttribute("aria-pressed","false");return;}
  if(document.fullscreenElement===root){await document.exitFullscreen();return;}
  try{await root.requestFullscreen();}catch{root.classList.add("is-focus");full.setAttribute("aria-pressed","true");}
});
document.addEventListener("fullscreenchange",()=>full.setAttribute("aria-pressed",String(document.fullscreenElement===root)));
const nav=root.querySelector("#language-navigation"),toggle=find("nav-toggle");
if(matchMedia("(max-width: 780px)").matches){nav.hidden=true;toggle.setAttribute("aria-expanded","false");}
toggle.addEventListener("click",()=>{nav.hidden=!nav.hidden;toggle.setAttribute("aria-expanded",String(!nav.hidden));});

async function change(callback){
  if(!persistent){state=callback(state)||state;notice("Kho tiến độ bị chặn. Thay đổi chỉ còn trong tab đang mở.");return state;}
  state=await store.change(callback);return state;
}
function quiet(callback){return change(callback).catch(error=>notice(error.message));}
function skill(kind){return quiet(s=>{s.skills[kind]=Math.min(1000000,(s.skills[kind]||0)+1);});}
function hard(word){return quiet(s=>{s.difficult[word.id]=Math.min(10000,(s.difficult[word.id]||0)+1);});}
function say(text){
  const played=speak(text,course.lang);
  if(!played)notice("Không có giọng đọc cục bộ cho "+course.language.toLowerCase()+".");
  return played;
}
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
  }).then(value=>{showLesson();return value;});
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
  if(skills.has(tab)&&lesson)rememberLesson();
  draw();
}
const modules={
  foundation:()=>import("./foundation.js"),
  writing:()=>import("./writing.js"),
  audio:()=>import("./audio.js"),
  lessons:()=>import("./lesson.js")
};
function rememberLesson(){
  const choice={level,lesson:lesson.id};
  return quiet(s=>{Object.assign(s.settings,choice);});
}
function showLesson(signal=controller?.signal){
  const visible=skills.has(activeTab);
  find("lesson-head").hidden=!visible;
  const crumb=find("crumb-lesson");
  crumb.hidden=activeTab==="home";
  crumb.textContent=visible?" / "+lesson.title:activeTab==="home"?"":" / "+(tabButtons.find(el=>el.dataset.tab===activeTab)?.textContent||"").trim();
  if(!visible||!lesson||signal?.aborted)return;
  const seen=lesson.words.filter(word=>state.review[word.id]).length;
  const key=level+":"+lesson.id,done=!!state.courses[key];
  find("lesson-level").textContent=levelName(level);
  find("lesson-title").textContent=lesson.title;
  find("lesson-count").textContent=`${lesson.words.length} từ · ${lesson.grammar.length} mẫu ngữ pháp${lesson.reading?" · Có bài đọc":""}`;
  const row=node("div",null,{class:"nx-progress-line"});
  row.append(meter(seen,lesson.words.length,"Từ đã học trong bài"),node("span",`${seen}/${lesson.words.length} từ đã học`),
    action("check",done?"Đã xong bài":"Đánh dấu đã xong",async()=>{
      await quiet(s=>{s.courses[key]=true;});if(!signal?.aborted)showLesson(signal);
    },signal,{"aria-pressed":done,disabled:done}));
  find("lesson-progress").replaceChildren(row);
}
function openHome(ctx){
  const levels=node("div",null,{class:"nx-levels"});
  for(const key of course.levels){
    const done=catalog[key].filter(item=>state.courses[key+":"+item.id]).length;
    const total=catalog[key].length;
    const book=button("",()=>chooseLevel(key,undefined,"home"),ctx.signal,{
      class:"nx-book","aria-pressed":String(key===level),"aria-label":levelName(key)+" · "+done+"/"+total+" bài"
    });
    book.append(node("strong",levelName(key)),node("small",done?done+"/"+total+" bài đã xong":total+" bài"),
      meter(done,total,"Tiến độ "+levelName(key)));
    levels.append(book);
  }
  const all=course.levels.flatMap(l=>catalog[l].map(item=>[l,item]));
  const pending=all.find(([l,item])=>!state.courses[l+":"+item.id]);
  const saved=all.find(([l,item])=>l===state.settings.level&&item.id===state.settings.lesson);
  const [resumeLevel,resumeLesson]=(state.settings.path==="sequence"?pending:saved)||saved||pending||all[0];
  const next=node("div"),banner=node("div",null,{class:"nx-continue"});
  next.append(node("p",levelName(resumeLevel),{class:"nx-eyebrow"}),node("h3",resumeLesson.title),
    node("p",resumeLesson.words+" từ · "+resumeLesson.grammar+" mẫu ngữ pháp"));
  banner.append(next,action("play",saved?"Tiếp tục học":"Bắt đầu học",()=>chooseLevel(resumeLevel,resumeLesson.id,"words"),ctx.signal,{class:"nx-primary"}));
  const list=node("div",null,{class:"nx-lesson-list"});
  for(const [index,item] of catalog[level].entries()){
    const done=state.courses[level+":"+item.id];
    const started=saved?.[0]===level&&saved[1].id===item.id||Object.keys(state.review).some(id=>id.startsWith(code+":"+level+":"+item.id+":"));
    const row=button("",()=>chooseLevel(level,item.id,"words"),ctx.signal,{class:"nx-lesson-row","data-open-lesson":item.id});
    const title=node("span");
    title.append(node("strong",item.title),node("small",`${item.words} từ · ${item.grammar} mẫu${item.reading?" · Có đoạn đọc":""}`));
    row.append(node("span",String(index+1).padStart(2,"0"),{class:"nx-lesson-no","aria-hidden":true}),title,
      node("span",done?"Đã xong":started?"Đang học":"Chưa học",{class:"nx-lesson-state"}),icon(done?"check":"arrow"));
    list.append(row);
  }
  const catalogView=node("section",null,{class:"nx-catalog","aria-label":"Lộ trình "+course.name});
  catalogView.append(banner,node("h3","Chọn cấp độ"),levels,node("h3","Bài theo chủ đề · "+levelName(level)),list);
  panel.replaceChildren(catalogView);
}
function openExams(){
  if(code==="en"){
    import("./toeic-practice.js").then(m=>m.mountToeicPractice({
      code,route,course,panel,signal:controller.signal,lesson,state,getState:()=>state,load,notice,say,skill,hard,addNote,rate,resume,change,go
    })).catch(err=>{if(!controller.signal.aborted)panel.replaceChildren(node("p",err.message));});
    return;
  }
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
  const fmtDay=new Intl.DateTimeFormat("sv-SE");
  const calcStreak=()=>{
    let s=0,d=new Date();
    for(let i=0;i<365;i++){
      const key=fmtDay.format(d);
      if((state.today[key]||0)>0){s++;d.setDate(d.getDate()-1);}
      else if(i===0){d.setDate(d.getDate()-1);}
      else break;
    }
    return s;
  };
  const streak=calcStreak();
  for(const [name,value] of [["Chuỗi ngày học",`${streak} ngày`],["Từ mới hôm nay",`${state.today[today()]||0}/${state.settings.goal}`],["Đến hạn",due],["Đã nhớ ≥ 7 ngày",remembered],
    ["Bài đã xong",Object.values(state.courses).filter(Boolean).length],["Từ từng đánh dấu khó",Object.keys(state.difficult).length]]){
    const row=node("div");row.append(node("b",value),node("span",name));stats.append(row);
  }
  const weekDays=Array.from({length:7},(_,i)=>{
    const d=new Date();d.setDate(d.getDate()-(6-i));
    const key=fmtDay.format(d);
    return {label:key.slice(5),count:state.today[key]||0};
  });
  const maxWeek=Math.max(1,state.settings.goal,...weekDays.map(x=>x.count));
  const chart=node("div",null,{class:"nx-week-chart","aria-label":"Biểu đồ học 7 ngày gần nhất"});
  for(const day of weekDays){
    const col=node("div",null,{class:"nx-week-col"});
    const barEl=node("span",null,{class:"nx-week-bar",title:`${day.label}: ${day.count} từ`});
    barEl.style.height=`${Math.max(4,Math.round(day.count/maxWeek*100))}%`;
    col.append(node("small",String(day.count)),node("div",null,{class:"nx-week-track"}),node("span",day.label));
    col.children[1].append(barEl);
    chart.append(col);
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
  const xpInfo=getXP(code),tier=xpTier(xpInfo.xp);
  const badges=[
    ["🌱 Khởi động",xpInfo.xp>=10],
    ["🔥 Nhai đều",streak>=3],
    ["⚔️ Chiến binh",xpInfo.wins>=1],
    ["🧠 Ngấm sâu",remembered>=5],
    ["⚡ Nhuyễn tay",xpInfo.xp>=250],
    ["🏆 Bậc thầy",xpInfo.xp>=1500]
  ];
  const badgeRow=node("div",null,{class:"nx-badges"});
  badges.forEach(([label,ok])=>badgeRow.append(node("span",label,{class:"nx-badge"+(ok?" is-on":"")})));
  const xpCard=section(node("h3",`Cấp độ: ${tier} · ${xpInfo.xp} XP`),badgeRow);
  panel.replaceChildren(node("h3","Tiến độ học"),xpCard,section(stats,chart,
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
  root.dataset.view=tab;
  showLesson(local.signal);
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
    const data=await load.get(code+"-lesson-"+next,request.signal);
    if(request.signal.aborted)return;
    level=next;
    const desired=preferred||state.settings.lesson;
    lesson=data.find(m=>m.id===desired)||data[0];
    activeTab=nextTab;
    setQuery({level,lesson:lesson.id,tab:activeTab});
    if(skills.has(nextTab))await rememberLesson();
    if(!request.signal.aborted)await draw();
  }catch(error){if(!request.signal.aborted)notice(error.message);}
}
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
