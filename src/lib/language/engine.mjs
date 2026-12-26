const DAY=86400000;
export const fold=value=>String(value??"").normalize("NFKD").toLowerCase().replace(/u\u0308/g,"v").replace(/\p{M}/gu,"").replace(/đ/g,"d").trim();
export const searchText=value=>fold(value).replace(/([a-zv])([1-5])/g,"$1").replace(/u:/g,"v");
export const displayDate=value=>new Intl.DateTimeFormat("vi-VN",{dateStyle:"medium"}).format(value);

export function schedule(previous,rating,now=Date.now()){
  const old=previous||{days:0,ease:2.4,reviews:0,errors:0};
  const rules={again:[.0035,-.15],hard:[Math.max(1,old.days*1.2),-.08],
    good:[Math.max(1,old.days*old.ease),.03],easy:[Math.max(3,old.days*(old.ease+.4)),.12]};
  if(!Object.hasOwn(rules,rating))throw new Error("Mức ôn không hợp lệ.");
  const [span,delta]=rules[rating],days=Math.min(180,span);
  return {days,ease:Math.max(1.35,Math.min(3.1,old.ease+delta)),reviews:old.reviews+1,
    errors:old.errors+Number(rating==="again"),due:now+days*DAY};
}
export const reviewList=(ids,cards,mode,now=Date.now())=>ids.filter(id=>mode==="free"||
  (mode==="new"&&!Object.hasOwn(cards,id))||(mode==="due"&&cards[id]?.due<=now));

export function parseCSV(text){
  const rows=[];let row=[],field="",quoted=false;
  for(let i=0;i<text.length;i++){
    const ch=text[i];
    if(ch==='"'){
      if(quoted&&text[i+1]==='"'){field+='"';i++;}
      else if(quoted||!field)quoted=!quoted;
      else field+=ch;
    }else if(!quoted&&(ch===","||ch==="\n"||ch==="\r")){
      row.push(field);field="";
      if(ch!==","){if(ch==="\r"&&text[i+1]==="\n")i++;if(row.some(Boolean))rows.push(row);row=[];}
    }else field+=ch;
  }
  if(quoted)throw new Error("CSV có dấu ngoặc kép chưa đóng.");
  if(field||row.length){row.push(field);rows.push(row);}
  return rows;
}
export function validateWord(value){
  if(!value||typeof value!=="object")throw new Error("Mục từ không hợp lệ.");
  const out={};
  for(const key of ["term","vi","reading","folder","note"]){
    if(value[key]!=null&&typeof value[key]!=="string")throw new Error("Mục từ phải chứa văn bản.");
    out[key]=String(value[key]||"").trim().normalize("NFC");
    if(out[key].length>(key==="note"?1500:250))throw new Error("Có ô vượt độ dài cho phép.");
  }
  if(!out.term||!out.vi)throw new Error("Mỗi thẻ cần có từ và nghĩa.");
  return out;
}
export const wordKey=word=>JSON.stringify([word.term.normalize("NFC"),word.reading.normalize("NFC"),word.vi.normalize("NFC")]);
export function parseWords(text,extension){
  text=text.replace(/^\uFEFF/,"");
  let input;
  if(extension==="json"){
    input=JSON.parse(text);
    if(!Array.isArray(input))throw new Error("JSON sổ tay phải là danh sách thẻ.");
  }else{
    const rows=extension==="csv"?parseCSV(text):text.split(/\r?\n/).filter(line=>line.trim()).map(line=>line.split("\t"));
    if(rows[0]?.slice(0,2).join(",").toLowerCase()==="term,vi")rows.shift();
    input=rows.map(([term,vi,reading,folder,note])=>({term,vi,reading,folder,note}));
  }
  if(input.length>1500)throw new Error("Mỗi lần nhập tối đa 1.500 thẻ.");
  return input.map(validateWord);
}
const sheets=["term","vi","reading","folder","note"];
const csvCell=value=>'"'+(/^[=+\-@\t\r]/.test(value||"")?"'":"")+String(value||"").replaceAll('"','""')+'"';
export function encodeWords(words,format){
  if(format==="json")return JSON.stringify(words,null,2);
  if(format==="txt")return words.map(w=>sheets.map(key=>String(w[key]||"").replace(/[\r\n\t]/g," ")).join("\t")).join("\n");
  return "\uFEFF"+[sheets.join(","),...words.map(w=>sheets.map(key=>csvCell(w[key])).join(","))].join("\r\n");
}
export const newState=()=>({settings:{goal:8,path:"free",level:null,lesson:null},courses:{},review:{},difficult:{},notebook:[],resume:{},today:{},skills:{}});
const safeKeys=key=>typeof key==="string"&&key.length<=1000&&!["__proto__","prototype","constructor"].includes(key);
export function validateBackup(file,code){
  if(file?.version!==1||file?.code!==code||!file.state||typeof file.state!=="object")throw new Error("Bản sao lưu sai định dạng hoặc khóa học.");
  const s=file.state,out=newState();
  const records=(field,max,fn)=>{
    const input=s[field]||{};
    if(typeof input!=="object"||Array.isArray(input)||Object.keys(input).length>max)throw new Error("Bản sao lưu vượt giới hạn dữ liệu.");
    return Object.fromEntries(Object.entries(input).filter(([k,v])=>safeKeys(k)&&fn(v)));
  };
  out.review=records("review",8000,v=>v&&[v.days,v.due,v.ease,v.reviews,v.errors].every(n=>Number.isFinite(n)&&n>=0)
    &&v.days<=180&&v.ease>=1.35&&v.ease<=3.1);
  out.difficult=records("difficult",8000,v=>Number.isInteger(v)&&v>0&&v<=10000);
  out.courses=records("courses",200,v=>v===true);
  out.resume=records("resume",200,v=>Number.isInteger(v)&&v>=0&&v<=1500);
  out.today=records("today",500,v=>Number.isInteger(v)&&v>=0&&v<=2000);
  out.skills=records("skills",12,v=>Number.isInteger(v)&&v>=0&&v<=1000000);
  if(!Array.isArray(s.notebook)||s.notebook.length>2500)throw new Error("Sổ tay trong bản sao lưu không hợp lệ.");
  out.notebook=[...new Map(s.notebook.map(validateWord).map(w=>[wordKey(w),w])).values()];
  if(s.settings){
    out.settings.goal=Math.min(100,Math.max(1,Number(s.settings.goal)||8));
    out.settings.path=s.settings.path==="sequence"?"sequence":"free";
    for(const field of ["level","lesson"])if(safeKeys(s.settings[field]))out.settings[field]=s.settings[field];
  }
  return out;
}
export function shuffled(values,random=Math.random){
  const list=[...values];
  for(let i=list.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[list[i],list[j]]=[list[j],list[i]];}
  return list;
}
