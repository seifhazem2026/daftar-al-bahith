/* v0.6 lectures: record/paste/Word -> questions -> Q&A bank */
var LQ={};
function lecList(){return (S.lec||[]).filter(function(x){return x.pid==S.set.cur})}
function fmtT(s){s=Math.floor(s||0);var m=Math.floor(s/60),h=Math.floor(m/60);m=m%60;s=s%60;return (h?h+':':'')+('0'+m).slice(-2)+':'+('0'+s).slice(-2)}
function rLec(){ensureProject();var sub=V.sub.lec||'list';
 if(V.lv){var l=(S.lec||[]).filter(function(x){return x.id==V.lv})[0];if(l)return lecView(l);V.lv=null}
 var pn=pname(S.set.cur);
 var h=pageHd('lec',X('المحاضرات'),X('المادة: ')+esc(pn))+seg([['list',X('محاضراتي')],['new',X('محاضرة جديدة')],['bank',X('بنك الأسئلة')]],sub,'lsub');
 return h+({list:lecL,'new':lecNew,bank:lecBank}[sub]||lecL)()}
function projSel(){return S.projects.length>1?'<label style="margin-top:0">'+X('المادة')+'</label><select id="lpj">'+S.projects.map(function(p){return '<option value="'+p.id+'"'+(p.id==S.set.cur?' selected':'')+'>'+esc(p.name)+'</option>'}).join('')+'</select>':''}
function lecL(){var L=lecList();
 return L.length?L.map(function(l){var n=(S.qa||[]).filter(function(q){return q.lid==l.id}).length;return '<div class="card fold" data-a="lview" data-id="'+l.id+'"><div class="ic">'+ico(l.src=='rec'?'mic':'file',22)+'</div><div class="grow"><b>'+esc(l.title)+'</b><div class="mut">'+dts(l.ts)+(l.dur?' · '+fmtT(l.dur):'')+' · '+n+' '+X('سؤال محفوظ')+'</div></div><span class="mut rtl-flip">'+ico('chev',18)+'</span></div>'}).join(''):empty('🎙️',X('لا توجد محاضرات بعد. اضغط «محاضرة جديدة» لتسجيل محاضرة أو لصق نصها.'))}
function lecNew(){var r=V.rec||(V.rec={on:false,text:'',part:'',sec:0,lang:LANG=='en'?'en-US':'ar-SA'}),d=S.set.draft;
 var h='<div class="card"><label style="margin-top:0">'+X('عنوان المحاضرة')+'</label><input id="ltt" value="'+esc(V.ltt||'')+'" placeholder="'+X('مثال: المحاضرة الثالثة – السياحة المستدامة')+'">'+projSel()+'</div>';
 h+='<div class="card recbox"><div class="recdot'+(r.on?' on':'')+'" data-a="lrec">'+ico(r.on?'stop':'mic',38)+'</div><div class="timer" id="rtm">'+fmtT(r.sec)+'</div><div class="mut" id="rst">'+(r.on?X('جاري التسجيل والتفريغ… لن يتوقف إلا إذا ضغطت إيقاف'):X('اضغط للتسجيل وتفريغ الكلام إلى نص'))+'</div><button class="btn full'+(r.on?' bad':'')+'" style="margin-top:12px" data-a="lrec">'+ico(r.on?'stop':'mic',18)+' '+(r.on?X('إيقاف التسجيل'):X('ابدأ التسجيل'))+'</button>'+
  '<div class="seg" style="margin:12px 0 8px"><button data-a="rlang" data-v="ar-SA" class="'+(r.lang=='ar-SA'?'on':'')+'">العربية</button><button data-a="rlang" data-v="en-US" class="'+(r.lang=='en-US'?'on':'')+'">English</button></div>'+
  '<div class="live" id="rtx">'+esc(r.text)+'<span class="pt" id="rpt">'+esc(r.part?' '+r.part:'')+'</span></div></div>';
 h+=X('<div class="warn">التفريغ يعتمد على خدمة التعرف على الكلام في هاتفك، ودقته متوسطة: قد تُفقد كلمات، وتقل الدقة مع الضوضاء أو بُعد المتحدث أو المصطلحات العلمية أو اللهجة. راجع النص قبل الاعتماد عليه. لا يُحفظ ملف صوتي، ويجب أن يبقى التطبيق مفتوحاً.</div>');
 h+='<div class="card"><label style="margin-top:0">'+X('أو الصق نص المحاضرة هنا')+'</label><textarea id="ltx" rows="8" placeholder="'+X('الصق النص أو التفريغ هنا…')+'">'+esc(V.ltx!=null?V.ltx:(!r.on&&r.text?r.text:''))+'</textarea><div class="grid2" style="margin-top:8px"><button class="btn sec" data-a="ldoc">'+ico('file',18)+X('من ملف Word')+'</button><button class="btn" data-a="lsave">'+ico('check',18)+X('حفظ المحاضرة')+'</button></div>'+
  (!r.on&&r.text?'<button class="btn sec full" style="margin-top:8px" data-a="lfresh">'+X('تسجيل جديد (يُحفظ السابق)')+'</button>':'')+(d&&d.text&&!r.on&&!r.text?'<button class="btn sec full" style="margin-top:8px" data-a="ldraft">'+X('استرجاع مسودة تسجيل غير محفوظة')+'</button>':'')+'</div>';
 return h}
function recSync(){var r=V.rec;if(!r)return;var a=$('#rtx');if(a)a.innerHTML=esc(r.text)+'<span class="pt">'+esc(r.part?' '+r.part:'')+'</span>';if(a)a.scrollTop=a.scrollHeight;var t=$('#rtm');if(t)t.textContent=fmtT(r.sec)}
function recFresh(){var r=V.rec;if(!r)return false;var tx=(($('#ltx')||{}).value||r.text||'').trim(),arch=false;if(r.text&&r.text.trim()&&tx){var t=(($('#ltt')||{}).value||'').trim();lecSave((t||X('تسجيل غير محفوظ'))+' · '+dts(Date.now()),tx,'rec',r.sec);arch=true}
 r.text='';r.part='';r.sec=0;clearInterval(r.iv);if(arch){V.ltx='';V.ltt=''}S.set.draft=null;save();return arch}
function recStop(){var r=V.rec;if(!r)return;r.on=false;clearInterval(r.iv);if(N){N.asrStop&&N.asrStop();N.keepOn&&N.keepOn(false)}r.part='';}
var onAsr0=window.onAsr;
window.onAsr=function(o){var r=V.rec;if(!(r&&r.on))return onAsr0&&onAsr0(o);
 if(o.stopped){recStop();S.set.draft={text:r.text,lang:r.lang,sec:r.sec,pid:S.set.cur};save();V.ltx=r.text;render();toast(X('توقف التسجيل. راجع النص ثم احفظ المحاضرة.'));return}
 if(o.p!=null){r.part=o.p;recSync()}
 if(o.f!=null){r.text=(r.text+' '+o.f).trim();r.part='';S.set.draft={text:r.text,lang:r.lang,sec:r.sec,pid:S.set.cur};save();recSync();if(N&&!N.asrCont&&r.on)N.asr(r.lang)}
 if(o.e!=null){if((o.e==7||o.e==6)&&N&&!N.asrCont){N.asr(r.lang);return}if(o.e==7||o.e==6)return;recStop();toast(o.e=='unavailable'?X('خدمة التعرف على الكلام غير متاحة على هذا الهاتف.'):o.e==9?X('اسمح للتطبيق باستخدام الميكروفون ثم اضغط ابدأ التسجيل من جديد.'):X('توقف التسجيل (رمز ')+o.e+X('). تأكد من الإنترنت أو حزمة اللغة.'));render()}};
function lecSave(title,text,src,dur){var pid=($('#lpj')&&$('#lpj').value)||S.set.cur;var l={id:uid(),pid:pid,title:title||X('محاضرة ')+dts(Date.now()),text:text,ts:Date.now(),src:src,dur:dur||0};(S.lec=S.lec||[]).unshift(l);S.set.cur=pid;save();return l}
function lecView(l){var g=V.gen&&V.gen.lid==l.id?V.gen:null,o=V.lopt||(V.lopt={n:15,t:'open',l:LANG=='en'?'en':'ar'});
 var h='<div class="row" style="margin-bottom:10px"><button class="btn sec sm" data-a="lback"><span class="rtl-flip">'+ico('chev',16)+'</span> '+X('رجوع')+'</button><h2 class="grow" style="margin:0;font-size:18px">'+esc(l.title)+'</h2></div>';
 h+='<div class="card"><label style="margin-top:0">'+X('نص المحاضرة (يمكنك تعديله)')+'</label><textarea id="lvx" rows="9">'+esc(l.text)+'</textarea><div class="grid2" style="margin-top:8px"><button class="btn sec" data-a="lvsave">'+X('حفظ التعديل')+'</button><button class="btn bad" data-a="lvdel">'+X('حذف المحاضرة')+'</button></div></div>';
 h+='<div class="card"><h3>'+ico('spark',18)+' '+X('استخرج أسئلة من المحاضرة')+'</h3><div><label style="margin-top:0">'+X('لغة الأسئلة')+'</label><select id="lo_l"><option value="ar"'+(o.l=='ar'?' selected':'')+'>العربية</option><option value="en"'+(o.l=='en'?' selected':'')+'>English</option></select></div><label>'+X('نوع الأسئلة')+'</label><select id="lo_t">'+[['open',X('مقالي (بإجابة من النص)')],['cloze',X('أكمل الفراغ')],['both',X('الاثنان معاً')]].map(function(k){return '<option value="'+k[0]+'"'+(o.t==k[0]?' selected':'')+'>'+k[1]+'</option>'}).join('')+'</select><div id="lc_box">'+lcBox(l.text,o)+'</div><button class="btn full" style="margin-top:12px" data-a="lgen"'+(g&&g.busy?' disabled':'')+'>'+(g&&g.busy?X('جاري التوليد…'):X('اطلب الأسئلة'))+'</button><div class="mut" style="margin-top:6px">'+X('كل سؤال إجابته منقولة من جملة داخل المحاضرة وتظهر معه. أونلاين: يصيغ الأسئلة ذكاء اصطناعي مجاني مُلزم بالنقل الحرفي، وأي سؤال لا يثبت مصدره في النص يُستبعد. بدون إنترنت: يبني التطبيق الأسئلة من الجمل مباشرة.')+'</div></div>';
 if(g&&g.qs)h+='<div class="sec-t">'+X('الأسئلة')+'<span>'+(g.src=='ai'?X('صياغة ذكاء اصطناعي + تحقق من النص'):X('مبنية من جمل النص'))+'</span></div>'+(g.note?'<div class="warn">'+esc(g.note)+'</div>':'')+g.qs.map(function(q,i){return qCard(q,i)}).join('');
 return h}
function qCard(q,i){var ar=C.isAr(q.q);var ex=(q.opts&&q.opts.length?'<ul class="pre" style="margin:6px 0;padding-inline-start:20px">'+q.opts.map(function(o){return '<li>'+esc(o)+'</li>'}).join('')+'</ul>':'');
 return '<div class="card qa'+(q.saved?' ans':'')+'" id="qc'+i+'"><div class="row" style="align-items:flex-start"><span class="qn">'+(i+1)+'</span><div class="grow" style="'+(ar?'':'direction:ltr;text-align:left')+'"><b style="line-height:1.9">'+esc(q.q)+'</b>'+ex+'</div></div><textarea id="qa'+i+'" rows="3" style="margin-top:8px" placeholder="'+X('اكتب إجابتك هنا…')+'">'+esc(q.u||'')+'</textarea><div class="row" style="margin-top:8px"><button class="btn sm grow" data-a="qsave" data-i="'+i+'">'+(q.saved?X('تم الحفظ ✓ (تحديث)'):X('حفظ في بنك الأسئلة'))+'</button>'+(q.ref?'<button class="btn sec sm" data-a="qhint" data-i="'+i+'">'+X('أظهر الإجابة من النص')+'</button>':'')+'</div><div class="mut pre" id="qh'+i+'" style="display:none;margin-top:6px"></div></div>'}
function lecBank(){var pid=S.set.cur,f=V.bf||'all';var all=(S.qa||[]).filter(function(x){return x.pid==pid});var Ls=lecList();
 var h='<div class="card"><label style="margin-top:0">'+X('المادة')+'</label><select id="bpj">'+S.projects.map(function(p){return '<option value="'+p.id+'"'+(p.id==pid?' selected':'')+'>'+esc(p.name)+'</option>'}).join('')+'</select><label>'+X('المحاضرة')+'</label><select id="blec"><option value="all">'+X('كل المحاضرات')+'</option>'+Ls.map(function(l){return '<option value="'+l.id+'"'+(f==l.id?' selected':'')+'>'+esc(l.title)+'</option>'}).join('')+'</select></div>';
 var L=f=='all'?all:all.filter(function(x){return x.lid==f});
 h+=L.length?'<div class="grid2" style="margin-bottom:12px"><button class="btn sec" data-a="bcopy">'+ico('copy',18)+X('نسخ الكل')+'</button><button class="btn" data-a="bword">'+ico('file',18)+X('حفظ كملف Word')+'</button></div>'+L.map(function(x){var l=(S.lec||[]).filter(function(y){return y.id==x.lid})[0];return '<div class="card qa ans"><div class="mut">'+esc(l?l.title:'')+' · '+dts(x.ts)+'</div><b style="line-height:1.9">'+esc(x.q)+'</b><div class="pre" style="margin-top:6px">'+esc(x.a)+'</div>'+(x.key?'<div class="pre" style="margin-top:6px;color:var(--ok)">'+X('الإجابة من النص: ')+esc(x.key)+'</div>':'')+(x.ref?'<div class="mut pre" style="margin-top:6px">'+X('الجملة المصدر: ')+esc(x.ref)+'</div>':'')+'<div class="row" style="margin-top:8px"><button class="btn sec sm" data-a="bedit" data-id="'+x.id+'">'+X('تعديل')+'</button><button class="btn bad sm" data-a="bdel" data-id="'+x.id+'">'+X('حذف')+'</button></div></div>'}).join(''):empty('❓',X('بنك الأسئلة فارغ. افتح محاضرة، اطلب أسئلة، واكتب إجاباتك واحفظها.'));
 return h}
/* ---- question generation ---- */
function sentences(t){return String(t||'').replace(/\s+/g,' ').split(/(?<=[.!?؟۔])\s+|\n+/).map(function(s){return s.trim()}).filter(function(s){return s.length>=25&&s.length<=260})}
var DEF_AR=/^(.{2,60}?)\s+(هو|هي|هم|يعرّف|يعرف|تعرّف|تعرف|يُعرّف|تُعرّف|يقصد به|يقصد بها|عبارة عن|يعني|تعني)\s+/;
var DEF_EN=/^(.{2,60}?)\s+(is|are|refers to|means|is defined as|can be defined as)\s+/i;
function nz(t){return String(t||'').toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[\u060C\u061B\u061F\u066A-\u066D\u06D4]/g,' ').replace(/[^\u0600-\u06FFa-z0-9\u0660-\u0669]+/g,' ').replace(/\s+/g,' ').trim()}
var STOPW={}; 'في من على إلى عن هذا هذه ذلك التي الذي التى كان كانت يكون تكون ما هو هي هم مع بعد قبل عند حتى لكن أن إن the and for that this with from are was were has have its their which'.split(' ').forEach(function(w){STOPW[nz(w)]=1});
function cwords(t){return nz(t).split(' ').filter(function(w){return w.length>=3&&!STOPW[w]})}
/* validation: quote must be inside the lecture text; answer must be inside the quote */
function validQ(q,text){var T=nz(text),src=nz(q.ref),a=nz(q.a);if(src.length<15||T.indexOf(src)<0)return false;if(!a||src.indexOf(a)<0)return false;if(!q.q||q.q.length<8)return false;
 if(q.type=='cloze')return true;var qw=cwords(q.q);if(!qw.length)return false;var hit=qw.filter(function(w){return src.indexOf(w)>=0}).length;return hit>=1}
function sentences(t){return String(t||'').replace(/\s+/g,' ').split(/(?<=[.!?؟۔])\s+|\n+/).map(function(s){return s.trim()}).filter(function(s){return s.length>=25&&s.length<=260})}
var DEF_AR=/^(.{2,60}?)\s+(هو|هي|هم|يعرّف|يعرف|تعرّف|تعرف|يُعرّف|تُعرّف|يقصد به|يقصد بها|عبارة عن|يعني|تعني)\s+/;
var DEF_EN=/^(.{2,60}?)\s+(is|are|refers to|means|is defined as|can be defined as)\s+/i;
function clozeQs(text,n,lang){var out=[],ar=lang=='ar';sentences(text).forEach(function(s){if(out.length>=n)return;var ws=s.replace(/[.!?؟۔،,؛;:«»"()]/g,' ').split(/\s+/).filter(function(w){return w.length>=5&&!STOPW[nz(w)]});if(!ws.length)return;var w=ws.sort(function(a,b){return b.length-a.length})[0];var k=s.indexOf(w);if(k<0)return;out.push({q:(ar?'أكمل الفراغ: ':'Fill in the blank: ')+s.slice(0,k)+'_____'+s.slice(k+w.length),a:w,ref:s,type:'cloze',by:'code'})});return out}
function offlineQs(text,n,lang){var S1=sentences(text),out=[],used={};var ar=lang=='ar';
 S1.forEach(function(s){if(out.length>=n)return;var m=s.match(DEF_AR)||s.match(DEF_EN);if(m&&m[1].split(/\s+/).length<=6&&!used[m[1]]){used[m[1]]=1;out.push({q:ar?'ما المقصود بـ «'+m[1]+'»؟':'What is meant by "'+m[1]+'"?',a:s,ref:s,type:'open',by:'code'})}});
 var rest=S1.filter(function(s){return !out.some(function(o){return o.ref==s})});var step=Math.max(1,Math.floor(rest.length/Math.max(1,n-out.length)));
 for(var i=0;i<rest.length&&out.length<n;i+=step){var s=rest[i],w=s.split(/\s+/);var head=w.slice(0,Math.min(7,w.length)).join(' ');out.push({q:ar?'ماذا ذكرت المحاضرة بخصوص: «'+head+'…»؟':'What did the lecture say about: "'+head+'..."?',a:s,ref:s,type:'open',by:'code'})}
 return out}
function aiQs(text,n,lang,cb){var ar=lang=='ar';
 var sys=(ar?'أنت مساعد دراسي صارم. استخدم النص المعطى فقط ولا تستخدم أي معلومة من خارجه إطلاقاً. اكتب أسئلة باللغة العربية. لكل سؤال أعطِ: "src" وهو جملة أو جزء حرفي منسوخ كما هو من النص (يحتوي الإجابة)، و"a" وهو جزء حرفي منسوخ من src هو الإجابة. إن لم تستطع نسخ إجابة حرفية من النص فلا تكتب السؤال. أجب بـ JSON فقط: [{"q":"","a":"","src":""}]':'You are a strict study assistant. Use ONLY the provided text and nothing from outside knowledge. Write the questions in English. For each question give "src": a sentence or fragment copied verbatim from the text that contains the answer, and "a": a fragment copied verbatim from src that is the answer. If you cannot quote an answer verbatim from the text, do not write that question. Reply with JSON only: [{"q":"","a":"","src":""}]');
 postJson('https://text.pollinations.ai/openai',{model:'openai',temperature:0,messages:[{role:'system',content:sys},{role:'user',content:(ar?'اكتب '+n+' أسئلة من النص التالي فقط:\n\n':'Write '+n+' questions from this text only:\n\n')+text.slice(0,12000)}]},function(code,txt){
  try{if(code!=200)throw 0;var m=JSON.parse(txt).choices[0].message.content;var i=m.indexOf('['),j=m.lastIndexOf(']');var a=JSON.parse(m.slice(i,j+1));cb(a.filter(function(x){return x&&x.q&&x.a&&x.src}).map(function(x){return {q:String(x.q),a:String(x.a),ref:String(x.src),type:'open',by:'ai'}}))}catch(e){cb(null)}})}

/* v1.0 question type + count with realistic maximum */
function bothOff(text,n,lang){var cz=clozeQs(text,9999,lang),nC=Math.min(Math.floor(n/2),cz.length),pick=[],used={};
 if(nC>0){var step=cz.length/nC;for(var i=0;i<nC;i++){var q=cz[Math.floor(i*step)];if(q&&!used[q.ref]){used[q.ref]=1;pick.push(q)}}}
 var rem=sentences(text).filter(function(x){return !used[x]});var op=offlineQs(rem.join('\n'),n-pick.length,lang);return op.concat(pick)}
function lcList(text,t,lang,n){return t=='cloze'?clozeQs(text,n,lang):t=='both'?bothOff(text,n,lang):offlineQs(text,n,lang)}
function lcCap(text,t,lang){var seen={},c=0;lcList(text,t,lang,100).forEach(function(q){if(!validQ(q,text))return;var k=nz(q.q);if(seen[k])return;seen[k]=1;c++});return Math.min(100,c)}
function lcSteps(mx){var st=[];[15,20,30,40,50,60,70,80,90,100].forEach(function(k){if(k<=mx)st.push(k)});if(!st.length&&mx>0)st=[mx];return st}
function lcBox(text,o){var mx=lcCap(text||'',o.t,o.l),st=lcSteps(mx);
 if(!st.length)return '<div class="warn" style="margin-top:10px">'+X('النص قصير جداً: لا يكفي لاستخراج أسئلة موثقة.')+'</div><input type="hidden" id="lo_n" value="0">';
 var n=st.indexOf(o.n)>=0?o.n:st[Math.min(st.length-1,0)];if(o.n&&o.n>st[st.length-1])n=st[st.length-1];else if(st.indexOf(o.n)<0&&o.n)n=st.filter(function(k){return k<=o.n}).pop()||st[0];o.n=n;
 return '<div class="card" style="background:var(--pri-soft);margin:12px 0 0;padding:10px"><b>'+X('أقصى عدد مناسب لهذا النص: ')+mx+' '+X('سؤال')+'</b><div class="mut">'+X('محسوب من جمل النص بدون تكرار، وكل سؤال له إجابة وجملة مصدر من النص.')+'</div></div>'+
  '<label>'+X('عدد الأسئلة')+': <b id="lo_nv">'+n+'</b></label>'+(st.length>1?'<input type="range" id="lo_i" min="0" max="'+(st.length-1)+'" step="1" value="'+st.indexOf(n)+'" data-st="'+st.join(',')+'" style="width:100%"><div class="row mut" style="justify-content:space-between;font-size:12px"><span>'+st[0]+'</span><span>'+st[st.length-1]+'</span></div>':'')+'<input type="hidden" id="lo_n" value="'+n+'">'}
function lcRefresh(){var b=$('#lc_box');if(!b)return;var o=V.lopt||(V.lopt={});o.t=($('#lo_t')||{}).value||o.t;o.l=($('#lo_l')||{}).value||o.l;var t=$('#lvx');b.innerHTML=lcBox(t?t.value:'',o)}
document.addEventListener('input',function(e){var i=e.target;if(i.id=='lo_i'){var st=i.dataset.st.split(',');var v=+st[+i.value];$('#lo_nv').textContent=v;$('#lo_n').value=v;(V.lopt||{}).n=v}
 if(i.id=='lvx'){clearTimeout(lcRefresh.tm);lcRefresh.tm=setTimeout(lcRefresh,500)}});
document.addEventListener('change',function(e){if(e.target.id=='lo_t'||e.target.id=='lo_l')lcRefresh()});
function genQs(l,o,cb){var text=l.text,off=S.set.offline||(typeof navigator!='undefined'&&navigator.onLine===false);
 var fin=function(list,src,note,dropped){var seen={},ok=[];list.forEach(function(q){if(!validQ(q,text))return;var k=nz(q.q);if(seen[k])return;seen[k]=1;ok.push(q)});dropped=dropped+(list.length-ok.length);ok=ok.slice(0,o.n);
  cb({qs:ok,src:src,note:note+(dropped>0?' '+X('تم استبعاد')+' '+dropped+' '+X('سؤال لأن إجابته لم تثبت داخل النص.'):'')+(ok.length<o.n?' '+X('عدد الأسئلة أقل من المطلوب لأن النص لا يكفي لأسئلة موثقة أكثر.'):'')})};
 if(o.t=='both'){var nC=Math.min(Math.floor(o.n/2),clozeQs(text,9999,o.l).length);
  var czAll=clozeQs(text,9999,o.l),cp=[],cu={};if(nC>0){var stp=czAll.length/nC;for(var ci=0;ci<nC;ci++){var cq=czAll[Math.floor(ci*stp)];if(cq&&!cu[cq.ref]){cu[cq.ref]=1;cp.push(cq)}}}
  var nO=o.n-cp.length,rest=sentences(text).filter(function(x){return !cu[x]}).join('\n');
  var fb2=function(why,pre,drop,src){var op=pre.filter(function(x){return !cu[x.ref]&&validQ(x,text)});if(op.length<nO){var ex=offlineQs(rest,nO,o.l).filter(function(e){return !op.some(function(g){return nz(g.ref)==nz(e.ref)})});op=op.concat(ex.slice(0,nO-op.length))}
   var all=op.slice(0,nO).concat(cp);var seen={},ok=[];all.forEach(function(q){if(!validQ(q,text))return;var k=nz(q.q);if(seen[k])return;seen[k]=1;ok.push(q)});
   cb({qs:ok,src:src,note:why+' '+X('مقالي وأكمل الفراغ معاً، كل سؤال من جملة مختلفة.')+(ok.length<o.n?' '+X('عدد الأسئلة أقل من المطلوب لأن النص لا يكفي لأسئلة موثقة أكثر.'):'')})};
  if(S.set.offline||(typeof navigator!='undefined'&&navigator.onLine===false)){fb2(X('الوضع بدون إنترنت.'),[],0,'code');return}
  var dn=false,tm2=setTimeout(function(){if(!dn){dn=true;fb2(X('انتهت مهلة الخدمة.'),[],0,'code')}},40000);
  aiQs(rest,nO,o.l,function(q){if(dn)return;dn=true;clearTimeout(tm2);if(!q){fb2(X('تعذر الوصول للخدمة المجانية الآن.'),[],0,'code');return}fb2(X('الذكاء الاصطناعي مُلزم بالنقل الحرفي من النص، والتطبيق يتحقق من وجود كل مصدر وإجابة داخل النص.'),q,0,'ai')});return}
 if(o.t=='cloze'){fin(clozeQs(text,o.n,o.l),'code',X('أسئلة أكمل الفراغ مولّدة من جمل المحاضرة مباشرة.'),0);return}
 var fb=function(why){fin(offlineQs(text,o.n,o.l),'code',why+' '+X('الأسئلة مبنية مباشرة من جمل المحاضرة، والإجابة هي الجملة نفسها.'),0)};
 if(off){fb(X('الوضع بدون إنترنت.'));return}
 var done=false,tm=setTimeout(function(){if(!done){done=true;fb(X('انتهت مهلة الخدمة.'))}},40000);
 aiQs(text,o.n,o.l,function(q){if(done)return;done=true;clearTimeout(tm);if(!q){fb(X('تعذر الوصول للخدمة المجانية الآن.'));return}
  var good=q.filter(function(x){return validQ(x,text)});var drop=q.length-good.length;
  if(good.length<o.n){var extra=offlineQs(text,o.n,o.l).filter(function(e){return !good.some(function(g){return nz(g.ref)==nz(e.ref)})});good=good.concat(extra.slice(0,o.n-good.length))}
  fin(good,'ai',X('الذكاء الاصطناعي مُلزم بالنقل الحرفي من النص، والتطبيق يتحقق من وجود كل مصدر وإجابة داخل النص.'),drop)})}
/* ---- events ---- */
function lecWord(L,title){var ar=LANG!='en';var ps=[{segs:[{t:title}],ar:ar,b:true,size:32,center:true,after:240}];L.forEach(function(x,i){var a1=C.isAr(x.q);ps.push({segs:[{t:(i+1)+'. '+x.q}],ar:a1,b:true,after:80});ps.push({segs:[{t:x.a}],ar:C.isAr(x.a),after:x.ref?80:220});if(x.ref)ps.push({segs:[{t:X('الجملة المصدر: ')+x.ref,i:true}],ar:C.isAr(x.ref),after:220})});return mkDocx(ps)}
function bankList(){var f=V.bf||'all';var all=(S.qa||[]).filter(function(x){return x.pid==S.set.cur});return f=='all'?all:all.filter(function(x){return x.lid==f})}
Object.assign(A,{
 lsub:function(e){V.sub.lec=e.dataset.v;V.lv=null;render()},
 lview:function(e){V.lv=e.dataset.id;render()},
 lback:function(){V.lv=null;render()},
 glec:function(e){closeSheet();V.tab='lec';V.lv=e.dataset.id;render()},
 gqa:function(e){closeSheet();V.tab='lec';V.lv=null;V.sub.lec='bank';V.bf='all';var q=S.qa.filter(function(x){return x.id==e.dataset.id})[0];if(q)S.set.cur=q.pid;render()},
 rlang:function(e){if(V.rec&&V.rec.on)return;V.rec.lang=e.dataset.v;V.ltt=($('#ltt')||{}).value;V.ltx=($('#ltx')||{}).value;render()},
 lrec:function(){var r=V.rec;if(!N||!N.asr){toast(X('التسجيل الصوتي يعمل داخل التطبيق على الهاتف فقط.'));return}
  if(r.on){recStop();S.set.draft={text:r.text,lang:r.lang,sec:r.sec,pid:S.set.cur};save();V.ltt=($('#ltt')||{}).value;V.ltx=r.text;keep();toast(X('توقف التسجيل. راجع النص ثم احفظ المحاضرة.'));return}
  N.askMic&&N.askMic();
  if(recFresh())toast(X('حُفظ التسجيل السابق في محاضراتك. بدأ تسجيل جديد من 00:00'));
  r.on=true;r.part='';var t0=Date.now()-r.sec*1000;r.iv=setInterval(function(){r.sec=Math.round((Date.now()-t0)/1000);var t=$('#rtm');if(t)t.textContent=fmtT(r.sec)},500);V.ltt=($('#ltt')||{}).value;
  N.keepOn&&N.keepOn(true);setTimeout(function(){if(N.asrCont)N.asrCont(r.lang);else N.asr(r.lang)},N.askMic?400:0);keep()},
 lfresh:function(){var a=recFresh();V.ltx='';V.ltt='';keep();toast(a?X('حُفظ التسجيل السابق في محاضراتك'):X('تم التصفير'))},
 ldraft:function(){var d=S.set.draft;V.rec.text=d.text;V.rec.sec=d.sec||0;V.ltx=d.text;keep()},
 ldoc:function(){pick('application/vnd.openxmlformats-officedocument.wordprocessingml.document,*/*',function(f){if(!f)return;if(!/\.docx$/i.test(f.name)){toast(X('اختر ملف Word بصيغة docx'));return}docText(f,function(t){if(!t){toast(X('تعذرت قراءة الملف'));return}V.ltx=t;V.ltt=($('#ltt')||{}).value||f.name.replace(/\.docx$/i,'');keep();toast(X('تم تحميل النص ✓'))})})},
 lsave:function(){var r=V.rec||{};var tx=($('#ltx')||{}).value||'';tx=tx.trim();if(!tx){toast(X('أضف نص المحاضرة أولاً'));return}if(r.on)recStop();var rec=r.text&&r.text.trim()==tx;var l=lecSave(($('#ltt')||{}).value.trim(),tx,rec?'rec':'txt',rec?r.sec:0);V.rec=null;V.ltt=null;V.ltx=null;S.set.draft=null;V.sub.lec='list';V.lv=l.id;save();render();toast(X('تم حفظ المحاضرة ✓'))},
 lvsave:function(){var l=S.lec.filter(function(x){return x.id==V.lv})[0];l.text=$('#lvx').value;save();toast(X('تم الحفظ ✓'))},
 lvdel:function(){if(!confirm(X('حذف المحاضرة وأسئلتها المحفوظة؟')))return;S.qa=(S.qa||[]).filter(function(x){return x.lid!=V.lv});S.lec=S.lec.filter(function(x){return x.id!=V.lv});V.lv=null;V.gen=null;save();render()},
 lgen:function(){var l=S.lec.filter(function(x){return x.id==V.lv})[0];l.text=$('#lvx').value;var o=V.lopt={l:$('#lo_l').value,n:+$('#lo_n').value,t:$('#lo_t').value};if(l.text.trim().length<60||!o.n){toast(X('النص قصير جداً لاستخراج أسئلة'));return}save();V.gen={lid:l.id,busy:true};keep();
  genQs(l,o,function(r){V.gen={lid:l.id,qs:r.qs,src:r.src,note:r.note,lang:o.l};if(V.lv==l.id&&V.tab=='lec'){keep();var s=$('#lo_l');if(s)s.value=o.l;var s2=$('#lo_n');if(s2)s2.value=o.n;var s3=$('#lo_t');if(s3)s3.value=o.t}})},
 qhint:function(e){var q=V.gen.qs[+e.dataset.i],b=$('#qh'+e.dataset.i);b.style.display=b.style.display=='none'?'block':'none';b.textContent=X('الإجابة من النص: ')+q.a+'\n'+X('الجملة المصدر: ')+q.ref},
 qsave:function(e){var i=+e.dataset.i,q=V.gen.qs[i],a=$('#qa'+i).value.trim();if(!a){toast(X('اكتب إجابتك أولاً'));return}q.u=a;var l=S.lec.filter(function(x){return x.id==V.gen.lid})[0];
  var ex=q.saved&&S.qa.filter(function(x){return x.id==q.saved})[0];if(ex){ex.a=a}else{var id=uid();q.saved=id;S.qa.unshift({id:id,pid:l.pid,lid:l.id,q:q.q,a:a,ref:q.ref,key:q.a,ts:Date.now(),lang:V.gen.lang,src:V.gen.src})}save();e.textContent=X('تم الحفظ ✓ (تحديث)');$('#qc'+i).classList.add('ans');toast(X('تم الحفظ في بنك الأسئلة ✓'))},
 bcopy:function(){copyTxt(bankList().map(function(x,i){return (i+1)+'. '+x.q+'\n'+x.a+(x.ref?'\n('+X('الجملة المصدر: ')+x.ref+')':'')}).join('\n\n'))},
 bword:function(){var L=bankList();saveOut(fname(X('بنك-أسئلة-')+pname(S.set.cur))+'.docx',MIMEDOCX,lecWord(L,X('بنك الأسئلة — ')+pname(S.set.cur)))},
 bedit:function(e){var x=S.qa.filter(function(y){return y.id==e.dataset.id})[0];sheet('<h2>'+X('تعديل السؤال والإجابة')+'</h2><label>'+X('السؤال')+'</label><textarea id="eq" rows="3">'+esc(x.q)+'</textarea><label>'+X('الإجابة')+'</label><textarea id="ea" rows="6">'+esc(x.a)+'</textarea><div class="row" style="margin-top:12px"><button class="btn grow" id="eok">'+X('حفظ')+'</button><button class="btn sec" data-a="close">'+X('إلغاء')+'</button></div>');$('#eok').onclick=function(){x.q=$('#eq').value.trim()||x.q;x.a=$('#ea').value.trim();save();closeSheet();render()}},
 bdel:function(e){if(!confirm(X('حذف هذا السؤال؟')))return;S.qa=S.qa.filter(function(x){return x.id!=e.dataset.id});save();render()}
});
document.addEventListener('change',function(ev){var t=ev.target;if(t.id=='bpj'){S.set.cur=t.value;V.bf='all';save();render()}else if(t.id=='blec'){V.bf=t.value;render()}});
