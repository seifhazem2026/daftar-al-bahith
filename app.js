/* core: state, db, helpers, library, prompts, search, backup, settings */
var S={v:1,projects:[],refs:[],notes:[],files:[],prompts:[],qs:[],tl:[],mx:[],sn:[],lec:[],qa:[],tasks:[],ti:{},set:{style:'apa',offline:false,cur:''}};
var V={tab:'lib',sub:{},proj:null,pt:'files'};
var N=window.Native||null;
var IC={"lib": "<path d=\"M4 4.5A2.5 2.5 0 0 1 6.5 2H20v16H6.5A2.5 2.5 0 0 0 4 20.5zM6.5 20H20v2H6.5A2.5 2.5 0 0 1 4 19.5\"/>", "refs": "<path d=\"M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z\"/>", "write": "<path d=\"M3 17.3V21h3.7L18 9.7 14.3 6zM20.7 7a1 1 0 0 0 0-1.4l-2.3-2.3a1 1 0 0 0-1.4 0l-1.8 1.8L18.9 8.8z\"/>", "slides": "<path d=\"M3 4h18v12H3zM8 20h8M12 16v4\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/>", "prm": "<path d=\"M9 21h6v-1H9zM12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z\"/>", "folder": "<path d=\"M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"/>", "search": "<path d=\"M10 3a7 7 0 1 0 4.4 12.4l5.1 5.1 1.4-1.4-5.1-5.1A7 7 0 0 0 10 3zm0 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10z\"/>", "file": "<path d=\"M6 2h8l5 5v15H6zM14 2v6h5\" />", "note": "<path d=\"M5 3h14v18H5zM8 8h8M8 12h8M8 16h5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/>", "q": "<circle cx=\"12\" cy=\"12\" r=\"9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17v.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/>", "cal": "<path d=\"M4 5h16v16H4zM4 10h16M8 3v4M16 3v4\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/>", "mic": "<path d=\"M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/>"};
function ico(k,sz){return '<svg viewBox="0 0 24 24" width="'+(sz||22)+'" height="'+(sz||22)+'" fill="currentColor" style="vertical-align:middle">'+(IC[k]||'')+'</svg>'}
var EMO={'📚':'lib','🔖':'refs','📁':'folder','📝':'note','💡':'prm','❓':'q','🗓️':'cal','🔎':'search','⏳':'cal','📂':'folder'};

function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function $(s,r){return (r||document).querySelector(s)}
function toast(m){var t=$('#toast');t.textContent=m;t.className='on';clearTimeout(toast.t);toast.t=setTimeout(function(){t.className=''},2600)}
function dts(t){var d=new Date(t);return d.getFullYear()+'/'+(d.getMonth()+1)+'/'+d.getDate()}
/* ---- IndexedDB ---- */
var MEM={};
var DB={db:null,open:function(){return new Promise(function(res){if(N&&N.kvGet)return res();try{var q=indexedDB.open('daftar',1);q.onupgradeneeded=function(){q.result.createObjectStore('kv')};q.onsuccess=function(){DB.db=q.result;res()};q.onerror=function(){res()}}catch(e){res()}})},
 get:function(k){return new Promise(function(res){if(N&&N.kvGet){var v=N.kvGet(k);return res(v==null?null:v)}if(!DB.db)return res(MEM[k]==null?null:MEM[k]);var r=DB.db.transaction('kv').objectStore('kv').get(k);r.onsuccess=function(){res(r.result==null?null:r.result)};r.onerror=function(){res(null)}})},
 put:function(k,v){return new Promise(function(res){if(N&&N.kvPut){if(!N.kvPut(k,String(v)))toast(X('تعذر الحفظ: المساحة ممتلئة؟'));return res()}if(!DB.db){MEM[k]=v;return res()}var t=DB.db.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=function(){res()};t.onerror=function(){res()}})},
 del:function(k){return new Promise(function(res){if(N&&N.kvDel){N.kvDel(k);return res()}if(!DB.db){delete MEM[k];return res()}var t=DB.db.transaction('kv','readwrite');t.objectStore('kv').delete(k);t.oncomplete=function(){res()}})},
 keys:function(){return new Promise(function(res){if(N&&N.kvKeys)return res(JSON.parse(N.kvKeys()));if(!DB.db)return res(Object.keys(MEM));var r=DB.db.transaction('kv').objectStore('kv').getAllKeys();r.onsuccess=function(){res(r.result)}})}};
var svT=null;function save(){clearTimeout(svT);svT=setTimeout(function(){DB.put('state',JSON.stringify(S))},150)}
function saveNow(){clearTimeout(svT);return DB.put('state',JSON.stringify(S))}
/* ---- native file helpers ---- */
var pickCb={};window.onPicked=function(req,name){var f=pickCb[req];delete pickCb[req];if(!f)return;if(!name){f(null);return}var b=N.getPicked();N.clearPicked&&N.clearPicked();f({name:name,b64:b})}
var pq=100;
function pick(mimes,cb){if(N&&N.pick){var r=++pq;pickCb[r]=cb;N.pick(r,mimes);return}
 var i=document.createElement('input');i.type='file';i.onchange=function(){var f=i.files[0];if(!f)return cb(null);var rd=new FileReader();rd.onload=function(){var u=new Uint8Array(rd.result);cb({name:f.name,b64:b64enc(u)})};rd.readAsArrayBuffer(f)};i.click()}
var saveCb=null;window.onSaved=function(ok){toast(ok?X('تم الحفظ ✓'):X('لم يتم الحفظ'));if(saveCb){saveCb(ok);saveCb=null}}
function saveOut(name,mime,u8,cb){saveCb=cb||null;if(N&&N.save){N.save(name,mime,b64enc(u8));return}
 var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([u8],{type:mime}));a.download=name;document.body.appendChild(a);a.click();a.remove();toast(X('تم الحفظ ✓'))}
function savePdf(html,name){if(N&&N.pdf){N.pdf(html,name);return}var w=window.open('','_blank');if(w){w.document.write(html);w.document.close()}}
function copyTxt(t){if(N&&N.copy)N.copy(t);else if(navigator.clipboard)navigator.clipboard.writeText(t);toast(X('تم النسخ ✓'))}
var hq={};window.onHttp=function(id,code,txt){var f=hq[id];delete hq[id];f&&f(code,txt)};var hid=0;
function postJson(url,obj,cb){if(N&&N.post){var i=++hid;hq[i]=cb;N.post(i,url,JSON.stringify(obj));return}
 var c=new AbortController();setTimeout(function(){c.abort()},30000);fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(obj),signal:c.signal}).then(function(r){return r.text().then(function(t){cb(r.status,t)})}).catch(function(e){cb(0,String(e))})}
/* ---- ui ---- */
var TABS=[['lib','lib',X('مكتبتي')],['refs','refs',X('المراجع')],['write','write',X('الكتابة')],['slides','slides',X('العرض')],['prm','prm',X('برومبت')]];
function nav(){$('#nav').innerHTML=TABS.map(function(t){return '<button data-a="tab" data-v="'+t[0]+'" class="'+(V.tab==t[0]?'on':'')+'"><i>'+ico(t[1],24)+'</i>'+t[2]+'</button>'}).join('')}
function render(){nav();var m=$('#main'),y=m.scrollTop;var f={lib:rLib,refs:rRefs,write:rWrite,slides:rSlides,prm:rPrm}[V.tab];$('#ttl').textContent=X('دفتر الباحث');m.innerHTML=f();if(!render.keep)m.scrollTop=0;else m.scrollTop=y;render.keep=false}
function keep(){render.keep=true;render()}
function sheet(html){closeSheet();var o=document.createElement('div');o.className='ov';o.id='ov';o.innerHTML='<div class="sheet">'+html+'</div>';o.addEventListener('click',function(e){if(e.target===o)closeSheet()});document.body.appendChild(o)}
function closeSheet(){var o=$('#ov');if(o)o.remove()}
function seg(items,cur,act){return '<div class="seg'+(items.length>4?' sc':'')+'">'+items.map(function(i){return '<button data-a="'+act+'" data-v="'+i[0]+'" class="'+(cur==i[0]?'on':'')+'">'+i[1]+'</button>'}).join('')+'</div>'}
function empty(ic,t){return '<div class="empty"><b style="color:#9fb3d6">'+ico(EMO[ic]||'lib',44)+'</b>'+t+'</div>'}
function projOpts(sel,all){return (all?X('<option value="">— كل المشاريع —</option>'):'')+S.projects.map(function(p){return '<option value="'+p.id+'"'+(p.id==sel?' selected':'')+'>'+esc(p.name)+'</option>'}).join('')}
function pname(id){var p=S.projects.filter(function(x){return x.id==id})[0];return p?p.name:'—'}
function ensureProject(){if(!S.projects.length){var p={id:uid(),name:X('رسالة الماجستير'),ts:Date.now()};S.projects.push(p);S.set.cur=p.id;save()}if(!S.projects.some(function(p){return p.id==S.set.cur}))S.set.cur=S.projects[0].id;return S.set.cur}
function ask(title,fields,ok,init){init=init||{};sheet('<h2>'+title+'</h2>'+fields.map(function(f){var v=esc(init[f.k]||'');return '<label>'+f.l+'</label>'+(f.t=='area'?'<textarea id="f_'+f.k+'" rows="'+(f.r||6)+'">'+v+'</textarea>':'<input id="f_'+f.k+'" value="'+v+'" '+(f.ph?'placeholder="'+f.ph+'"':'')+' '+(f.ty?'type="'+f.ty+'"':'')+'>')}).join('')+X('<div class="row" style="margin-top:14px"><button class="btn grow" id="f_ok">حفظ</button><button class="btn sec" data-a="close">إلغاء</button></div>'));
 $('#f_ok').onclick=function(){var o={};fields.forEach(function(f){o[f.k]=$('#f_'+f.k).value.trim()});if(ok(o)!==false)closeSheet()}}
/* ---- library ---- */
function rLib(){
 if(V.proj){var p=S.projects.filter(function(x){return x.id==V.proj})[0];if(!p){V.proj=null;return rLib()}
  var files=S.files.filter(function(f){return f.pid==p.id}),notes=S.notes.filter(function(n){return n.pid==p.id}),refs=S.refs.filter(function(r){return r.pid==p.id});
  var h=X('<div class="row" style="margin-bottom:8px"><button class="btn sec sm" data-a="projback">→ رجوع</button><h2 class="grow" style="margin:0">')+esc(p.name)+X('</h2><button class="btn sec sm" data-a="projedit">تعديل</button></div>');
  h+=seg([['files',X('الملفات (')+files.length+')'],['notes',X('الملاحظات (')+notes.length+')'],['refs',X('المراجع (')+refs.length+')']],V.pt,'pt');
  if(V.pt=='files'){h+=X('<button class="btn full" data-a="addfile">＋ إضافة ملف</button><div style="height:10px"></div>');
   h+=files.length?files.map(function(f){return '<div class="card"><div class="row"><div class="grow"><b>'+esc(f.name)+'</b><div class="mut">'+Math.round(f.size/1024)+X(' ك.ب · ')+dts(f.ts)+'</div></div><button class="btn sec sm" data-a="outfile" data-id="'+f.id+X('">حفظ نسخة</button><button class="btn bad sm" data-a="delfile" data-id="')+f.id+X('">حذف</button></div></div>')}).join(''):empty('📁',X('لا توجد ملفات بعد. أضف PDF أو Word أو أي ملف.'))}
  else if(V.pt=='notes'){h+=X('<button class="btn full" data-a="addnote">＋ ملاحظة جديدة</button><div style="height:10px"></div>');
   h+=notes.length?notes.map(function(n){return '<div class="card" data-a="editnote" data-id="'+n.id+'">'+(n.q?'<span class="chip ok">'+X('اقتباس')+'</span>':'')+'<b>'+esc(n.title||X('بدون عنوان'))+'</b><div class="pp pre">'+esc(n.text)+'</div><div class="mut">'+noteRef(n)+dts(n.ts)+'</div></div>'}).join(''):empty('📝',X('لا توجد ملاحظات بعد.'))}
  else{h+=X('<div class="mut" style="margin-bottom:8px">مراجع هذا المشروع. للإضافة والتنسيق افتح تبويب «المراجع».</div><button class="btn sec full" data-a="gorefs">فتح المراجع لهذا المشروع</button><div style="height:8px"></div>')+(refs.length?refs.map(function(r){return '<div class="b">'+esc(refText(r,'apa'))+'</div>'}).join(''):empty('🔖',X('لا توجد مراجع.')))}
  return h}
 var h=X('<h2>مكتبتي</h2><div class="mut" style="margin-bottom:10px">مجلد لكل مادة أو مشروع: ملفات وملاحظات ومراجع.</div>');
 h+=S.projects.length?S.projects.map(function(p){var c=function(a){return S[a].filter(function(x){return x.pid==p.id}).length};return '<div class="card fold" data-a="openproj" data-id="'+p.id+'"><div class="ic" style="color:#1f5fbf">'+ico('folder',24)+'</div><div class="grow"><b>'+esc(p.name)+'</b><div class="mut">'+c('files')+X(' ملف · ')+c('notes')+X(' ملاحظة · ')+c('refs')+X(' مرجع</div></div><span class="mut">‹</span></div>')}).join(''):empty('📚',X('ابدأ بإنشاء مجلد لمادتك أو رسالتك.'));
 return h+'<button class="fab" data-a="addproj">＋</button>'}
function refText(r,st){return C.fmt(r,st).map(function(s){return s.t}).join('')}
/* ---- prompts ---- */
function rPrm(){var h=X('<h2>برومبت</h2><div class="mut" style="margin-bottom:10px">احفظ الأوامر اللي بتستخدمها مع الذكاء الاصطناعي، بعنوان يوضح الغرض منها.</div>');
 h+=S.prompts.length?S.prompts.map(function(p){return '<div class="card"><b>'+esc(p.title)+'</b><div class="pp pre" style="margin:6px 0">'+esc(p.text)+'</div><div class="row"><button class="btn sm grow" data-a="cpprm" data-id="'+p.id+X('">نسخ</button><button class="btn sec sm" data-a="editprm" data-id="')+p.id+X('">تعديل</button><button class="btn bad sm" data-a="delprm" data-id="')+p.id+X('">حذف</button></div></div>')}).join(''):empty('💡',X('لا توجد برومبتات محفوظة بعد.'));
 return h+'<button class="fab" data-a="addprm">＋</button>'}
/* ---- search ---- */
function doSearch(q){q=C.norm(q);var out=[];if(!q)return out;var has=function(s){return C.norm(s).indexOf(q)>=0};
 S.projects.forEach(function(p){if(has(p.name))out.push({k:X('مجلد'),t:p.name,s:'',a:'openproj',id:p.id})});
 S.notes.forEach(function(n){if(has(n.title)||has(n.text))out.push({k:X('ملاحظة'),t:n.title||X('بدون عنوان'),s:snip(n.text,q),a:'gnote',id:n.id})});
 S.refs.forEach(function(r){var t=refText(r,'apa');if(has(t))out.push({k:X('مرجع'),t:t.slice(0,120),s:pname(r.pid),a:'gref',id:r.id})});
 S.sn.forEach(function(x){if(has(x.text))out.push({k:X('ملاحظة المشرف'),t:x.text,s:pname(x.pid),a:'gsn',id:x.id})});
 S.mx.forEach(function(x){var r=S.refs.filter(function(q){return q.id==x.rid})[0];if(r&&(has(x.aim)||has(x.method)||has(x.findings)||has(x.gap)))out.push({k:X('مصفوفة'),t:mxAuth(r)+' '+(r.year||''),s:snip([x.aim,x.method,x.findings,x.gap].join(' '),q),a:'gmx',id:x.id})});
 S.files.forEach(function(f){if(has(f.name))out.push({k:X('ملف'),t:f.name,s:pname(f.pid),a:'gfile',id:f.id})});
 S.prompts.forEach(function(p){if(has(p.title)||has(p.text))out.push({k:X('برومبت'),t:p.title,s:snip(p.text,q),a:'gprm',id:p.id})});
 S.qs.forEach(function(x){if(has(x.text))out.push({k:X('سؤال للمشرف'),t:x.text,s:pname(x.pid),a:'gq',id:x.id})});
 (S.lec||[]).forEach(function(x){if(has(x.title)||has(x.text))out.push({k:X('محاضرة'),t:x.title,s:snip(x.text,q),a:'glec',id:x.id})});
 (S.qa||[]).forEach(function(x){if(has(x.q)||has(x.a))out.push({k:X('سؤال وجواب'),t:x.q,s:snip(x.a,q),a:'gqa',id:x.id})});
 (S.tasks||[]).forEach(function(x){if(has(x.title)||has(x.notes))out.push({k:X('مهمة'),t:x.title,s:x.due,a:'gtask',id:x.id})});
 S.tl.forEach(function(x){if(has(x.title))out.push({k:X('موعد'),t:x.title,s:x.date,a:'gtl',id:x.id})});
 return out}
function snip(t,q){var s=String(t||'');var i=C.norm(s).indexOf(q);if(i<0)i=0;return s.slice(Math.max(0,i-20),i+70).replace(/\s+/g,' ')}
function openSearch(){sheet(X('<div class="sr"><input id="sq" placeholder="ابحث في الملاحظات والمراجع والملفات والبرومبت…" autofocus></div><div id="sres" class="mut">اكتب كلمة للبحث.</div>'));
 $('#sq').oninput=function(){var r=doSearch(this.value);$('#sres').innerHTML=this.value.trim()?(r.length?r.slice(0,60).map(function(x){return '<div class="card" data-a="'+x.a+'" data-id="'+x.id+'"><span class="chip">'+x.k+'</span><b>'+esc(x.t)+'</b>'+(x.s?'<div class="mut">'+esc(x.s)+'</div>':'')+'</div>'}).join(''):empty('🔎',X('لا توجد نتائج.'))):X('اكتب كلمة للبحث.')};setTimeout(function(){$('#sq').focus()},150)}
/* ---- backup ---- */
async function makeBackup(){await saveNow();var keys=await DB.keys(),blobs={};for(var i=0;i<keys.length;i++){var k=keys[i];if(String(k).indexOf('b:')==0)blobs[k]=await DB.get(k)}return new TextEncoder().encode(JSON.stringify({app:'daftar-albahith',v:1,ts:Date.now(),state:S,blobs:blobs}))}
async function doBackup(){var u=await makeBackup(),d=new Date();var nm='daftar-backup-'+d.getFullYear()+('0'+(d.getMonth()+1)).slice(-2)+('0'+d.getDate()).slice(-2)+'.json';saveOut(nm,'application/json',u,function(ok){if(ok){S.set.lastBackup=Date.now();save()}})}
function doRestore(){pick('application/json,text/plain,application/octet-stream,*/*',async function(f){if(!f)return;try{var o=JSON.parse(new TextDecoder().decode(b64dec(f.b64)));if(o.app!='daftar-albahith'||!o.state)throw 0;
  sheet(X('<h2>استرجاع نسخة احتياطية</h2><p>النسخة بتاريخ ')+dts(o.ts)+X(' وفيها ')+(o.state.projects||[]).length+X(' مجلد، ')+(o.state.refs||[]).length+X(' مرجع، ')+(o.state.notes||[]).length+X(' ملاحظة، ')+(o.state.files||[]).length+X(' ملف، ')+(o.state.prompts||[]).length+X(' برومبت.</p><div class="warn">الاسترجاع يستبدل البيانات الحالية في التطبيق.</div><div class="row"><button class="btn grow" id="rs_ok">استرجاع</button><button class="btn sec" data-a="close">إلغاء</button></div>'));
  $('#rs_ok').onclick=async function(){var ks=await DB.keys();for(var i=0;i<ks.length;i++)if(String(ks[i]).indexOf('b:')==0)await DB.del(ks[i]);for(var k in (o.blobs||{}))await DB.put(k,o.blobs[k]);
   S=Object.assign({v:1,projects:[],refs:[],notes:[],files:[],prompts:[],qs:[],tl:[],mx:[],sn:[],lec:[],qa:[],tasks:[],ti:{},set:{style:'apa',offline:false,cur:''}},o.state);await saveNow();closeSheet();V.proj=null;V.tab='lib';render();syncRem();toast(X('تم الاسترجاع ✓'))}}catch(e){toast(X('الملف ليس نسخة احتياطية من دفتر الباحث'))}})}
function langCard(){return '<div class="card"><h3>'+X('اللغة')+' / Language</h3><div class="grid2"><button class="btn '+(LANG=='ar'?'':'sec')+'" data-a="setlang" data-v="ar">العربية</button><button class="btn '+(LANG=='en'?'':'sec')+'" data-a="setlang" data-v="en">English</button></div></div>'}
function openMenu(){sheet(X('<h2>الإعدادات</h2>')+langCard()+X('<div class="card"><h3>النسخ الاحتياطي</h3><div class="mut" style="margin-bottom:8px">ملف واحد فيه كل بياناتك. احفظه في مكان ظاهر (مثل Downloads) فيفضل موجود حتى لو مسحت التطبيق.</div><div class="grid2"><button class="btn" data-a="backup">حفظ نسخة</button><button class="btn sec" data-a="restore">استرجاع</button></div><div class="mut" style="margin-top:8px">آخر نسخة: ')+(S.set.lastBackup?dts(S.set.lastBackup):X('لم تُحفظ بعد'))+'</div></div>'+
 X('<div class="card"><h3>التلخيص بالذكاء الاصطناعي</h3><div class="sw"><span>استخدام الإنترنت للتلخيص</span><input type="checkbox" id="st_ai" ')+(S.set.offline?'':'checked')+X('></div><div class="mut">عند التفعيل يُرسل النص المراد تلخيصه إلى خدمة مجانية على الإنترنت. إن فشلت أو انتهت الحصة المجانية يلخص التطبيق تلقائياً بدون إنترنت. أوقفه لو النص حساس.</div></div>')+
 X('<div class="card"><h3>نمط التوثيق الافتراضي</h3><select id="st_sty"><option value="apa">APA 7</option><option value="harvard">Harvard</option><option value="footnotes">الحواشي (Footnotes)</option></select></div><div class="mut" style="text-align:center">دفتر الباحث · يعمل بدون إنترنت · بدون حساب · مجاني</div><div class="mut" style="text-align:center;margin-top:6px"><b>من تطوير سيف حازم</b></div><button class="btn full" data-a="close" style="margin-top:12px">تم</button>'));
 $('#st_sty').value=S.set.style;$('#st_sty').onchange=function(){S.set.style=this.value;save()};$('#st_ai').onchange=function(){S.set.offline=!this.checked;save()}}
/* ---- events ---- */
var A={
 setlang:function(e){var v=e.dataset.v;if(v==LANG){closeSheet();return}S.set.lang=v;try{localStorage.setItem('dlang',v)}catch(x){}if(N&&N.kvPut)N.kvPut('lang',v);saveNow().then(function(){location.reload()})},
 togl:function(){A.setlang({dataset:{v:LANG=='en'?'ar':'en'}})},
 tab:function(e){V.tab=e.dataset.v;V.proj=null;render()},close:closeSheet,search:openSearch,menu:openMenu,backup:function(){doBackup()},restore:function(){doRestore()},
 addproj:function(){ask(X('مجلد جديد'),[{k:'n',l:X('اسم المادة أو المشروع'),ph:X('مثال: رسالة الماجستير')}],function(o){if(!o.n){toast(X('اكتب الاسم'));return false}var p={id:uid(),name:o.n,ts:Date.now()};S.projects.push(p);S.set.cur=S.set.cur||p.id;save();render()})},
 openproj:function(e){closeSheet();V.tab='lib';V.proj=e.dataset.id;V.pt='files';render()},projback:function(){V.proj=null;render()},
 projedit:function(){var p=S.projects.filter(function(x){return x.id==V.proj})[0];sheet(X('<h2>تعديل المجلد</h2><label>الاسم</label><input id="pn" value="')+esc(p.name)+X('"><div class="row" style="margin-top:14px"><button class="btn grow" id="pn_ok">حفظ</button><button class="btn bad" id="pn_del">حذف المجلد</button></div>'));
  $('#pn_ok').onclick=function(){var v=$('#pn').value.trim();if(v){p.name=v;save();closeSheet();render()}};
  $('#pn_del').onclick=function(){if(!confirm(X('حذف المجلد وكل ما فيه؟')))return;delete S.ti[p.id];['files','notes','refs','qs','tl','mx','sn','lec','qa'].forEach(function(k){if(k=='files')S.files.filter(function(f){return f.pid==p.id}).forEach(function(f){DB.del('b:'+f.id)});S[k]=(S[k]||[]).filter(function(x){return x.pid!=p.id})});S.projects=S.projects.filter(function(x){return x!=p});save();closeSheet();V.proj=null;render();syncRem()}},
 pt:function(e){V.pt=e.dataset.v;render()},
 addfile:function(){pick('*/*',async function(f){if(!f)return;var id=uid();await DB.put('b:'+id,f.b64);S.files.push({id:id,pid:V.proj,name:f.name,size:Math.round(f.b64.length*3/4),ts:Date.now()});save();render();toast(X('تمت إضافة الملف'))})},
 outfile:async function(e){var f=S.files.filter(function(x){return x.id==e.dataset.id})[0],b=await DB.get('b:'+f.id);saveOut(f.name,'application/octet-stream',b64dec(b))},
 delfile:function(e){if(!confirm(X('حذف الملف؟')))return;S.files=S.files.filter(function(f){return f.id!=e.dataset.id});DB.del('b:'+e.dataset.id);save();render()},
 addnote:function(){noteEd({})},editnote:function(e){noteEd(S.notes.filter(function(n){return n.id==e.dataset.id})[0])},
 gorefs:function(){S.set.cur=V.proj;V.tab='refs';V.proj=null;save();render()},
 addprm:function(){prmEd({})},editprm:function(e){prmEd(S.prompts.filter(function(p){return p.id==e.dataset.id})[0])},
 cpprm:function(e){copyTxt(S.prompts.filter(function(p){return p.id==e.dataset.id})[0].text)},
 delprm:function(e){if(!confirm(X('حذف البرومبت؟')))return;S.prompts=S.prompts.filter(function(p){return p.id!=e.dataset.id});save();render()},
 gnote:function(e){closeSheet();var n=S.notes.filter(function(x){return x.id==e.dataset.id})[0];V.tab='lib';V.proj=n.pid;V.pt='notes';render();noteEd(n)},
 gref:function(e){closeSheet();var r=S.refs.filter(function(x){return x.id==e.dataset.id})[0];S.set.cur=r.pid;V.tab='refs';V.sub.refs='store';render();refEd(r)},
 gfile:function(e){closeSheet();var f=S.files.filter(function(x){return x.id==e.dataset.id})[0];V.tab='lib';V.proj=f.pid;V.pt='files';render()},
 gprm:function(){closeSheet();V.tab='prm';V.proj=null;render()},gq:function(){closeSheet();V.tab='write';V.sub.write='q';render()},gsn:function(){closeSheet();V.tab='write';V.sub.write='sn';render()},gmx:function(){closeSheet();V.tab='refs';V.sub.refs='mx';render()},gtl:function(){closeSheet();V.tab='write';V.sub.write='tl';render()}
};
function refShort(r){return mxAuth(r)+' ('+(r.year||'—')+') '+String(r.title||'').slice(0,40)}
function noteRef(n){var r=n.rid&&S.refs.filter(function(x){return x.id==n.rid})[0];return r?'📎 '+esc(mxAuth(r))+' '+(r.year||'')+(n.pg?' · '+X('ص ')+esc(n.pg):'')+' · ':''}
function mxAuth(r){var A=r.authors||[],ar=C.lang(r)=='ar';if(!A.length)return String(r.title||'').split(/\s+/).slice(0,3).join(' ');if(A.length==1)return A[0].f;if(A.length==2)return A[0].f+(ar?' و':' & ')+A[1].f;return A[0].f+(ar?' وآخرون':' et al.')}
function quoteText(n){var r=S.refs.filter(function(x){return x.id==n.rid})[0],st=S.set.style,t=String(n.text||'').trim();if(!r)return t;var ar=C.isAr(t),q1=ar?'«':'“',q2=ar?'»':'”';
 if(st=='footnotes')return q1+t+q2+' ['+C.noteFull(r,n.pg).map(function(s){return s.t}).join('')+']';
 return q1+t+q2+' '+C.cite([r],st,[n.pg||''])}
function noteEd(n){var isNew=!n.id,pid=n.pid||V.proj||ensureProject(),refs=C.sortRefs(S.refs.filter(function(r){return r.pid==pid}));
 sheet('<h2>'+(isNew?X('ملاحظة جديدة'):X('تعديل الملاحظة'))+'</h2><label>'+X('النوع')+'</label><select id="n_k"><option value="">'+X('ملاحظة')+'</option><option value="1">'+X('اقتباس من مرجع')+'</option></select><label>'+X('العنوان')+'</label><input id="n_t" value="'+esc(n.title||'')+'"><label>'+X('النص')+'</label><textarea id="n_x" rows="8">'+esc(n.text||'')+'</textarea><label>'+X('المرجع المرتبط')+'</label><select id="n_r"><option value="">'+X('— بدون —')+'</option>'+refs.map(function(r){return '<option value="'+r.id+'"'+(r.id==n.rid?' selected':'')+'>'+esc(refShort(r))+'</option>'}).join('')+'</select><label>'+X('رقم الصفحة (مثال 45 أو 45-46)')+'</label><input id="n_p" class="ltr" value="'+esc(n.pg||'')+'"><div id="n_pv" class="b" style="display:none"></div><div class="row" style="margin-top:14px;flex-wrap:wrap"><button class="btn grow" id="f_ok">'+X('حفظ')+'</button><button class="btn sec" id="n_cp">'+X('نسخ الاقتباس مع الاستشهاد')+'</button></div><div class="row" style="margin-top:8px"><button class="btn sec grow" data-a="close">'+X('إلغاء')+'</button>'+(isNew?'':'<button class="btn bad" id="n_del">'+X('حذف')+'</button>')+'</div>');
 $('#n_k').value=n.q?'1':'';
 var cur=function(){return {rid:$('#n_r').value,pg:$('#n_p').value.trim(),text:$('#n_x').value.trim()}};
 var pv=function(){var o=cur(),e=$('#n_pv');if(o.rid&&o.text){e.style.display='block';e.className='b '+(C.isAr(o.text)?'':'ltr');e.textContent=quoteText(o)}else e.style.display='none'};
 ['n_r','n_p','n_x'].forEach(function(i){$('#'+i).addEventListener('input',pv)});$('#n_r').addEventListener('change',pv);pv();
 $('#n_cp').onclick=function(){var o=cur();if(!o.text){toast(X('اكتب النص'));return}copyTxt(o.rid?quoteText(o):o.text)};
 $('#f_ok').onclick=function(){var t=$('#n_t').value.trim(),x=$('#n_x').value.trim(),o=cur();if(!t&&!x){toast(X('اكتب شيئاً'));return}var q=$('#n_k').value=='1'||(o.rid&&o.pg!='');
  if(isNew){S.notes.unshift({id:uid(),pid:pid,title:t,text:x,rid:o.rid,pg:o.pg,q:q,ts:Date.now()})}else{n.title=t;n.text=x;n.rid=o.rid;n.pg=o.pg;n.q=q;n.ts=Date.now()}save();closeSheet();if(V.tab=='refs'&&V.qref)quotesSheet(V.qref);else render()};
 if(!isNew)$('#n_del').onclick=function(){if(confirm(X('حذف الملاحظة؟'))){S.notes=S.notes.filter(function(x){return x!=n});save();closeSheet();render()}}}
function prmEd(p){var isNew=!p.id;ask(isNew?X('برومبت جديد'):X('تعديل البرومبت'),[{k:'t',l:X('العنوان (الغرض من البرومبت)'),ph:X('مثال: تلخيص ورقة بحثية')},{k:'x',l:X('نص البرومبت'),t:'area',r:9}],function(o){if(!o.t||!o.x){toast(X('اكتب العنوان والنص'));return false}if(isNew)S.prompts.unshift({id:uid(),title:o.t,text:o.x,ts:Date.now()});else{p.title=o.t;p.text=o.x}save();render()},{t:p.title,x:p.text})}
document.addEventListener('click',function(ev){var t=ev.target.closest('[data-a]');if(!t)return;var f=A[t.dataset.a];if(f){ev.stopPropagation();f(t)}},true);
window.onBackBtn=function(){if($('#sv')){closeSlides();return true}if($('#ov')){closeSheet();return true}if(V.proj){V.proj=null;render();return true}if(V.tab!='lib'){V.tab='lib';render();return true}return false};
