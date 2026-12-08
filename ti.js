/* v0.9 read title / objectives / research questions from a Word file (strict: only under explicit headings) */
var TIH={
 title:['عنوان الرسالة','عنوان البحث','عنوان الدراسة','عنوان الاطروحة','عنوان المشروع','اسم الرسالة','thesis title','title of the thesis','title of thesis','research title','title of the research','study title','title of the study','dissertation title','project title','title'],
 obj:['اهداف الرسالة','اهداف البحث','اهداف الدراسة','اهداف الاطروحة','هدف البحث','هدف الدراسة','الاهداف','الاهداف البحثية','الهدف العام والاهداف الفرعية','research objectives','objectives of the study','objectives of the research','study objectives','objectives','aims and objectives','research aims','aims of the study','study aims','aims','aim of the study','aim and objectives'],
 q:['اسئلة الرسالة','اسئلة البحث','اسئلة الدراسة','تساؤلات البحث','تساؤلات الدراسة','تساولات البحث','تساولات الدراسة','الاسئلة البحثية','الاسئلة','التساؤلات','research questions','research question','study questions','questions of the study','questions of the research','questions']};
var TISTOP=['فروض','فرضيات','فرضيه','اهمية','منهج','حدود','مشكلة','مصطلحات','مقدمة','الاطار','الدراسات السابقة','مراجعة','مفاهيم','تعريفات','خطة','هيكل','تقسيم','الفصل','المبحث','المحور','ملخص','مستخلص','شكر','اهداء','فهرس','محتويات','مراجع','قائمة','hypothes','significance','importance','methodolog','method','scope','limitation','delimitation','definition','terms','introduction','literature','background','problem','statement','chapter','abstract','acknowledg','dedication','contents','references','bibliograph','structure','outline','rationale','justification','keywords','key words','الكلمات المفتاحية','العنوان الفرعي'];
function tiNz(s){return String(s||'').toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[^a-z0-9\u0600-\u06FF\s]/g,' ').replace(/[٠-٩]/g,' ').replace(/\s+/g,' ').trim()}
var TIMK=/^\s*(?:[\(\[]?(?:\d{1,2}|[٠-٩]{1,2}|[a-zA-Z]|[أ-ي])[\)\]\.\-–—:]\s*|[•●▪◦·\-–—*]\s+)/;
function tiHead(line,key){ /* returns {rest} if line is the heading `key`; rest = inline value after colon */
 var raw=line.replace(/^\s*(?:(?:\d+|[٠-٩]+)(?:[\.\-]\d+)*[\.\)\-–]?\s*|(?:اولا|ثانيا|ثالثا|رابعا|اولاً|ثانياً|ثالثاً|رابعاً)\s*[:\-–]?\s*)/,'');
 var m=raw.match(/^([^:：]{2,70})[:：]\s*(.*)$/),head=m?m[1]:raw,rest=m?m[2].trim():'';
 var h=tiNz(head);if(!h)return null;if(!m&&raw.length>70)return null;
 return TIH[key].indexOf(h)>=0?{rest:rest}:null}
function tiIsStop(line,p){if(p&&p.lvl>0)return true;var raw=line.replace(/^\s*(?:(?:\d+|[٠-٩]+)(?:[\.\-]\d+)*[\.\)\-–]?\s*)/,'');var m=raw.match(/^([^:：]{2,60})[:：]\s*$/),head=tiNz(m?m[1]:(raw.length<=45?raw:''));if(!head)return false;
 for(var k in TIH)if(TIH[k].indexOf(head)>=0)return true;
 return TISTOP.some(function(w){return head.indexOf(w)==0||(' '+head+' ').indexOf(' '+w+' ')>=0&&head.split(' ').length<=5})}
function tiList(P,i,rest){ /* collect items after heading at index i */
 var items=[],marked=0,k=i+1;if(rest)items.push({t:rest,mk:false});
 for(;k<P.length&&items.length<20;k++){var p=P[k],t=p.t.trim();if(!t)continue;if(tiIsStop(t,p))break;
  var mk=TIMK.test(t)||p.num;
  if(mk){marked++;items.push({t:t.replace(TIMK,'').trim(),mk:true})}
  else if(marked&&items.length&&!/[.؟?!؛]\s*$/.test(items[items.length-1].t)&&t.length<200&&!p.num){items[items.length-1].t+=' '+t}
  else items.push({t:t,mk:false})}
 /* drop intro sentences that end with a colon (e.g. "تهدف الدراسة إلى:") when real items follow */
 var out=items.filter(function(x,j){return !(/[:：]\s*$/.test(x.t)&&j<items.length-1)}).map(function(x){return x.t.replace(/[؛;]\s*$/,'').trim()}).filter(function(x){return x.length>=6});
 return out}
function tiParse(paras){var P=paras.map(function(p){var n=false;try{n=p.el&&p.el.getElementsByTagNameNS('*','numPr').length>0}catch(e){}return {t:p.text||'',lvl:p.lvl||0,num:n}}),r={title:'',obj:[],q:[],srcT:'',srcO:'',srcQ:''};
 for(var i=0;i<P.length;i++){var t=P[i].t.trim();if(!t)continue;
  var h;
  if(!r.title&&(h=tiHead(t,'title'))){var v=h.rest;if(!v){for(var k=i+1;k<P.length&&k<i+4;k++){var u=P[k].t.trim();if(u){if(!tiIsStop(u,P[k])||P[k].lvl==0&&!/^(اهداف|اسئلة)/.test(tiNz(u)))v=u;break}}}
   if(v&&v.length>=8&&v.length<=400){r.title=v.replace(/^["«“]|["»”]$/g,'').trim();r.srcT=t}}
  if(!r.obj.length&&(h=tiHead(t,'obj'))){var L=tiList(P,i,h.rest);if(L.length){r.obj=L;r.srcO=t}}
  if(!r.q.length&&(h=tiHead(t,'q'))){var L2=tiList(P,i,h.rest);if(L2.length){r.q=L2;r.srcQ=t}}}
 return r}
function tiImport(f){docParas(f,function(ps){if(!ps){toast(X('تعذرت قراءة الملف'));return}var r=tiParse(ps);V.tiimp={name:f.name,r:r};tiSheet()})}
function docParas(f,cb){var u=b64dec(f.b64);DOCX.open(u).then(function(d){cb(d.paras)}).catch(function(){cb(null)})}
function tiSheet(){var im=V.tiimp,r=im.r,o=S.ti[S.set.cur]||{},nf=!r.title&&!r.obj.length&&!r.q.length;
 var st=function(ok,src,nm){return ok?'<div class="mut" style="color:var(--ok)">✓ '+X('وجدته تحت: ')+'«'+esc(src.slice(0,50))+'»</div>':'<div class="warn" style="margin:4px 0">'+X('لم أجد قسم ')+nm+' '+X('في الملف، تُرك فارغاً. اكتبه بنفسك أو اتركه كما هو.')+'</div>'};
 var cur=function(k){return o[k]&&String(o[k]).trim()?'<div class="mut">'+X('الموجود حالياً سيُستبدل لو حفظت.')+'</div>':''};
 sheet('<h2>'+X('مراجعة ما قرأه التطبيق')+'</h2><div class="mut">'+esc(im.name)+'</div>'+(nf?'<div class="warn" style="margin:8px 0">'+X('لم أجد عنوان الرسالة ولا الأهداف ولا الأسئلة. يجب أن تكون تحت عناوين واضحة مثل «عنوان الرسالة» و«أهداف البحث» و«أسئلة البحث». لم يتغير شيء.')+'</div>':'<div class="mut" style="margin:6px 0">'+X('راجع وعدّل قبل الحفظ. لن يُحفظ شيء حتى تضغط «حفظ».')+'</div>')+
  '<label>'+X('عنوان الرسالة')+'</label>'+st(r.title,r.srcT,X('عنوان الرسالة'))+'<textarea id="im_t" rows="2">'+esc(r.title)+'</textarea>'+(r.title?cur('title'):'')+
  '<label>'+X('الأهداف (سطر لكل هدف)')+'</label>'+st(r.obj.length,r.srcO,X('الأهداف'))+'<textarea id="im_o" rows="5">'+esc(r.obj.join('\n'))+'</textarea>'+(r.obj.length?cur('obj'):'')+
  '<label>'+X('أسئلة البحث (سطر لكل سؤال)')+'</label>'+st(r.q.length,r.srcQ,X('الأسئلة'))+'<textarea id="im_q" rows="5">'+esc(r.q.join('\n'))+'</textarea>'+(r.q.length?cur('q'):'')+
  '<div class="mut">'+X('الحقول الفارغة لن تغيّر ما عندك. المنهجية لا تتغير.')+'</div><div class="row" style="margin-top:12px">'+(nf?'':'<button class="btn grow" data-a="tiimpok">'+X('حفظ')+'</button>')+'<button class="btn sec'+(nf?' grow':'')+'" data-a="close">'+(nf?X('تم'):X('إلغاء'))+'</button></div>')}
Object.assign(A,{
 tiimp:function(){pick('application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/octet-stream',function(f){if(!f)return;if(!/\.docx$/i.test(f.name)){toast(X('Word (.docx) فقط'));return}tiImport(f)})},
 tiimpok:function(){var o=S.ti[S.set.cur]=S.ti[S.set.cur]||{},t=$('#im_t').value.trim(),b=$('#im_o').value.trim(),q=$('#im_q').value.trim();if(t)o.title=t;if(b)o.obj=b;if(q)o.q=q;V.tires=null;save();closeSheet();keep();toast(X('تم الحفظ. اضغط «افحص الاتساق».'))}});
for(var _k in TIH)TIH[_k]=TIH[_k].map(tiNz);TISTOP=TISTOP.map(tiNz);
