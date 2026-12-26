import {bar,button,field,node,section,select} from "./ui.js";

const rows=[
  ["あいうえお","a i u e o"],["かきくけこ","ka ki ku ke ko"],["さしすせそ","sa shi su se so"],["たちつてと","ta chi tsu te to"],
  ["なにぬねの","na ni nu ne no"],["はひふへほ","ha hi fu he ho"],["まみむめも","ma mi mu me mo"],["やゆよ","ya yu yo"],
  ["らりるれろ","ra ri ru re ro"],["わをん","wa wo n"],["がぎぐげご","ga gi gu ge go"],["ざじずぜぞ","za ji zu ze zo"],
  ["だぢづでど","da ji zu de do"],["ばびぶべぼ","ba bi bu be bo"],["ぱぴぷぺぽ","pa pi pu pe po"]
];
const kata=char=>char.replace(/[ぁ-ゖ]/g,c=>String.fromCharCode(c.charCodeAt(0)+0x60));
const kanaMap=new Map();
for(const [group,latin] of rows)[...group].forEach((a,i)=>{kanaMap.set(a,latin.split(" ")[i]);kanaMap.set(kata(a),latin.split(" ")[i]);});
const blends=[["き","ky"],["ぎ","gy"],["し","sh"],["じ","j"],["ち","ch"],["に","ny"],["ひ","hy"],["び","by"],["ぴ","py"],["み","my"],["り","ry"]];
for(const [first,latin] of blends)for(const [i,mark] of [..."ゃゅょ"].entries()){
  kanaMap.set(first+mark,latin+"auo"[i]);kanaMap.set(kata(first+mark),latin+"auo"[i]);
}
export function romaji(value){
  const chars=[...value];let out="";
  for(let i=0;i<chars.length;i++){
    const c=chars[i],pair=c+(chars[i+1]||"");
    if(c==="っ"||c==="ッ"){const next=kanaMap.get(chars[i+1]);if(next)out+=next[0];continue;}
    if(kanaMap.has(pair)){out+=kanaMap.get(pair);i++;}
    else if(c==="ー")out+=out.match(/[aeiou]$/)?.[0]||"";
    else if(c!=="."&&c!=="-")out+=kanaMap.get(c)||c;
  }
  return out;
}

const hangulInitial=[..."ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"];
const hangulVowel=[..."ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ"];
const hangulFinal=["",..."ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ"];
export function hangul(initial,vowel,final=""){
  const a=hangulInitial.indexOf(initial),b=hangulVowel.indexOf(vowel),c=hangulFinal.indexOf(final);
  return [a,b,c].some(i=>i<0)?"":String.fromCharCode(0xac00+(a*21+b)*28+c);
}

export async function mountFoundation(ctx){
  const {code,panel,signal,say,load}=ctx;
  const title=node("h3",code==="ja"?"Kana và cách đọc":code==="zh"?"Bảng Pinyin":"Ghép âm tiết Hangul");
  if(code==="ja"){
    const toggle=select([["hira","Hiragana"],["kata","Katakana"],["blend","Âm ghép"]],"hira","Bảng kana");
    const group=node("div",null,{class:"nx-chart"}), detail=node("p");
    const draw=()=>{
      const chars=toggle.value==="blend"?[...kanaMap.keys()].filter(k=>k.length===2&&k===k.normalize()&&/[ぁ-ゖ]/.test(k))
        :rows.flatMap(([x])=>[...x]).map(c=>toggle.value==="kata"?kata(c):c);
      group.replaceChildren(...chars.map(c=>button(c,()=>{detail.textContent=c+" · "+romaji(c);say(c);},signal,{lang:"ja",title:romaji(c)})));
    };
    toggle.addEventListener("change",draw,{signal});draw();
    panel.replaceChildren(title,section(field("Bảng chữ",toggle),group,detail,
      node("p","っ/ッ làm phụ âm tiếp theo kéo dài, chẳng hạn きって. Trường âm có thể phân biệt nghĩa, như おばさん và おばあさん. Trong Katakana, ー kéo dài nguyên âm đứng trước.")));
  }else if(code==="ko"){
    const ini=select(hangulInitial.map(x=>[x,x]),"ㄱ","Phụ âm đầu");
    const vow=select(hangulVowel.map(x=>[x,x]),"ㅏ","Nguyên âm");
    const end=select(hangulFinal.map(x=>[x,x||"Không có"]), "","받침");
    const output=node("output",null,{class:"nx-term",lang:"ko"});
    const draw=()=>{output.textContent=hangul(ini.value,vow.value,end.value);};
    for(const input of [ini,vow,end])input.addEventListener("change",draw,{signal});
    draw();
    panel.replaceChildren(title,section(bar(field("Âm đầu",ini),field("Nguyên âm",vow),field("받침",end)),output,
      bar(button("Nghe âm tiết",()=>say(output.textContent),signal)),
      node("p","ㅇ ở đầu âm tiết đứng làm âm đầu rỗng. ㅇ ở 받침 đọc như âm ng. Khi sau 받침 là âm tiết bắt đầu bằng ㅇ, phụ âm cuối thường nối sang âm tiết sau, như 밥을."),
      bar(...["밥을","한국어","학교","같이"].map(word=>button(word,()=>say(word),signal,{lang:"ko"})))));
  }else{
    const table=await load.get("zh-pinyin",signal);
    if(signal.aborted)return;
    const initials=["","b","p","m","f","d","t","n","l","g","k","h","j","q","x","zh","ch","sh","r","z","c","s","y","w"];
    const initialOf=s=>s.match(/^(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])/)?.[0]||"";
    const finalOf=s=>s.slice(initialOf(s).length);
    const finals=[...new Set(Object.keys(table).map(finalOf))].sort();
    const filter=select([["*","Tất cả"],...initials.map(x=>[x,x||"Không có"])],"*","Lọc âm đầu");
    const scroll=node("div",null,{class:"nx-table"}),detail=node("div",null,{class:"nx-box"});
    const open=key=>{
      detail.replaceChildren(node("h3",key),bar(...(table[key]||[null,null,null,null]).map((sample,i)=>sample?button(sample[0]+" · "+sample[1],()=>say(sample[1]),signal):node("span","Thanh "+(i+1)+" · chưa có ví dụ"))));
    };
    const draw=()=>{
      const grid=node("table"),hdr=grid.insertRow();
      for(const v of ["Thanh mẫu",...finals])hdr.append(node("th",v,{scope:"col"}));
      for(const initial of initials.filter(i=>filter.value==="*"||i===filter.value)){
        const row=grid.insertRow();row.append(node("th",initial||"∅",{scope:"row"}));
        for(const final of finals){
          const key=initial+final,cell=row.insertCell();
          if(initialOf(key)===initial&&Object.hasOwn(table,key))cell.append(button(key,()=>open(key),signal));
          else cell.textContent="·";
        }
      }
      scroll.replaceChildren(grid);
    };
    filter.addEventListener("change",draw,{signal});draw();open("ma");
    panel.replaceChildren(title,section(field("Thanh mẫu",filter),detail,scroll,
      node("p","Thanh 1 ngang cao, thanh 2 đi lên, thanh 3 thấp rồi có thể đi lên khi đọc riêng, thanh 4 đi xuống. Trong nǐ hǎo, hai thanh 3 đứng liền nhau thường làm âm đầu đọc gần thanh 2. Bảng dùng cách viết Pinyin, giữ y/w như nhóm tra nhanh."),
      bar(...["妈","麻","马","骂","你好"].map(word=>button(word,()=>say(word),signal,{lang:"zh-CN"})))));
  }
}
