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
  const {code,panel,signal,say,load,go}=ctx;
  if(code==="en"){
    const tips=section(node("h3","Cấu trúc TOEIC Listening & Reading (Parts 1–7)"),makeTable(
      ["Phần","Tên phần","Mẹo làm bài nhanh"],
      [
        ["Part 1","Mô tả tranh","Chú ý chủ ngữ + động từ V-ing (hành động) hoặc be + V3 (trạng thái)."],
        ["Part 2","Hỏi & Đáp","Bắt đúng từ để hỏi (Who/Where/When/Why/How) trong 2 giây đầu."],
        ["Part 3–4","Hội thoại & Bài nói","Đọc trước câu hỏi và từ khóa trước khi nghe đoạn thoại."],
        ["Part 5","Hoàn thành câu","Xác định từ loại (N/V/Adj/Adv), thì, câu bị động, giới từ & liên từ."],
        ["Part 6","Hoàn thành đoạn","Đọc cả câu trước và sau chỗ trống để chọn từ nối chính xác."],
        ["Part 7","Đọc hiểu","Quét tiêu đề, người gửi/nhận, mốc thời gian và điều kiện ngoại lệ."]
      ]
    ));
    const ipa=section(node("h3","Cặp âm tiếng Anh dễ nhầm trong Listening"),makeTable(
      ["Cặp âm","Ví dụ","Ghi chú"],
      [
        ["/iː/ vs /ɪ/","leave vs live · sheet vs shit","Âm /iː/ dài và căng miệng hơn."],
        ["/æ/ vs /e/","bad vs bed · pan vs pen","Âm /æ/ mở hàm rộng hơn."],
        ["/θ/ vs /s/","think vs sink · path vs pass","Đặt nhẹ đầu lưỡi giữa hai răng cho /θ/."],
        ["Trọng âm từ","REcord (n.) vs reCORD (v.)","Danh từ thường nhấn âm đầu, động từ nhấn âm hai."]
      ]
    ));
    panel.replaceChildren(node("h3","Nền tảng · IPA & Chiến thuật TOEIC"),
      section(node("p","Dùng tai nghe và kết hợp tab Nghe & Shadowing + Luyện đề Parts 1–7 để làm quen ngữ điệu công sở quốc tế."),
        bar(...["meeting","schedule","deadline","contract","invoice","approval"].map(w=>button(w,()=>say(w),signal,{lang:"en-US"})))),
      tips,ipa);
    return;
  }
  const title=node("h3",code==="ja"?"Nền tảng · Kana, Bộ thủ & Chia thể":code==="zh"?"Nền tảng · Pinyin, Bộ thủ & Hán–Việt":"Nền tảng · Hangul, Biến âm & Chia đuôi");
  const makeTable=(headers,bodyRows)=>{
    const wrap=node("div",null,{class:"nx-table"}),tbl=node("table"),h=tbl.createTHead().insertRow();
    headers.forEach(text=>h.append(node("th",text,{scope:"col"})));
    const tb=tbl.createTBody();
    for(const r of bodyRows){
      const tr=tb.insertRow();
      r.forEach((cell,idx)=>tr.append(idx===0?node("th",cell,{scope:"row"}):node("td",cell)));
    }
    wrap.append(tbl);return wrap;
  };
  const makeRadicalsSection=async()=>{
    if(code==="ko")return null;
    try{
      const rads=await load.get("radicals",signal);
      if(signal.aborted||!Array.isArray(rads)||!rads.length)return null;
      const q=node("input",null,{type:"search",placeholder:"Tìm bộ thủ (ký tự, Hán Việt, nghĩa)…","aria-label":"Tìm bộ thủ"});
      const grid=node("div",null,{class:"nx-radical-grid"});
      const info=node("div",null,{class:"nx-box"});
      const render=()=>{
        const needle=q.value.trim().toLowerCase();
        const items=rads.map((r,i)=>({r,id:i+1})).filter(({r,id})=>!needle||`${id} ${r.g} ${r.v||""} ${r.d||""}`.toLowerCase().includes(needle));
        grid.replaceChildren(...items.map(({r,id})=>{
          const btn=button("",()=>{
            info.replaceChildren(
              node("h3",`Bộ ${id} · ${r.g} (${r.v||"Chưa có Hán Việt"})`),
              node("p",[r.d&&"Nghĩa: "+r.d,r.s&&"Số nét: "+r.s].filter(Boolean).join(" · ")),
              bar(button("Tra chữ chứa bộ này",()=>go("dictionary",{q:r.g,rad:id}),signal))
            );
          },signal,{class:"nx-rad-item",title:`Bộ ${id}: ${r.v||r.d||""}`});
          btn.append(node("span",r.g,{class:"nx-rad-glyph",lang:ctx.course.lang}),node("small",`${id}${r.v?" · "+r.v:""}`));
          return btn;
        }));
      };
      q.addEventListener("input",render,{signal});render();
      return section(node("h3",`Bảng ${rads.length} bộ thủ tương tác`),bar(q),info,grid);
    }catch{return null;}
  };
  if(code==="ja"){
    const toggle=select([["hira","Hiragana"],["kata","Katakana"],["blend","Âm ghép"]],"hira","Bảng kana");
    const group=node("div",null,{class:"nx-chart"}), detail=node("p");
    const draw=()=>{
      const chars=toggle.value==="blend"?[...kanaMap.keys()].filter(k=>k.length===2&&k===k.normalize()&&/[ぁ-ゖ]/.test(k))
        :rows.flatMap(([x])=>[...x]).map(c=>toggle.value==="kata"?kata(c):c);
      group.replaceChildren(...chars.map(c=>button(c,()=>{detail.textContent=c+" · "+romaji(c);say(c);},signal,{lang:"ja",title:romaji(c)})));
    };
    toggle.addEventListener("change",draw,{signal});draw();
    const conj=section(node("h3","Bảng chia thể động từ nhanh"),makeTable(
      ["Nhóm / Mẫu","Từ điển","ます (lịch sự)","て (nối/nhờ)","た (quá khứ)","ない (phủ định)","可能 (có thể)"],
      [
        ["Nhóm 1 (u→i/a/e)","書く (kaku)","書きます","書いて","書いた","書かない","書ける"],
        ["Nhóm 1 (む/ぶ/ぬ)","飲む (nomu)","飲みます","飲んで","飲んだ","飲まない","飲める"],
        ["Nhóm 1 (る/つ/う)","買う (kau)","買います","買って","買った","買わない","買える"],
        ["Nhóm 2 (い/える)","食べる (taberu)","食べます","食べて","食べた","食べない","食べられる"],
        ["Nhóm 3 (bất quy tắc)","する / 来る","します / 来ます","して / 来て","した / 来た","しない / 来ない","できる / 来られる"]
      ]
    ));
    const hv=section(node("h3","Mẹo chuyển âm Hán–Việt → Âm On"),makeTable(
      ["Hán–Việt","Gợi ý âm On","Ví dụ"],
      [
        ["Đuôi -n / -ng","Thường là -n hoặc trường âm -u","新 (TÂN) → シン · 東 (ĐÔNG) → トウ"],
        ["Đuôi -t / -c / -p","Thường là -tsu / -ku / -chi","学 (HỌC) → ガク · 日 (NHẬT) → ニチ"],
        ["Đầu h-/kh-","Thường là k-/g-","海 (HẢI) → カイ · 開 (KHAI) → カイ"],
        ["Đầu d-/gi-/tr-","Thường là j-/ch-/t-","字 (TỰ) → ジ · 中 (TRUNG) → チュウ"]
      ]
    ));
    const keigo=section(node("h3","Bảng kính ngữ (Keigo) thường gặp"),makeTable(
      ["Ý nghĩa","Thường (普通)","Tôn kính (尊敬語)","Khiêm nhường (謙譲語)"],
      [
        ["Làm","する","なさる","いたす"],
        ["Đi / Đến","行く / 来る","いらっしゃる","まいる"],
        ["Ăn / Uống","食べる / 飲む","召し上がる","いただく"],
        ["Nói","言う","おっしゃる","申す"],
        ["Xem / Biết","見る / 知る","ご覧になる / ご存知だ","拝見する / 存じている"],
        ["Đưa / Nhận","あげる / もらう","くださる (cho tôi)","差し上げる / いただく"]
      ]
    ));
    const accentSamples=[
      {w:"はし (0 · 平板)",pat:[0,1,1],note:"Mép / cạnh (端 — は↑し→ は↑しが)"},
      {w:"はし (1 · 頭高)",pat:[1,0,0],note:"Đầu cao (đũa ăn — は↑し↓)"},
      {w:"はし (2 · 尾高)",pat:[0,1,0],note:"Cuối cao (cây cầu — は↑し↓ が)"},
      {w:"あめ (1 · 頭高)",pat:[1,0],note:"Mưa (あ↑め↓)"},
      {w:"あめ (0 · 平板)",pat:[0,1,1],note:"Kẹo (あ↑め→)"}
    ];
    const pitchBox=node("div",null,{class:"nx-pitch-list"});
    for(const item of accentSamples){
      const row=node("div",null,{class:"nx-pitch-row"});
      const ns="http://www.w3.org/2000/svg";
      const svg=document.createElementNS(ns,"svg");
      svg.setAttribute("viewBox",`0 0 ${item.pat.length*30} 36`);svg.setAttribute("width",String(item.pat.length*30));svg.setAttribute("height","36");
      svg.setAttribute("aria-hidden","true");
      const pts=item.pat.map((h,i)=>`${i*30+15},${h?8:28}`).join(" ");
      const poly=document.createElementNS(ns,"polyline");
      poly.setAttribute("points",pts);poly.setAttribute("fill","none");poly.setAttribute("stroke","currentColor");poly.setAttribute("stroke-width","2.2");
      svg.append(poly);
      item.pat.forEach((h,i)=>{
        const dot=document.createElementNS(ns,"circle");
        dot.setAttribute("cx",String(i*30+15));dot.setAttribute("cy",String(h?8:28));dot.setAttribute("r","3.5");dot.setAttribute("fill","currentColor");
        svg.append(dot);
      });
      const txt=node("div");txt.append(node("strong",item.w,{lang:"ja"}),node("p",item.note,{class:"nx-muted"}));
      row.append(svg,txt);pitchBox.append(row);
    }
    const pitch=section(node("h3","Từ điển trọng âm (Pitch Accent) minh họa"),pitchBox);
    const radSection=await makeRadicalsSection();
    panel.replaceChildren(title,section(field("Bảng chữ",toggle),group,detail,
      node("p","っ/ッ làm phụ âm tiếp theo kéo dài, chẳng hạn きって. Trường âm có thể phân biệt nghĩa, như おばさん và おばあさん. Trong Katakana, ー kéo dài nguyên âm đứng trước.")),conj,keigo,pitch,hv,...(radSection?[radSection]:[]));
  }else if(code==="ko"){
    const ini=select(hangulInitial.map(x=>[x,x]),"ㄱ","Phụ âm đầu");
    const vow=select(hangulVowel.map(x=>[x,x]),"ㅏ","Nguyên âm");
    const end=select(hangulFinal.map(x=>[x,x||"Không có"]), "","받침");
    const output=node("output",null,{class:"nx-term",lang:"ko"});
    const draw=()=>{output.textContent=hangul(ini.value,vow.value,end.value);};
    for(const input of [ini,vow,end])input.addEventListener("change",draw,{signal});
    draw();
    const soundRules=section(node("h3","Quy tắc biến âm 받침 thường gặp"),makeTable(
      ["Quy tắc","Cơ chế","Ví dụ (viết → đọc)"],
      [
        ["Nối âm (연음)","받침 gặp nguyên âm ㅇ","밥을 → 바블 · 한국어 → 한구거"],
        ["Mũi hóa (비음화)","ㄱ/ㄷ/ㅂ gặp ㄴ/ㅁ","국민 → 궁민 · 합니다 → 함니다 · 먹는다 → 멍는다"],
        ["Căng âm (경음화)","ㄱ/ㄷ/ㅂ gặp ㄱ/ㄷ/ㅂ/ㅅ/ㅈ","학교 → 학꾜 · 학생 → 학쌩 · 있다 → 읻따"],
        ["Vòm hóa (구개음화)","ㄷ/ㅌ gặp 이","같이 → 가치 · 굳이 → 구지"]
      ]
    ));
    const endings=section(node("h3","Bảng chia đuôi câu cơ bản"),makeTable(
      ["Ý nghĩa","Quy tắc","Ví dụ"],
      [
        ["Hiện tại lịch sự","-아요 / -어요 / 해요","가다 → 가요 · 먹다 → 먹어요 · 하다 → 해요"],
        ["Quá khứ lịch sự","-았어요 / -었어요 / 했어요","가다 → 갔어요 · 먹다 → 먹었어요"],
        ["Tương lai / dự định","-(으)ㄹ 거예요","가다 → 갈 거예요 · 먹다 → 먹을 거예요"],
        ["Nối câu 'và' / 'nếu'","-고 / -(으)면","먹고 (ăn và) · 가면 (nếu đi)"]
      ]
    ));
    panel.replaceChildren(title,section(bar(field("Âm đầu",ini),field("Nguyên âm",vow),field("받침",end)),output,
      bar(button("Nghe âm tiết",()=>say(output.textContent),signal)),
      node("p","ㅇ ở đầu âm tiết đứng làm âm đầu rỗng. ㅇ ở 받침 đọc như âm ng. Khi sau 받침 là âm tiết bắt đầu bằng ㅇ, phụ âm cuối thường nối sang âm tiết sau, như 밥을."),
      bar(...["밥을","한국어","학교","같이"].map(word=>button(word,()=>say(word),signal,{lang:"ko"})))),soundRules,endings);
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
    const hvRules=section(node("h3","Mẹo chuyển âm Hán–Việt → Pinyin"),makeTable(
      ["Hán–Việt","Gợi ý Pinyin","Ví dụ"],
      [
        ["Đuôi -n / -ng","Giữ -n / -ng","人 (nhân) → rén · 中 (trung) → zhōng"],
        ["Đầu b-/p-/ph-","Thường là b-/p-/f-","本 (bản) → běn · 发 (phát) → fā"],
        ["Đầu t-/tr-/đ-","Thường là z-/c-/zh-/ch-/d-","子 (tử) → zǐ · 大 (đại) → dà"],
        ["Biến điệu 一 / 不","Trước thanh 4 đọc thanh 2","一个 yí gè · 不是 bú shì"]
      ]
    ));
    const radSection=await makeRadicalsSection();
    panel.replaceChildren(title,section(detail,desktop,mobile,
      node("p","Thanh 1 ngang cao, thanh 2 đi lên, thanh 3 thấp rồi có thể đi lên khi đọc riêng, thanh 4 đi xuống. Trong nǐ hǎo, hai thanh 3 đứng liền nhau thường làm âm đầu đọc gần thanh 2. Bảng dùng cách viết Pinyin, giữ y và w như nhóm tra nhanh.",{class:"nx-muted"}),
      bar(...["妈","麻","马","骂","你好"].map(word=>action("audio",word,()=>say(word),signal,{lang:"zh-CN"})))),hvRules,...(radSection?[radSection]:[]));
  }
}
