import {action,bar,button,field,node,section,select} from "./ui.js";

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
    const families=[
      ["môi",["b","p","m","f"]],["đầu lưỡi",["d","t","n","l"]],["gốc lưỡi",["g","k","h"]],
      ["mặt lưỡi",["j","q","x"]],["uốn lưỡi",["zh","ch","sh","r"]],["răng",["z","c","s"]],["y / w / ∅",["y","w",""]]
    ];
    const initials=families.flatMap(([,values])=>values);
    const initialOf=s=>s.match(/^(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])/)?.[0]||"";
    const finalOf=s=>s.slice(initialOf(s).length);
    const finals=[...new Set(Object.keys(table).map(finalOf))].sort();
    const filter=select(initials.map(x=>[x,x||"Không có"]),"m","Lọc âm đầu");
    const mobile=node("div",null,{class:"nx-pinyin-mobile"});
    const chips=node("div",null,{class:"nx-chart","aria-label":"Âm tiết của thanh mẫu"});
    mobile.append(bar(field("Thanh mẫu",filter)),chips);
    const desktop=node("div",null,{class:"nx-pinyin-desktop"});
    const groups=node("div",null,{class:"nx-pinyin-groups","aria-label":"Nhóm thanh mẫu"});
    const scroll=node("div",null,{class:"nx-table",tabindex:"0",role:"region","aria-label":"Bảng thanh mẫu và vận mẫu, cuộn ngang để xem"});
    desktop.append(groups,scroll);
    const detail=node("div",null,{class:"nx-box"});
    let selected="ma",family=-1;
    function open(key){
      selected=key;
      for(const el of panel.querySelectorAll("[data-syllable]"))el.setAttribute("aria-pressed",String(el.dataset.syllable===key));
      const sounds=node("div",null,{class:"nx-pinyin-sounds"});
      const tones=table[key]||[null,null,null,null];
      for(const [i,sample] of tones.entries()){
        if(!sample){sounds.append(node("span","Thanh "+(i+1)+" · chưa có ví dụ",{class:"nx-muted"}));continue;}
        const control=button("",()=>say(sample[1]),signal,{"aria-label":`Nghe ${sample[0]} · ${sample[1]}`});
        control.append(node("small","Thanh "+(i+1)),node("strong",sample[0]+" · "+sample[1],{lang:"zh-CN"}));sounds.append(control);
      }
      detail.replaceChildren(node("h3",key),sounds);
    }
    function syllable(key){
      return button(key,()=>open(key),signal,{"data-syllable":key,"aria-pressed":key===selected});
    }
    function drawGrid(){
      const chosen=family<0?initials:families[family][1];
      const endings=finals.filter(final=>chosen.some(initial=>{
        const key=initial+final;return initialOf(key)===initial&&Object.hasOwn(table,key);
      }));
      const grid=node("table");
      const hdr=grid.createTHead().insertRow();
      for(const value of ["Thanh mẫu",...endings])hdr.append(node("th",value,{scope:"col"}));
      const body=grid.createTBody();
      for(const initial of chosen){
        const row=body.insertRow();
        const label=families.find(([,members])=>members.includes(initial))[0];
        row.append(node("th",initial||"∅",{scope:"row",title:"Nhóm "+label}));
        for(const ending of endings){
          const key=initial+ending,cell=row.insertCell();
          if(initialOf(key)===initial&&Object.hasOwn(table,key))cell.append(syllable(key));
          else cell.textContent="·";
        }
      }
      scroll.replaceChildren(grid);scroll.scrollLeft=0;scroll.scrollTop=0;
      for(const [i,control] of [...groups.children].entries())control.setAttribute("aria-pressed",String(i===family+1));
    }
    function drawMobile(){
      const keys=Object.keys(table).filter(key=>initialOf(key)===filter.value).sort();
      if(keys.length&&!keys.includes(selected))open(keys[0]);
      chips.replaceChildren(...keys.map(syllable));
    }
    groups.append(...[["Tất cả",-1],...families.map(([label],i)=>[label.charAt(0).toUpperCase()+label.slice(1),i])]
      .map(([label,i])=>button(label,()=>{family=i;drawGrid();},signal,{"aria-pressed":i===family})));
    filter.addEventListener("change",drawMobile,{signal});
    drawGrid();drawMobile();open("ma");
    panel.replaceChildren(title,section(detail,desktop,mobile,
      node("p","Thanh 1 ngang cao, thanh 2 đi lên, thanh 3 thấp rồi có thể đi lên khi đọc riêng, thanh 4 đi xuống. Trong nǐ hǎo, hai thanh 3 đứng liền nhau thường làm âm đầu đọc gần thanh 2. Bảng dùng cách viết Pinyin, giữ y và w như nhóm tra nhanh.",{class:"nx-muted"}),
      bar(...["妈","麻","马","骂","你好"].map(word=>action("audio",word,()=>say(word),signal,{lang:"zh-CN"})))));
  }
}
