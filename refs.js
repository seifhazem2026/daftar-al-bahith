/* references: store per project, export, check, convert Word paper */
var ST={apa:'APA 7',harvard:'Harvard',footnotes:X('الحواشي (Footnotes)')};
var TY={article:X('مقال في مجلة'),book:X('كتاب'),chapter:X('فصل في كتاب'),web:X('موقع إلكتروني'),thesis:X('رسالة جامعية'),report:X('تقرير / ورقة')};
function segsHtml(segs){return segs.map(function(s){var t=esc(s.t);return s.i?'<i>'+t+'</i>':t}).join('')}
function sortedRefs(list){return C.sortRefs(list)}
function groups(list){var ar=[],en=[];sortedRefs(list).forEach(function(r){(C.lang(r)=='ar'?ar:en).push(r)});return {ar:ar,en:en}}
function curRefs(){return S.refs.filter(function(r){return r.pid==S.set.cur})}
function rRefs(){ensureProject();var sub=V.sub.refs||'store';
 var h=X('<h2>المراجع</h2>')+seg([['store',X('مخزن المراجع')],['mx',X('مصفوفة الدراسات')],['conv',X('تحويل ورقة Word')]],sub,'rsub');
 return h+(sub=='store'?rStore():sub=='mx'?rMx():rConv())}
function rStore(){
 var refs=curRefs(),st=S.set.style,h=X('<div class="card"><label style="margin-top:0">المشروع</label><select id="rp">')+projOpts(S.set.cur)+X('</select><label>نمط التوثيق</label><select id="rs">')+['apa','harvard','footnotes'].map(function(k){return '<option value="'+k+'"'+(k==st?' selected':'')+'>'+ST[k]+'</option>'}).join('')+'</select></div>';
 h+=X('<div class="grid2" style="margin-bottom:10px"><button class="btn" data-a="addref">＋ مرجع جديد</button><button class="btn sec" data-a="pasteref">لصق مرجع جاهز</button></div>');
 if(!refs.length)return h+empty('🔖',X('لا توجد مراجع في «')+esc(pname(S.set.cur))+X('». أضف مراجعك هنا وستبقى محفوظة، وتصدّرها بأي نمط.'));
 var chk=V.chk?'<div class="warn">'+V.chk+'</div>':'';
 h+=X('<div class="grid2" style="margin-bottom:10px"><button class="btn sec" data-a="chkrefs">تحقق من المراجع</button><button class="btn sec" data-a="cpall">نسخ القائمة</button><button class="btn sec" data-a="refword">Word</button><button class="btn sec" data-a="refpdf">PDF</button></div>')+chk;
 var g=groups(refs);h+='<div class="card"><div class="mut" style="margin-bottom:4px">'+refs.length+X(' مرجع · ')+ST[st]+(st=='footnotes'?X(' (قائمة المراجع + الحواشي)'):'')+'</div>';
 [['ar',X('المراجع العربية')],['en',X('المراجع الأجنبية')]].forEach(function(x){if(!g[x[0]].length)return;h+='<h3 style="margin-top:10px">'+x[1]+'</h3>'+g[x[0]].map(function(r){var miss=C.check(r,st),ar=C.lang(r)=='ar';
  return '<div class="ref"><div class="'+(ar?'a':'l')+'">'+segsHtml(C.fmt(r,st))+'</div><div class="mut" style="margin-top:2px">'+(miss.length?X('<span class="chip bad">ناقص: ')+miss.map(X).join(X('، '))+'</span>':X('<span class="chip ok">مكتمل</span>'))+'</div><div class="row" style="margin-top:6px;flex-wrap:wrap"><button class="btn sec sm" data-a="cpcite" data-id="'+r.id+X('">نسخ الاستشهاد</button><button class="btn sec sm" data-a="cpref" data-id="')+r.id+X('">نسخ المرجع</button><button class="btn sec sm" data-a="quotes" data-id="')+r.id+'">'+X('اقتباسات')+' ('+S.notes.filter(function(n){return n.rid==r.id}).length+')</button><button class="btn sec sm" data-a="editref" data-id="'+r.id+X('">تعديل</button></div></div>')}).join('')});
 return h+'</div>'}
function citeOf(r,st){return st=='footnotes'?C.noteFull(r).map(function(s){return s.t}).join(''):C.cite([r],st)}
var RF=[['type',X('النوع'),'sel'],['authors',X('المؤلفون (سطر لكل مؤلف: العائلة، الاسم الأول)'),'area'],['year',X('سنة النشر')],['title',X('العنوان')],['container',X('اسم المجلة / الكتاب / الموقع')],['volume',X('المجلد')],['issue',X('العدد')],['pages',X('الصفحات (مثال 47-69)')],['editors',X('المحرر (للفصول)')],['publisher',X('الناشر')],['place',X('مكان النشر')],['edition',X('الطبعة')],['university',X('الجامعة (للرسائل)')],['thesisType',X('نوع الرسالة')],['doi','DOI'],['url',X('الرابط')],['accessed',X('تاريخ الاطلاع')]];
var SHOW={article:['authors','year','title','container','volume','issue','pages','doi','url'],book:['authors','year','title','edition','publisher','place','url'],chapter:['authors','year','title','container','editors','pages','edition','publisher','place','url'],web:['authors','year','title','container','url','accessed'],thesis:['authors','year','title','thesisType','university','url'],report:['authors','year','title','publisher','place','url','doi']};
function authText(r){return (r.authors||[]).map(function(a){return a.g?a.f+(C.isAr(a.f)?X('، '):', ')+a.g:a.f}).join('\n')}
function refEd(orig,pre){var isNew=!orig.id,w=Object.assign({},pre||orig),ty=w.type||'article';if(w.authors_txt==null)w.authors_txt=authText(w);
 var grab=function(){SHOW[ty].forEach(function(k){var e=$('#r_'+k);if(e){if(k=='authors')w.authors_txt=e.value;else w[k]=e.value}})};
 var draw=function(){sheet('<h2>'+(isNew?X('مرجع جديد'):X('تعديل المرجع'))+X('</h2><label>النوع</label><select id="r_type">')+Object.keys(TY).map(function(k){return '<option value="'+k+'"'+(k==ty?' selected':'')+'>'+TY[k]+'</option>'}).join('')+'</select>'+SHOW[ty].map(function(k){var f=RF.filter(function(x){return x[0]==k})[0];var val=k=='authors'?(w.authors_txt||''):(w[k]||'');return '<label>'+f[1]+'</label>'+(f[2]=='area'?'<textarea id="r_'+k+'" rows="3">'+esc(val)+'</textarea>':'<input id="r_'+k+'" value="'+esc(val)+'">')}).join('')+X('<div class="row" style="margin-top:14px"><button class="btn grow" id="r_ok">حفظ</button>')+(isNew?'':X('<button class="btn bad" id="r_del">حذف</button>'))+X('<button class="btn sec" data-a="close">إلغاء</button></div>'));
  $('#r_type').onchange=function(){grab();ty=this.value;draw()};
  $('#r_ok').onclick=function(){grab();var o={type:ty};SHOW[ty].forEach(function(k){if(k!='authors')o[k]=String(w[k]||'').trim()});
   var lines=String(w.authors_txt||'').split(/\n+/).map(function(x){return x.trim()}).filter(Boolean);
   o.authors=lines.map(function(l){if(/[,،]/.test(l)){var q=l.split(/\s*[,،]\s*/);return {f:q[0],g:q.slice(1).join(' ')}}return {f:l,g:''}});
   if(!o.title){toast(X('اكتب العنوان'));return}
   if(isNew){o.id=uid();o.pid=S.set.cur;o.ts=Date.now();S.refs.push(o)}else{var keep={id:orig.id,pid:orig.pid,ts:orig.ts};Object.keys(orig).forEach(function(k){delete orig[k]});Object.assign(orig,o,keep)}
   V.chk='';save();closeSheet();render()};
  if(!isNew)$('#r_del').onclick=function(){if(confirm(X('حذف المرجع؟'))){S.refs=S.refs.filter(function(x){return x.id!=orig.id});save();closeSheet();render()}}};
 draw()}
function refsHtmlDoc(refs,st,title){var g=groups(refs),h='<h1>'+esc(title)+'</h1>';
 [['ar',X('المراجع العربية')],['en',X('المراجع الأجنبية')]].forEach(function(x){if(!g[x[0]].length)return;h+='<h2>'+x[1]+'</h2>'+g[x[0]].map(function(r){return '<p class="r '+(x[0]=='ar'?'a':'e')+'" dir="'+(x[0]=='ar'?'rtl':'ltr')+'">'+segsHtml(C.fmt(r,st))+'</p>'}).join('')});
 return pdfWrap(h)}
function pdfWrap(body){return '<!doctype html><html dir="rtl"><head><meta charset="utf-8"><style>@page{margin:20mm}body{font-family:"Noto Naskh Arabic","Noto Sans Arabic","Times New Roman",serif;font-size:13.5pt;line-height:1.9;color:#000;direction:rtl}h1{font-size:20pt;text-align:center;margin:0 0 14px}h2{font-size:16pt;margin:16px 0 6px}h3{font-size:14pt;margin:12px 0 4px}p{margin:0 0 7px;text-align:justify}p.e{text-align:left;padding-left:1.1cm;text-indent:-1.1cm}p.a{padding-right:1.1cm;text-indent:-1.1cm}.fn{border-top:1px solid #888;margin:2px 0 10px;padding-top:3px;font-size:10.5pt;line-height:1.6}.fn div{margin:1px 0}sup{font-size:9pt}table{border-collapse:collapse}td{border:1px solid #999;padding:3px 6px}</style></head><body>'+body+'</body></html>'}
/* ---- minimal docx writer ---- */
function xesc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function mkDocx(paras,opt){opt=opt||{};var enc=new TextEncoder();
 var body=paras.map(function(p){if(p.tbl)return mkTbl(p);var ar=p.ar,pp='<w:pPr>'+(ar?'<w:bidi/>':'')+'<w:spacing w:after="'+(p.after||140)+'" w:line="300" w:lineRule="auto"/>'+(p.hang?(ar?'<w:ind w:right="720" w:hanging="720"/>':'<w:ind w:left="720" w:hanging="720"/>'):'')+(p.center?'<w:jc w:val="center"/>':'')+'</w:pPr>';
  var rs=p.segs.map(function(s){var a=C.isAr(s.t),sz=p.size||26,f=a?'Simplified Arabic':'Times New Roman';return '<w:r><w:rPr><w:rFonts w:ascii="'+f+'" w:hAnsi="'+f+'" w:cs="Simplified Arabic" w:eastAsia="'+f+'"/>'+(s.b||p.b?'<w:b/><w:bCs/>':'')+(s.i?'<w:i/><w:iCs/>':'')+'<w:sz w:val="'+sz+'"/><w:szCs w:val="'+sz+'"/>'+(a?'<w:rtl/>':'')+'</w:rPr><w:t xml:space="preserve">'+xesc(s.t)+'</w:t></w:r>'}).join('');
  return '<w:p>'+pp+rs+'</w:p>'}).join('');
 var doc='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+body+'<w:sectPr>'+(opt.land?'<w:pgSz w:w="16838" w:h="11906" w:orient="landscape"/>':'<w:pgSz w:w="11906" w:h="16838"/>')+'<w:pgMar w:top="1000" w:right="1000" w:bottom="1000" w:left="1000" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>';
 return ZIP.write([{name:'[Content_Types].xml',data:enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>')},
  {name:'_rels/.rels',data:enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>')},
  {name:'word/document.xml',data:enc.encode(doc)}])}
function mkTbl(p){var ar=p.ar,n=p.tbl[0].length,w=Math.floor(14800/n),bd='<w:top w:val="single" w:sz="4" w:color="888888"/><w:left w:val="single" w:sz="4" w:color="888888"/><w:bottom w:val="single" w:sz="4" w:color="888888"/><w:right w:val="single" w:sz="4" w:color="888888"/><w:insideH w:val="single" w:sz="4" w:color="888888"/><w:insideV w:val="single" w:sz="4" w:color="888888"/>';
 return '<w:tbl><w:tblPr><w:tblW w:w="0" w:type="auto"/>'+(ar?'<w:bidiVisual/>':'')+'<w:tblBorders>'+bd+'</w:tblBorders><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>'+p.tbl[0].map(function(){return '<w:gridCol w:w="'+w+'"/>'}).join('')+'</w:tblGrid>'+p.tbl.map(function(row,ri){return '<w:tr>'+row.map(function(c){var a=C.isAr(c),f=a?'Simplified Arabic':'Times New Roman';return '<w:tc><w:tcPr><w:tcW w:w="'+w+'" w:type="dxa"/>'+(ri==0?'<w:shd w:val="clear" w:color="auto" w:fill="DCE6F7"/>':'')+'</w:tcPr><w:p><w:pPr>'+(a?'<w:bidi/>':'')+'<w:spacing w:after="40"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="'+f+'" w:hAnsi="'+f+'" w:cs="Simplified Arabic"/>'+(ri==0?'<w:b/><w:bCs/>':'')+'<w:sz w:val="20"/><w:szCs w:val="20"/>'+(a?'<w:rtl/>':'')+'</w:rPr><w:t xml:space="preserve">'+xesc(c)+'</w:t></w:r></w:p></w:tc>'}).join('')+'</w:tr>'}).join('')+'</w:tbl><w:p/>'}
function refParas(refs,st,title){var ps=[{segs:[{t:title}],ar:true,b:true,size:32,center:true,after:240}],g=groups(refs);
 [['ar',X('المراجع العربية')],['en',X('المراجع الأجنبية')]].forEach(function(x){if(!g[x[0]].length)return;ps.push({segs:[{t:x[1]}],ar:x[0]=='ar',b:true,size:28,after:160});g[x[0]].forEach(function(r){ps.push({segs:C.fmt(r,st),ar:x[0]=='ar',hang:true})})});return ps}
var MIMEDOCX='application/vnd.openxmlformats-officedocument.wordprocessingml.document';
function fname(s){return String(s).replace(/[\\/:*?"<>|]+/g,'_').slice(0,60)}
/* ---- store actions ---- */
Object.assign(A,{
 rsub:function(e){V.sub.refs=e.dataset.v;render()},
 addref:function(){refEd({})},editref:function(e){refEd(S.refs.filter(function(r){return r.id==e.dataset.id})[0])},
 pasteref:function(){sheet(X('<h2>لصق مرجع جاهز</h2><div class="mut">الصق المرجع بنمط APA وسيُفكك تلقائياً، وتراجعه قبل الحفظ.</div><textarea id="pr" rows="5" class="ltr"></textarea><div class="row" style="margin-top:12px"><button class="btn grow" id="pr_ok">تحليل</button><button class="btn sec" data-a="close">إلغاء</button></div>'));
  $('#pr_ok').onclick=function(){var r=C.parseRef({text:$('#pr').value,runs:[]});if(!r){toast(X('لم أتعرف على المرجع. تأكد من وجود السنة بين قوسين'));return}closeSheet();r.authors_txt=authText(r);delete r.raw;delete r.alias;refEd({},r)}},
 chkrefs:function(){var st=S.set.style,bad=curRefs().map(function(r){var m=C.check(r,st);return m.length?'• '+C.fmt(r,'apa').map(function(s){return s.t}).join('').slice(0,60)+X('… ← ناقص: ')+m.map(X).join(X('، ')):''}).filter(Boolean);V.chk=bad.length?'<b>'+bad.length+X(' مرجع فيه بيانات ناقصة (حسب نمط ')+ST[st]+'):</b><br>'+bad.map(esc).join('<br>'):X('✓ كل المراجع مكتملة حسب نمط ')+ST[st];keep()},
 cpall:function(){var st=S.set.style,g=groups(curRefs());copyTxt([].concat(g.ar,g.en).map(function(r){return refText(r,st)}).join('\n\n'))},
 cpref:function(e){copyTxt(refText(S.refs.filter(function(r){return r.id==e.dataset.id})[0],S.set.style))},
 cpcite:function(e){copyTxt(citeOf(S.refs.filter(function(r){return r.id==e.dataset.id})[0],S.set.style))},
 refword:function(){var t=X('قائمة المراجع — ')+pname(S.set.cur);saveOut(fname(X('مراجع-')+pname(S.set.cur))+'.docx',MIMEDOCX,mkDocx(refParas(curRefs(),S.set.style,t)))},
 refpdf:function(){savePdf(refsHtmlDoc(curRefs(),S.set.style,X('قائمة المراجع — ')+pname(S.set.cur)),fname(X('مراجع-')+pname(S.set.cur)))}
});
document.addEventListener('change',function(e){if(e.target.id=='rp'){S.set.cur=e.target.value;V.chk='';save();keep()}if(e.target.id=='rs'){S.set.style=e.target.value;V.chk='';save();keep()}});
/* ---- conversion of a finished Word paper ---- */
function rConv(){var c=V.conv,h=X('<div class="card"><h3>حوّل ورقتك الجاهزة</h3><div class="mut">ارفع ملف Word (.docx) مكتوب بنمط APA، وسيتحول الاستشهاد داخل النص وقائمة المراجع إلى Harvard أو الحواشي. ملفك الأصلي يبقى كما هو.</div>')+
 X('<label>التحويل إلى</label><select id="ct"><option value="harvard"')+((V.ct||'harvard')=='harvard'?' selected':'')+'>Harvard</option><option value="footnotes"'+(V.ct=='footnotes'?' selected':'')+X('>الحواشي (Footnotes)</option></select><div style="height:10px"></div><button class="btn full" data-a="pickdoc">اختيار ملف Word (.docx)</button></div>');
 if(V.cbusy)h+=X('<div class="card empty"><b style="color:#9fb3d6">…</b>جاري التحويل…</div>');
 if(V.cerr)h+='<div class="warn">'+V.cerr+'</div>';
 if(c){var r=c.rep;h+='<div class="card"><h3>'+esc(c.name)+'</h3><div class="mut">'+(c.target=='harvard'?'Harvard':X('الحواشي'))+'</div>'+
  X('<div style="margin:8px 0"><span class="chip ok">استشهادات تم تحويلها: ')+r.converted+X('</span><span class="chip">مراجع: ')+r.refsParsed+X(' من ')+r.refsTotal+'</span>'+(c.target=='footnotes'?X('<span class="chip">حواشي: ')+(r.footnotes||0)+'</span>':'')+'</div>'+
  (r.converted==0?X('<div class="warn">لم أجد استشهادات داخل النص بنمط APA مثل (المؤلف، 2020). تأكد أن الورقة بنمط APA.</div>'):'')+
  (r.unparsedRefs.length?X('<div class="warn"><b>مراجع لم أستطع تحليلها (تُركت كما هي):</b><br>')+r.unparsedRefs.map(esc).join('<br>')+'</div>':'')+
  (r.unmatched.length?X('<div class="warn"><b>استشهادات لم أجد مرجعها (تُركت كما هي):</b><br>')+r.unmatched.map(esc).join('<br>')+'</div>':'')+
  (r.guessed.length?X('<div class="warn"><b>راجع هذه (ربطتها باختصار الجهة):</b><br>')+r.guessed.map(esc).join('<br>')+'</div>':'')+
  X('<div class="mut" style="margin-top:6px">نموذج من قائمة المراجع بعد التحويل:</div>')+r.sample.slice(0,2).map(function(s){return '<div class="b '+(C.isAr(s)?'':'ltr')+'">'+esc(s)+'</div>'}).join('')+
  X('<div class="grid2" style="margin-top:10px"><button class="btn" data-a="cvword">حفظ Word</button><button class="btn sec" data-a="cvpdf">PDF</button></div><button class="btn sec full" style="margin-top:8px" data-a="cvlib">حفظ الأصل والنسخة المحولة في مكتبتي</button>')+
  (c.target=='footnotes'?X('<div class="mut" style="margin-top:8px">ملف Word الناتج فيه حواشي سفلية حقيقية. في PDF تظهر الحواشي أسفل كل فقرة.</div>'):'')+'</div>'}
 return h}
document.addEventListener('change',function(e){if(e.target.id=='ct')V.ct=e.target.value});
Object.assign(A,{
 pickdoc:function(){V.cerr='';V.conv=null;pick(MIMEDOCX+',application/octet-stream',async function(f){if(!f)return;if(!/\.docx$/i.test(f.name)){V.cerr=X('الملف لازم يكون Word بصيغة .docx فقط.');keep();return}
  V.cbusy=true;keep();var tg=V.ct||'harvard';try{var u=b64dec(f.b64),r=await C.convert(u,tg);V.conv={name:f.name,target:tg,bytes:r.bytes,rep:r.report,orig:f.b64}}catch(e){var m=String(e&&e.message||e);V.cerr=m=='NOREFS'?X('لم أجد قسم «المراجع» في الورقة. تأكد أن العنوان «المراجع» أو «قائمة المراجع».'):m=='NOPARSE'?X('وجدت قسم المراجع لكن لم أستطع قراءة المراجع بنمط APA.'):X('تعذر قراءة الملف. تأكد أنه Word (.docx) سليم.')}
  V.cbusy=false;keep()})},
 cvword:function(){var c=V.conv;saveOut(c.name.replace(/\.docx$/i,'')+' - '+(c.target=='harvard'?'Harvard':'Footnotes')+'.docx',MIMEDOCX,c.bytes)},
 cvpdf:async function(){var c=V.conv,d=await DOCX.open(c.bytes),m=DOCX.model(d,c.rep.notesList),h='',base=0;
  m.forEach(function(p){var ar=C.isAr(p.text),inner=p.segs.map(function(s){return s.fn?'<sup>'+(base+s.fn)+'</sup>':(s.i?'<i>'+esc(s.t)+'</i>':esc(s.t))}).join('');
   var tag=p.lvl?'h3':'p',cls=/^(المراجع|قائمة المراجع|المراجع العربية|المراجع الأجنبية)$/.test(p.text)?'':'';
   h+='<'+tag+' dir="'+(ar?'rtl':'ltr')+'" style="text-align:'+(p.lvl?(ar?'right':'left'):'justify')+'">'+inner+'</'+tag+'>';
   if(p.notes.length)h+='<div class="fn" dir="rtl">'+p.notes.map(function(n,k){var a=C.isAr(n.map(function(s){return s.t}).join(''));return '<div dir="'+(a?'rtl':'ltr')+'"><sup>'+(k+1)+'</sup> '+segsHtml(n)+'</div>'}).join('')+'</div>';base+=p.notes.length});
  savePdf(pdfWrap(h),fname(c.name.replace(/\.docx$/i,''))+'-'+c.target)},
 cvlib:async function(){var c=V.conv,pid=ensureProject();var a=uid(),b=uid();await DB.put('b:'+a,c.orig);await DB.put('b:'+b,ZIP&&b64enc(c.bytes));
  S.files.push({id:a,pid:pid,name:c.name.replace(/\.docx$/i,'')+X(' (الأصل APA).docx'),size:Math.round(c.orig.length*3/4),ts:Date.now()},{id:b,pid:pid,name:c.name.replace(/\.docx$/i,'')+' - '+(c.target=='harvard'?'Harvard':'Footnotes')+'.docx',size:c.bytes.length,ts:Date.now()});save();toast(X('تم الحفظ في «')+pname(pid)+'»')}
});

/* ---- quotes linked to a reference ---- */
function quotesSheet(rid){var r=S.refs.filter(function(x){return x.id==rid})[0];if(!r)return;V.qref=rid;var ns=S.notes.filter(function(n){return n.rid==rid});
 sheet('<h2>'+X('اقتباسات المرجع')+' '+esc(mxAuth(r))+' ('+(r.year||'—')+')</h2><div class="mut" style="margin-bottom:8px">'+X('كل اقتباس مربوط بالمرجع ورقم الصفحة، وجاهز للنسخ مع الاستشهاد بنمط ')+ST[S.set.style]+'</div><button class="btn full" id="q_add">'+X('＋ إضافة اقتباس')+'</button><div style="height:8px"></div>'+(ns.length?ns.map(function(n){return '<div class="card"><div class="'+(C.isAr(n.text)?'':'ltr')+' pre" style="font-size:14px">'+esc(quoteText(n))+'</div><div class="mut">'+(n.pg?X('ص ')+esc(n.pg):X('بدون رقم صفحة'))+'</div><div class="row" style="margin-top:6px"><button class="btn sm grow" data-qa="cp" data-id="'+n.id+'">'+X('نسخ مع الاستشهاد')+'</button><button class="btn sec sm" data-qa="ed" data-id="'+n.id+'">'+X('تعديل')+'</button></div></div>'}).join(''):empty('📝',X('لا توجد اقتباسات لهذا المرجع بعد.')))+'<button class="btn sec full" data-a="qclose">'+X('إغلاق')+'</button>');
 $('#q_add').onclick=function(){noteEd({pid:r.pid,rid:rid,q:true})};
 document.querySelectorAll('#ov [data-qa]').forEach(function(b){b.onclick=function(ev){ev.stopPropagation();var n=S.notes.filter(function(x){return x.id==b.dataset.id})[0];if(b.dataset.qa=='cp')copyTxt(quoteText(n));else noteEd(n)}})}
A.quotes=function(e){quotesSheet(e.dataset.id)};A.qclose=function(){V.qref=null;closeSheet()};
/* ---- literature matrix ---- */
var MXF=[['aim','الهدف'],['method','المنهج والعينة'],['findings','النتائج'],['gap','الفجوة / القصور']];
function mxRow(rid){var x=S.mx.filter(function(q){return q.rid==rid})[0];return x}
function rMx(){var refs=C.sortRefs(curRefs()),h='<div class="card"><label style="margin-top:0">'+X('المشروع')+'</label><select id="rp">'+projOpts(S.set.cur)+'</select><div class="mut" style="margin-top:8px">'+X('جدول لكل دراسة: الباحث والسنة والهدف والمنهج والنتائج والفجوة. اكتب ملاحظاتك على كل مرجع (أو اقتباساته) ثم اضغط «تعبئة من الملاحظات».')+'</div></div>';
 if(!refs.length)return h+empty('🔖',X('أضف مراجع للمشروع أولاً، وستظهر هنا في جدول.'));
 var filled=refs.filter(function(r){var x=mxRow(r.id);return x&&x.aim&&x.method&&x.findings&&x.gap}).length;
 h+='<div class="grid2" style="margin-bottom:10px"><button class="btn" data-a="mxall">'+X('تعبئة الكل من الملاحظات')+'</button><button class="btn sec" data-a="mxcp">'+X('نسخ الجدول')+'</button><button class="btn sec" data-a="mxword">Word</button><button class="btn sec" data-a="mxpdf">PDF</button></div><div class="mut" style="margin-bottom:8px">'+refs.length+X(' دراسة · مكتملة: ')+filled+'</div>';
 var cur=null;
 refs.forEach(function(r){var g=C.lang(r),x=mxRow(r.id)||{};if(g!=cur){cur=g;h+='<h3 style="margin:10px 0 6px">'+(g=='ar'?X('الدراسات العربية'):X('الدراسات الأجنبية'))+'</h3>'}
  h+='<div class="card"><div class="row"><div class="grow"><b>'+esc(mxAuth(r))+' ('+(r.year||'—')+')</b><div class="mut '+(g=='ar'?'':'ltr')+'">'+esc(String(r.title||'').slice(0,90))+'</div></div></div>'+
  MXF.map(function(f){var v=x[f[0]];return '<div class="b"><span class="chip">'+X(f[1])+'</span>'+(v?'<span class="pre">'+esc(v)+'</span>':'<span class="mut">—</span>')+'</div>'}).join('')+
  '<div class="row" style="margin-top:6px"><button class="btn sm grow" data-a="mxfill" data-id="'+r.id+'">'+X('تعبئة من الملاحظات')+'</button><button class="btn sec sm" data-a="mxed" data-id="'+r.id+'">'+X('تعديل')+'</button></div></div>'});
 return h}
function mxSplit(t){var out=[];String(t||'').split(/\n+/).forEach(function(l){l=l.trim();if(!l)return;var m=/^([^:：]{2,30})[:：]\s*(.+)$/.exec(l);if(m){out.push({lab:C.norm(m[1]),t:m[2].trim()});return}
  l.split(/(?<=[.!?؟؛])\s+/).forEach(function(s){s=s.trim();if(s.length>8)out.push({lab:'',t:s})})});return out}
var MXL={aim:/^(الهدف|الاهداف|هدف|aim|aims|purpose|objective|objectives)$/,method:/^(المنهج|المنهجيه|منهج|العينه|الاداه|method|methods|methodology|sample|design)$/,findings:/^(النتايج|نتايج|النتيجه|findings|results|finding|result)$/,gap:/^(الفجوه|القصور|المحدوديات|التوصيات|gap|limitations|limitation|recommendations)$/};
var MXC={aim:/(تهدف|يهدف|هدفت|هدف الدراسه|aim|purpose|objective|seeks? to|sought to|investigat|this study (examin|explor))/,method:/(منهج|عينه|استبيان|مقابل|دراسه حاله|تجريب|وصفي|تحليل المحتوي|مشارك|survey|questionnaire|interview|sample|participants|qualitative|quantitative|mixed method|case study|methodolog|regression|experiment)/,gap:/(فجوه|قصور|لم تتناول|لم تتطرق|محدوديه|توصي|يوصي|مستقبليه|gap|limitation|future research|did not|lack|not address|recommend)/,findings:/(نتايج|نتيجه|توصلت|اظهر|كشف|وجد|findings|results|found|showed|revealed|concluded|significant)/};
function mxCollect(r){var ns=S.notes.filter(function(n){return n.rid==r.id});if(!ns.length){var f=C.norm((r.authors&&r.authors[0]&&r.authors[0].f)||'');if(f.length>2)ns=S.notes.filter(function(n){return n.pid==r.pid&&!n.rid&&C.norm(n.title+' '+n.text).indexOf(f)>=0})}return ns}
function mxFill(r){var ns=mxCollect(r);if(!ns.length)return -1;var got={aim:[],method:[],findings:[],gap:[]};
 ns.forEach(function(n){mxSplit(n.title+'\n'+n.text).forEach(function(p){var k=null;if(p.lab){for(var a in MXL)if(MXL[a].test(p.lab)){k=a;break}}
  if(k){got[k].push(p.t);return}if(n.q&&n.text.length>60&&!/[:：]/.test(p.t)){}
  var c=C.norm(p.t);for(var a2 of ['aim','method','gap','findings'])if(MXC[a2].test(c)){got[a2].push(p.t);return}})});
 var x=mxRow(r.id);if(!x){x={id:uid(),pid:r.pid,rid:r.id,aim:'',method:'',findings:'',gap:''};S.mx.push(x)}var n=0;
 MXF.forEach(function(f){var k=f[0];if(!x[k]&&got[k].length){x[k]=got[k].slice(0,2).join(C.isAr(got[k][0])?'؛ ':'; ').slice(0,320);n++}});return n}
function mxText(refs){return refs.map(function(r){var x=mxRow(r.id)||{};return mxAuth(r)+' ('+(r.year||'—')+')\n'+MXF.map(function(f){return X(f[1])+': '+(x[f[0]]||'—')}).join('\n')}).join('\n\n')}
function mxTable(refs){var hd=[X('الباحث'),X('السنة'),X('الهدف'),X('المنهج والعينة'),X('النتائج'),X('الفجوة / القصور')];return [hd].concat(refs.map(function(r){var x=mxRow(r.id)||{};return [mxAuth(r),String(r.year||'—'),x.aim||'',x.method||'',x.findings||'',x.gap||'']}))}
Object.assign(A,{
 mxfill:function(e){var r=S.refs.filter(function(x){return x.id==e.dataset.id})[0],n=mxFill(r);if(n<0)toast(X('لا توجد ملاحظات مرتبطة بهذا المرجع. اربط ملاحظاتك به من «اقتباسات» أو من محرر الملاحظة.'));else{save();keep();toast(n?X('تمت تعبئة ')+n+X(' حقول'):X('لم أجد جديداً في الملاحظات'))}},
 mxall:function(){var t=0,none=0;curRefs().forEach(function(r){var n=mxFill(r);if(n<0)none++;else t+=n});save();keep();toast(X('تمت تعبئة ')+t+X(' حقول · بدون ملاحظات: ')+none)},
 mxed:function(e){var r=S.refs.filter(function(q){return q.id==e.dataset.id})[0],x=mxRow(r.id)||{};sheet('<h2>'+esc(mxAuth(r))+' ('+(r.year||'—')+')</h2>'+MXF.map(function(f){return '<label>'+X(f[1])+'</label><textarea id="mx_'+f[0]+'" rows="3">'+esc(x[f[0]]||'')+'</textarea>'}).join('')+'<div class="row" style="margin-top:14px"><button class="btn grow" id="mx_ok">'+X('حفظ')+'</button><button class="btn sec" data-a="close">'+X('إلغاء')+'</button></div>');
  $('#mx_ok').onclick=function(){var y=mxRow(r.id);if(!y){y={id:uid(),pid:r.pid,rid:r.id};S.mx.push(y)}MXF.forEach(function(f){y[f[0]]=$('#mx_'+f[0]).value.trim()});save();closeSheet();render()}},
 mxcp:function(){copyTxt(mxText(C.sortRefs(curRefs())))},
 mxword:function(){var refs=C.sortRefs(curRefs()),t=X('مصفوفة الدراسات — ')+pname(S.set.cur);saveOut(fname(X('مصفوفة-')+pname(S.set.cur))+'.docx',MIMEDOCX,mkDocx([{segs:[{t:t}],ar:LANG!='en',b:true,size:32,center:true,after:240},{tbl:mxTable(refs),ar:LANG!='en'}],{land:true}))},
 mxpdf:function(){var rows=mxTable(C.sortRefs(curRefs()));var h='<h1>'+esc(X('مصفوفة الدراسات — ')+pname(S.set.cur))+'</h1><table style="width:100%;font-size:10.5pt;line-height:1.6"><tr>'+rows[0].map(function(c){return '<th style="border:1px solid #999;background:#e8eef9;padding:4px">'+esc(c)+'</th>'}).join('')+'</tr>'+rows.slice(1).map(function(r){return '<tr>'+r.map(function(c){return '<td dir="auto" style="vertical-align:top">'+esc(c)+'</td>'}).join('')+'</tr>'}).join('')+'</table>';savePdf(pdfWrap(h).replace('@page{margin:20mm}','@page{size:A4 landscape;margin:14mm}'),fname(X('مصفوفة-')+pname(S.set.cur)))}
});
