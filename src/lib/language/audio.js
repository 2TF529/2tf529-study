import {bar,button,field,node,section,select,speak,stopSpeak} from "./ui.js";

export function mountAudio(ctx){
  const {panel,lesson,course,code,signal,notice}=ctx;
  const lines=lesson.reading?.sentences || lesson.words.map(w=>[w.example,w.exampleVi]);
  const accent=code==="en"?select([["en-US","Giọng Mỹ (US)"],["en-GB","Giọng Anh (UK)"]],"en-US","Giọng phát âm"):null;
  const activeLang=()=>accent?accent.value:course.lang;
  const speed=node("input",null,{type:"range",min:.5,max:1.5,step:.1,value:1});
  const tempo=node("output","1×");
  const a=node("input",null,{type:"number",min:1,max:lines.length,value:1});
  const b=node("input",null,{type:"number",min:1,max:lines.length,value:Math.min(lines.length,2)});
  const subtitles=node("input",null,{type:"checkbox",checked:true}),translation=node("input",null,{type:"checkbox",checked:true});
  const phonetics=node("input",null,{type:"checkbox"});
  const message=node("p",null,{role:"status"});
  const audio=node("audio",null,{controls:true,hidden:true,preload:"none"});
  let cycle=0,stream,recorder,url,starting=false,recordId=0,stopTimer;
  const play=(index,end,loopStart,run)=>{
    if(signal.aborted||run!==cycle)return;
    const res=speak(lines[index][0],activeLang(),speed.valueAsNumber,()=>{
      if(run!==cycle)return;
      if(index<end)play(index+1,end,loopStart,run);
      else if(loopStart!==null)play(loopStart,end,loopStart,run);
    });
    if(!res)message.textContent="Thiết bị chưa có giọng đọc cục bộ cho "+activeLang()+". Không gửi văn bản lên mạng.";
    else if(res.fallback)message.textContent=`Đang dùng giọng thay thế cục bộ: ${res.name} (${res.lang}).`;
  };
  if(window.speechSynthesis?.addEventListener){
    const onVoices=()=>{if(accent)message.textContent="";};
    window.speechSynthesis.addEventListener("voiceschanged",onVoices,{signal});
  }
  function stop(){cycle++;stopSpeak();}
  const articles=lines.map(([original,vi],idx)=>{
    const article=node("article"),src=node("p",original,{lang:course.lang}),translated=node("p",vi,{class:"nx-muted"});
    const word=lesson.words.find(w=>w.example===original);
    const roma=node("p",word?.reading?"Phiên âm từ khóa: "+word.reading:"Chưa có phiên âm cho cả câu.",{hidden:true});
    article.append(src,translated,roma,bar(button("Phát câu "+(idx+1),()=>{stop();play(idx,idx,null,cycle);},signal)));
    for(const [input,target] of [[subtitles,src],[translation,translated],[phonetics,roma]]){
      input.addEventListener("change",()=>{target.hidden=!input.checked;},{signal});
    }
    return article;
  });
  speed.addEventListener("input",()=>{tempo.textContent=speed.value+"×";},{signal});
  function clear(){
    audio.pause();audio.removeAttribute("src");audio.hidden=true;audio.load();
    if(url)URL.revokeObjectURL(url);url=null;
  }
  function stopRecording(){
    clearTimeout(stopTimer);
    if(recorder?.state==="recording")recorder.stop();
    stream?.getTracks().forEach(track=>track.stop());stream=null;
  }
  const recording=button("Thu giọng",async()=>{
    if(starting)return;
    if(recorder?.state==="recording"){stopRecording();return;}
    if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==="undefined"){message.textContent="Trình duyệt chưa hỗ trợ thu âm trên trang này.";return;}
    stop();clear();starting=true;
    const id=++recordId;
    try{
      const input=await navigator.mediaDevices.getUserMedia({audio:true});
      if(signal.aborted||recordId!==id){input.getTracks().forEach(t=>t.stop());return;}
      stream=input;
      recorder=new MediaRecorder(stream);
      const chunks=[];
      recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
      recorder.onstop=()=>{
        if(signal.aborted||recordId!==id)return;
        clear();
        if(!chunks.length){message.textContent="Không có dữ liệu thu âm.";return;}
        url=URL.createObjectURL(new Blob(chunks,{type:recorder.mimeType}));audio.src=url;audio.hidden=false;
        message.textContent="Bản thu nằm trong tab này. Bạn có thể nghe lại để tự đối chiếu.";
        recording.textContent="Thu giọng";ctx.skill("listening");
      };
      recorder.start(1000);recording.textContent="Dừng ghi";
      stopTimer=setTimeout(stopRecording,120000);
      message.textContent="Đang thu giọng. Một lượt ghi tối đa 2 phút.";
    }catch{stopRecording();message.textContent="Không mở được micro. Kiểm tra quyền micro cho trang học.";}
    finally{starting=false;}
  },signal);
  signal.addEventListener("abort",()=>{stop();stopRecording();clear();},{once:true});
  panel.replaceChildren(node("h3","Nghe và Shadowing · "+lesson.title),
    section(bar(...(accent?[field("Giọng đọc",accent)]:[]),field("Tốc độ",speed),tempo,field("Câu A",a),field("Câu B",b),
      button("Lặp A–B",()=>{
        const start=a.valueAsNumber-1,end=b.valueAsNumber-1;
        if(!Number.isInteger(start)||!Number.isInteger(end)||start<0||end<start||end>=lines.length){notice("Chọn khoảng câu A–B hợp lệ.");return;}
        stop();play(start,end,start,cycle);
      },signal),button("Dừng phát",stop,signal)),
      bar(field("Câu gốc",subtitles),field("Bản dịch",translation),field("Phiên âm có sẵn",phonetics),recording,
        button("Xóa bản thu",()=>{recordId++;stopRecording();clear();recording.textContent="Thu giọng";message.textContent="Đã xóa bản thu.";},signal)),audio,message,
      node("p","Phát âm dùng giọng cục bộ của hệ điều hành nếu có. Bản thu tự đối chiếu, không chấm điểm phát âm.",{class:"nx-muted"})),
    section(...articles));
}
