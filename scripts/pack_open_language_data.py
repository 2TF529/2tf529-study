"""Pack open EDRDG, KanjiVG, Unihan and Make Me a Hanzi data. Inputs are pinned in docs."""
import argparse
from collections import Counter
from gzip import open as gzopen
import json
from pathlib import Path
import re
import unicodedata
from xml.etree import ElementTree as ET
from zipfile import ZipFile


def pack(source, target):
    target.mkdir(parents=True,exist_ok=True)
    def save(name,data):
        (target/(name+'.json')).write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf-8',newline='\n')
    def han(text):
        return ''.join(dict.fromkeys(re.findall(r'[\u3400-\u9fff\U00020000-\U000323af]',text or '')))
    with gzopen(source/'kanjidic2.xml.gz','rb') as stream:
        j=ET.parse(stream).getroot()
    common=[]
    korean=[]
    kd={}
    for e in j.findall('character'):
        char=e.findtext('literal')
        read=lambda key:' '.join(dict.fromkeys(n.text for n in e.findall(f'.//reading[@r_type="{key}"]') if n.text))
        vi=read('vietnam')
        ko=read('korean_h')
        if ko or vi:
            korean.append({'g':char,'r':ko,'rom':read('korean_r'),'v':vi})
        rank=int(e.findtext('misc/freq') or 10000)
        grade=int(e.findtext('misc/grade') or 0)
        jlpt=e.findtext('misc/jlpt')
        meanings='; '.join(n.text for n in e.findall('.//meaning') if not n.attrib and n.text)
        entry={'g':char,'on':read('ja_on'),'kun':read('ja_kun'),'v':vi,'d':meanings,
               's':[int(n.text) for n in e.findall('misc/stroke_count')],
               'b':int(e.findtext("radical/rad_value[@rad_type='classical']") or 0),'j':jlpt}
        kd[char]=entry
        if grade in (1,2,3,4,5,6,8) or jlpt:
            common.append((char,rank))
    lesson_chars={}
    for code in ('ja','zh','ko'):
        lesson_chars[code]=set()
        for f in target.glob(code+'-lesson-*.json'):
            for lesson in json.loads(f.read_text(encoding='utf8')):
                for word in lesson['words']:
                    lesson_chars[code].update(han(word['term']))
    ja_ids=[char for char,_ in sorted(common,key=lambda item:(item[1],item[0]))]
    # Include the reference audit characters using independently licensed records.
    stroke_review=set("逢飴迂襖迦櫛倦榊穿噌腿辿槌辻這樋瀕娩迄儲煉")
    ja_ids=list(dict.fromkeys(ja_ids+sorted((lesson_chars['ja']|stroke_review)&kd.keys())))
    ja=[kd[char] for char in ja_ids]
    save('ja-dict', {'source':'KANJIDIC2 / EDRDG','items':ja})
    save('ko-dict', {'source':'KANJIDIC2 / EDRDG','items':korean})

    props={}
    tags={'kMandarin','kDefinition','kVietnamese','kSimplifiedVariant','kTraditionalVariant','kTotalStrokes','kRSUnicode','kTGH','kFrequency'}
    with ZipFile(source/'Unihan.zip') as archive:
        for name in archive.namelist():
            if not name.endswith('.txt'):continue
            for line in archive.read(name).decode().splitlines():
                if not line.startswith('U+'):continue
                code,tag,value=line.split('\t',2)
                if tag in tags:props.setdefault(chr(int(code[2:],16)),{})[tag]=value
    def radical(char):
        vals=props.get(char,{})
        rs=vals.get('kRSUnicode','0.0').split()[0].split('.')[0].strip("'")
        return int(rs) if rs.isdigit() else 0
    def variants(data):
        return ''.join(dict.fromkeys(chr(int(m,16)) for m in re.findall(r'U\+([\dA-F]{4,6})',
                 data.get('kSimplifiedVariant','')+' '+data.get('kTraditionalVariant',''))))
    graphics={}
    with (source/'graphics.txt').open(encoding='utf-8') as stream:
        for line in stream:
            d=json.loads(line)
            if d['strokes'] and len(d['strokes'])==len(d['medians']):
                graphics[d['character']]=[d['strokes'],d['medians']]
    def chinese_priority(c):
        data=props.get(c,{})
        number=data.get('kTGH','9999').split()[0].split(':')[0]
        return (int(data.get('kFrequency','9')),int(number) if number.isdigit() else 9999,ord(c))
    zh_ids=sorted(set([c for c in graphics if props.get(c,{}).get('kMandarin')]),key=chinese_priority)[:2980]
    zh_ids=list(dict.fromkeys(zh_ids+sorted(lesson_chars['zh']&props.keys())))
    zh=[]
    for c in zh_ids:
        d=props[c]
        zh.append({'g':c,'r':d.get('kMandarin',''),'v':d.get('kVietnamese',''),'d':d.get('kDefinition',''),
                   'q':variants(d),'s':len(graphics[c][0]) if c in graphics else None,'b':radical(c)})
    save('zh-dict', {'source':'Unihan 17.0','items':zh})
    pinyin={}
    tone_map={'\u0304':0,'\u0301':1,'\u030c':2,'\u0300':3}
    for char in sorted(props,key=chinese_priority):
        reading=props[char].get('kMandarin','')
        if not reading or ' ' in reading:continue
        nfd=unicodedata.normalize('NFD',reading.lower()).replace('u\u0308','ü')
        plain=''.join(c for c in nfd if not unicodedata.combining(c))
        marked=next((tone_map[c] for c in nfd if c in tone_map),None)
        if marked is not None and re.fullmatch('[a-zü]{1,7}',plain):
            item=pinyin.setdefault(plain,[None]*4)
            if item[marked] is None:item[marked]=[unicodedata.normalize('NFC',reading.lower()),char]
    save('zh-pinyin',pinyin)
    radicals=[]
    for i in range(214):
        glyph=unicodedata.normalize('NFKC',chr(0x2f00+i))
        d=props.get(glyph,{})
        radicals.append({'g':glyph,'v':d.get('kVietnamese') or kd.get(glyph,{}).get('v',''),
                         'd':d.get('kDefinition') or kd.get(glyph,{}).get('d','')})
    save('radicals',radicals)
    buckets=[{} for _ in range(5)]
    mismatches=[]
    with ZipFile(source/'kanjivg.zip') as archive:
        names={n.split('/')[-1]:n for n in archive.namelist() if '/kanji/' in n and n.endswith('.svg')}
        for c in ja_ids:
            filename=names.get(f'{ord(c):05x}.svg')
            if not filename:continue
            raw=archive.read(filename).decode('utf-8')
            paths=re.findall(r'<path\b[^>]*\bd="([Mm][^"]+)"',raw)
            comps=han(''.join(re.findall(r'kvg:element="([^"]+)"',raw))).replace(c,'')
            if not paths:continue
            buckets[ord(c)%5][c]=[paths,comps]
            expected=kd[c]['s']
            if expected and len(paths)!=expected[0]:
                mismatches.append([c,expected,len(paths),'alternate' if len(paths) in expected[1:] else 'different-source'])
    for index,items in enumerate(buckets):save(f'ja-strokes-{index}',items)
    for index in range(8):save(f'zh-strokes-{index}',{c:graphics[c] for c in zh_ids if c in graphics and ord(c)%8==index})
    save('ja-stroke-audit',mismatches)
    print(json.dumps({'ja':len(ja),'ko':len(korean),'zh':len(zh),'radicals':len(radicals),
                      'radicals_with_meaning':sum(bool(d['d']) for d in radicals),'ja_strokes':sum(map(len,buckets)),
                      'zh_strokes':sum(c in graphics for c in zh_ids),'ja_variant_count':dict(Counter(row[3] for row in mismatches)),
                      'edrdg':j.findtext('header/database_version')},ensure_ascii=False))


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('source',type=Path);p.add_argument('target',type=Path)
    args=p.parse_args()
    pack(args.source,args.target)
