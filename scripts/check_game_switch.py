from playwright.sync_api import sync_playwright
import threading,http.server,os
from pathlib import Path
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a): pass
 def end_headers(self):
  if self.path.split('?')[0].endswith(('.html','/')):
   self.send_header("Content-Security-Policy",csp[int('/nuot-ngoai-ngu/' in self.path)])
  super().end_headers()
os.chdir(Path(__file__).resolve().parents[1] / 'dist')
csp=[x.split(': ',1)[1] for x in Path('_headers').read_text(encoding='utf8').splitlines() if x.strip().startswith('Content-Security-Policy:')]
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=s.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(s.server_port)
with sync_playwright() as pw:
 b=pw.chromium.launch(channel="chrome",headless=True)
 p=b.new_page(service_workers='block')
 p.set_default_timeout(2800)
 p.route("**/*",lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
 errors=set()
 p.on("pageerror",lambda e:errors.add(str(e)[:100]))
 p.on("response",lambda r:errors.add(str(r.status)+r.url[:130]) if r.status>=400 else None)
 p.on("console",lambda m:errors.add(m.text[:105]) if m.type=='error' and 'ERR_FAILED' not in m.text else None)
 p.add_init_script("""let ids=new Set(),frames=new Set();const si=setInterval,ci=clearInterval,raf=requestAnimationFrame,caf=cancelAnimationFrame;
 window.setInterval=(...a)=>{let id=si(...a);ids.add(id);return id};window.clearInterval=id=>{ids.delete(id);ci(id)};
 window.requestAnimationFrame=f=>{let id=raf(t=>{frames.delete(id);f(t)});frames.add(id);return id};window.cancelAnimationFrame=id=>{frames.delete(id);caf(id)};
 window.activeJobs=()=>[ids.size,frames.size]""")
 def go(path):
  p.goto(base+'/'+path,wait_until='domcontentloaded');p.wait_for_timeout(260)
 def click(name):p.get_by_role('button',name=name,exact=True).first.click()
 def jobs():
  p.wait_for_timeout(120);return p.evaluate('activeJobs()')
 go('nuot-ngoai-ngu/kanji.html?tab=words')
 p.wait_for_selector('[data-panel] button')
 for game in ['Rơi chữ','Tốc độ 60s','Đấu trí Bot']:
  for dest in ['Ghép cặp','Flashcard','Luyện tập']:
   start=jobs();click(game);during=jobs();click(dest);end=jobs()
   print(game,dest,start,during,end)
   if dest=='Flashcard':p.keyboard.press('Escape')
   assert end==start and during!=start
 print('errors',errors)
 assert not errors, errors
 b.close()
