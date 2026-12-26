import {newState} from "./engine.mjs";

const DB="2tf529:language:progress";
export function progressStore(code){
  const id=code;
  let connection;
  const open=()=>connection||=(new Promise((resolve,reject)=>{
    const req=indexedDB.open(DB,1);
    req.onupgradeneeded=()=>req.result.createObjectStore("courses");
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>reject(new Error("Trình duyệt không mở được kho tiến độ."));
    req.onblocked=()=>reject(new Error("Hãy đóng tab Nuốt ngoại ngữ khác rồi thử lại."));
  }));
  async function run(update){
    const db=await open();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction("courses",update?"readwrite":"readonly"),store=tx.objectStore("courses");
      const get=store.get(id);
      let state;
      get.onsuccess=()=>{
        try{
          state=get.result||newState();
          if(update){state=update(state)||state;store.put(state,id);}
        }catch(error){tx.abort();reject(error);}
      };
      tx.oncomplete=()=>resolve(state);
      tx.onabort=tx.onerror=()=>reject(new Error("Chưa lưu được tiến độ lên thiết bị."));
    });
  }
  return {read:()=>run(),change:apply=>run(apply)};
}

const PREFIX="2tf529:language:data:";
export function loader(revision){
  const disk=PREFIX+revision;
  const memory=new Map();
  let writes=Promise.resolve();
  return {
    async get(name,signal){
      if(!/^[a-z\d-]+$/.test(name))throw new Error("Mã nội dung không hợp lệ.");
      if(memory.has(name)){
        const value=memory.get(name);memory.delete(name);memory.set(name,value);return value;
      }
      const url="/language/data/"+name+".json?r="+revision;
      let cache;
      try{cache=await caches.open(disk);}catch{}
      let cached;
      try{cached=await cache?.match(url);}catch{}
      const response=cached||await fetch(url,{signal});
      if(!response.ok)throw new Error("Chưa tải được phần này. Kết nối mạng rồi thử lại.");
      const copy=!cached&&cache?response.clone():null;
      const content=await response.json();
      if(signal?.aborted)throw new DOMException("Aborted","AbortError");
      if(copy)writes=writes.then(async()=>{
        if((await copy.clone().blob()).size>1.5*1024*1024)return;
        await cache.put(url,copy);
        const keys=await cache.keys();
        await Promise.all(keys.slice(0,Math.max(0,keys.length-9)).map(key=>cache.delete(key)));
        for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==disk)await caches.delete(key);
      }).catch(()=>{});
      memory.set(name,content);
      if(memory.size>5)memory.delete(memory.keys().next().value);
      return content;
    },
    async clear(){
      await writes;
      memory.clear();
      for(const key of await caches.keys())if(key.startsWith(PREFIX))await caches.delete(key);
    }
  };
}
