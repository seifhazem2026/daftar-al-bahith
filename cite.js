/* citation engine: formatting APA7 / Harvard / Footnotes(Chicago notes), parsing APA lists, conversion */
var C=(function(){
 var AR=/[\u0600-\u06FF]/;
 function isAr(s){return AR.test(s||'')}
 function d2a(s){return String(s||'').replace(/[\u0660-\u0669]/g,function(c){return c.charCodeAt(0)-0x660}).replace(/[\u06F0-\u06F9]/g,function(c){return c.charCodeAt(0)-0x6F0})}
 function norm(s){s=d2a(s||'');try{s=s.normalize('NFD')}catch(e){}
  s=s.replace(/[\u0300-\u036f\u064B-\u065F\u0670\u0640]/g,'').replace(/[\u2066-\u2069\u200e\u200f]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[đĐ]/g,'d').replace(/ø/g,'o').replace(/ł/g,'l').toLowerCase();
  return s.replace(/[^a-z0-9\u0621-\u064A\s&]/g,' ').replace(/\s+/g,' ').trim()}
 function dash(s){return String(s||'').replace(/\s*[-–—]\s*/g,'–')}
 /* ---------- builder ---------- */
 function B(){var a=[];var o={t:function(x,it){if(!x)return o;var l=a.length?a[a.length-1].t:'';if(/[.?!؟]$/.test(l)&&/^[.]/.test(x))x=x.slice(1);if(/[.,،]$/.test(l)&&/^[,،]/.test(x))x=x.slice(1);if(!x)return o;
   if(a.length&&!!a[a.length-1].i==!!it)a[a.length-1].t+=x;else a.push({t:x,i:!!it});return o},
  i:function(x){return o.t(x,true)},out:function(){return a.filter(function(s){return s.t})},str:function(){return a.map(function(s){return s.t}).join('')}};return o}
 function endDot(s){s=String(s||'').trim();return /[.?!؟:]$/.test(s)?s:s+'.'}
 function trimDot(s){return String(s||'').trim().replace(/[.,،]+$/,'')}
 function lang(r){var s=(r.title||'')+(r.authors&&r.authors[0]?r.authors[0].f:'');return isAr(s)?'ar':'en'}
 function isOrg(r){return r.authors&&r.authors.length==1&&!r.authors[0].g}
 /* ---------- author strings ---------- */
 function initials(g,ar){if(ar||!g)return g||'';if(/^([A-ZÀ-Ž][a-zà-ž]?\.\s?)+$/.test(g.trim()))return g.trim();return g.split(/[\s-]+/).filter(Boolean).map(function(x){return x[0].toUpperCase()+'.'}).join(' ')}
 function authApa(r){var ar=lang(r)=='ar',A=r.authors||[];if(!A.length)return '';
  var f=A.map(function(a){return a.g?a.f+(ar?'، ':', ')+initials(a.g,ar):a.f});
  if(f.length==1)return f[0];
  if(ar)return f.slice(0,-1).join('، ')+'، و'+f[f.length-1];
  if(f.length==2)return f[0]+', & '+f[1];
  return f.slice(0,-1).join(', ')+', & '+f[f.length-1]}
 function authHar(r){var ar=lang(r)=='ar',A=r.authors||[];if(!A.length)return '';
  var f=A.map(function(a){return a.g?a.f+(ar?'، ':', ')+(ar?a.g:initials(a.g,ar).replace(/\.\s/g,'.')):a.f});
  if(f.length==1)return f[0];
  if(ar)return f.slice(0,-1).join('، ')+' و'+f[f.length-1];
  return f.slice(0,-1).join(', ')+' and '+f[f.length-1]}
 function nat(a,ar){return a.g?(ar?a.g+' '+a.f:initials(a.g,ar)+' '+a.f):a.f}
 function authNote(r){var ar=lang(r)=='ar',A=(r.authors||[]).map(function(a){return nat(a,ar)});
  if(!A.length)return '';if(A.length==1)return A[0];if(A.length==2)return A[0]+(ar?' و':' and ')+A[1];
  if(A.length>=4)return A[0]+(ar?' وآخرون':' et al.');return A.slice(0,-1).join(ar?'، ':', ')+(ar?'، و':', and ')+A[A.length-1]}
 function authBib(r){var ar=lang(r)=='ar',A=r.authors||[];if(!A.length)return '';
  var out=[];A.forEach(function(a,k){out.push(k==0&&a.g?a.f+(ar?'، ':', ')+(ar?a.g:initials(a.g,ar)):nat(a,ar))});
  if(out.length==1)return out[0];if(out.length==2)return out[0]+(ar?'، و':', and ')+out[1];return out.slice(0,-1).join(ar?'، ':', ')+(ar?'، و':', and ')+out[out.length-1]}
 function yr(r,ar){return r.year?(r.year+(r.ysuf||'')):(ar?'د.ت':'n.d.')}
 /* ---------- reference formats ---------- */
 function fmt(r,style){
  var ar=lang(r)=='ar',b=B(),T=r.type||'article',cm=ar?'،':',';
  var pg=dash(r.pages),link=r.doi?(/^http/.test(r.doi)?r.doi:'https://doi.org/'+r.doi):r.url||'';
  if(style=='apa'){
   var au=authApa(r);
   if(au)b.t(endDot(au)+' ');
   b.t('('+yr(r,ar)+'). ');
   var ed=r.edition?' ('+r.edition+')':'';
   if(!au){/* title first */}
   if(T=='article'){b.t(endDot(r.title)+' ');if(r.container)b.i(r.container);if(r.volume){b.t(cm+' ');b.i(r.volume)}if(r.issue)b.t('('+r.issue+')');if(pg)b.t(cm+' '+pg);b.t('.');if(link)b.t(' '+link)}
   else if(T=='chapter'){b.t(endDot(r.title)+' ');b.t(ar?'في ':'In ');if(r.editors)b.t(r.editors+(ar?' (محرر)'+cm+' ':' (Ed'+(/&|and|،| و/.test(r.editors)?'s':'')+'.), '));b.i(r.container||'');if(pg||r.edition)b.t(' ('+(r.edition?r.edition+(pg?cm+' ':''):'')+(pg?(ar?'ص ':'pp. ')+pg:'')+')');b.t('. ');if(r.publisher)b.t(endDot(r.publisher));if(link)b.t(' '+link)}
   else if(T=='web'){b.i(trimDot(r.title));b.t('. ');if(r.container)b.t(endDot(r.container)+' ');if(link)b.t(link)}
   else if(T=='thesis'){b.i(trimDot(r.title));b.t(' ['+(r.thesisType||(ar?'رسالة ماجستير':"Master's thesis"))+(r.university?cm+' '+r.university:'')+'].');if(link)b.t(' '+link)}
   else{b.i(trimDot(r.title));if(ed)b.t(ed);b.t('. ');if(r.publisher)b.t(endDot(r.publisher));if(link)b.t(' '+link)}
  }else if(style=='harvard'){
   var ah=authHar(r);if(ah)b.t(ah+' ');
   b.t('('+yr(r,ar)+') ');
   if(T=='article'){b.t((ar?'«':'‘')+trimDot(r.title)+(ar?'»':'’')+cm+' ');if(r.container)b.i(r.container);if(r.volume)b.t(cm+' '+r.volume);if(r.issue)b.t('('+r.issue+')');if(pg)b.t(cm+' '+(ar?'ص ':(/–/.test(pg)?'pp. ':'p. '))+pg);b.t('.');if(link)b.t(' '+(ar?'متاح على: ':'Available at: ')+link+'.')}
   else if(T=='chapter'){b.t((ar?'«':'‘')+trimDot(r.title)+(ar?'»':'’')+cm+' '+(ar?'في ':'in '));if(r.editors)b.t(r.editors+(ar?' (محرر). ':' (eds.) '));b.i(r.container||'');b.t('. ');if(r.place)b.t(r.place+': ');if(r.publisher)b.t(r.publisher);if(pg)b.t(cm+' '+(ar?'ص ':'pp. ')+pg);b.t('.')}
   else if(T=='web'){b.i(trimDot(r.title));b.t('. ');if(r.container)b.t(endDot(r.container)+' ');if(link)b.t((ar?'متاح على: ':'Available at: ')+link);if(r.accessed)b.t(' ('+(ar?'تاريخ الاطلاع: ':'Accessed: ')+r.accessed+')');b.t('.')}
   else if(T=='thesis'){b.i(trimDot(r.title));b.t('. '+(r.thesisType||(ar?'رسالة ماجستير':"Master's thesis"))+'. ');if(r.university)b.t(endDot(r.university));if(link)b.t(' '+(ar?'متاح على: ':'Available at: ')+link)}
   else{b.i(trimDot(r.title));b.t('. ');if(r.edition)b.t(endDot(r.edition)+' ');if(r.place)b.t(r.place+': ');if(r.publisher)b.t(endDot(r.publisher));if(link)b.t(' '+(ar?'متاح على: ':'Available at: ')+link+'.')}
  }else{/* footnotes: bibliography entry */
   var ab=authBib(r);if(ab)b.t(endDot(ab)+' ');
   var q1=ar?'«':'“',q2=ar?'»':'”';
   if(T=='article'){b.t(q1+trimDot(r.title)+'.'+q2+' ');if(r.container)b.i(r.container);if(r.volume)b.t(' '+r.volume);if(r.issue)b.t(cm+' '+(ar?'ع ':'no. ')+r.issue);b.t(' ('+yr(r,ar)+')');if(pg)b.t(': '+pg);b.t('.');if(link)b.t(' '+link+'.')}
   else if(T=='chapter'){b.t(q1+trimDot(r.title)+'.'+q2+' '+(ar?'في ':'In '));b.i(r.container||'');if(r.editors)b.t(cm+' '+(ar?'تحرير ':'edited by ')+r.editors);if(pg)b.t(cm+' '+pg);b.t('. ');if(r.place)b.t(r.place+': ');if(r.publisher)b.t(r.publisher+cm+' ');b.t(yr(r,ar)+'.')}
   else if(T=='web'){b.t(q1+trimDot(r.title)+'.'+q2+' ');if(r.container)b.t(endDot(r.container)+' ');b.t(yr(r,ar)+'.');if(link)b.t(' '+link+'.')}
   else if(T=='thesis'){b.t(q1+trimDot(r.title)+'.'+q2+' '+(r.thesisType||(ar?'رسالة ماجستير':"Master's thesis"))+cm+' '+(r.university||'')+cm+' '+yr(r,ar)+'.');if(link)b.t(' '+link+'.')}
   else{b.i(trimDot(r.title));b.t('. ');if(r.place)b.t(r.place+': ');if(r.publisher)b.t(r.publisher+cm+' ');b.t(yr(r,ar)+'.')}
  }
  return b.out()}
 /* ---------- in-text ---------- */
 function famNames(r,style){var A=r.authors||[],ar=lang(r)=='ar';
  if(!A.length)return (ar?'«':'‘')+(r.title||'').split(/\s+/).slice(0,3).join(' ')+(ar?'»':'’');
  if(A.length==1)return A[0].f;
  if(A.length==2)return A[0].f+(ar?' و':(style=='apa'?' & ':' and '))+A[1].f;
  return A[0].f+(ar?' وآخرون':' et al.')}
 function cite(refs,style,pages){
  /* refs: array; pages: array of page strings (or undefined) */
  var parts=refs.map(function(r,k){var ar=lang(r)=='ar',pg=pages&&pages[k]?dash(pages[k]):'';var n=famNames(r,style),y=yr(r,ar);
   if(style=='harvard')return n+' '+y+(pg?(ar?'، ص ':', p. ')+pg:'');
   return n+(ar?'، ':', ')+y+(pg?(ar?'، ص ':', p. ')+pg:'')});
  return '('+parts.join(isAr(parts.join(''))?'؛ ':'; ')+')'}
 function shortTitle(r){var w=(r.title||'').replace(/[:؟?].*$/,'').split(/\s+/).slice(0,4).join(' ');return w}
 function noteFull(r,page){
  var ar=lang(r)=='ar',cm=ar?'،':',',b=B(),au=authNote(r),T=r.type||'article',pg=page?dash(page):'',pr=dash(r.pages),q1=ar?'«':'“',q2=ar?'»':'”',link=r.doi?(/^http/.test(r.doi)?r.doi:'https://doi.org/'+r.doi):r.url||'';
  var pp=pg?cm+' '+(ar?'ص ':'')+pg:'';
  if(au)b.t(au+cm+' ');
  if(T=='article'){b.t(q1+trimDot(r.title)+cm+q2+' ');if(r.container)b.i(r.container);if(r.volume)b.t(' '+r.volume);if(r.issue)b.t(cm+' '+(ar?'ع ':'no. ')+r.issue);b.t(' ('+yr(r,ar)+')');var x=pg||pr;if(x)b.t(': '+x);b.t('.')}
  else if(T=='chapter'){b.t(q1+trimDot(r.title)+cm+q2+' '+(ar?'في ':'in '));b.i(r.container||'');if(r.editors)b.t(cm+' '+(ar?'تحرير ':'ed. ')+r.editors);b.t(' (');if(r.place)b.t(r.place+': ');if(r.publisher)b.t(r.publisher+cm+' ');b.t(yr(r,ar)+')'+pp+'.')}
  else if(T=='web'){b.t(q1+trimDot(r.title)+cm+q2+' ');if(r.container)b.t(r.container+cm+' ');b.t(yr(r,ar));if(link)b.t(cm+' '+link);b.t('.')}
  else if(T=='thesis'){b.t(q1+trimDot(r.title)+q2+' ('+(r.thesisType||(ar?'رسالة ماجستير':"master's thesis"))+cm+' '+(r.university||'')+cm+' '+yr(r,ar)+')'+pp+'.')}
  else{b.i(trimDot(r.title));b.t(' (');if(r.place)b.t(r.place+': ');if(r.publisher)b.t(r.publisher+cm+' ');b.t(yr(r,ar)+')'+pp+'.')}
  return b.out()}
 function noteShort(r,page){
  var ar=lang(r)=='ar',cm=ar?'،':',',b=B(),n=famNames(r,'apa').replace(/ & /,' and '),pg=page?dash(page):'';
  b.t(n+cm+' ');
  if(r.type=='book'||r.type=='report'||!r.type)b.i(shortTitle(r));else b.t((ar?'«':'“')+shortTitle(r)+(ar?'»':'”'));
  if(pg)b.t(cm+' '+(ar?'ص ':'')+pg);b.t('.');return b.out()}
 /* ---------- author parsing ---------- */
 function parseAuthors(t){
  var stripEnd=function(x){x=x.replace(/[،,]+$/,'');return x.replace(/(?<![A-ZÀ-ŽĐ])\.+$/,'')};
  t=stripEnd(String(t||'').replace(/\s+/g,' ').trim());
  var alias=[];t=stripEnd(t.replace(/\[([^\]]+)\]/g,function(_,a){alias.push(a.trim());return ''}).trim());
  if(!t)return {authors:[],alias:alias};
  var A=[];
  if(isAr(t)){
   var tk=t.replace(/\s+و\s+/g,'،').replace(/\s*&\s*/g,'،').split(/\s*،\s*/).map(function(x){return x.trim()}).filter(Boolean);
   if(tk.length>=2&&tk.length%2==0){for(var i=0;i<tk.length;i+=2){var f=tk[i];if(i>0)f=f.replace(/^و(?=[\u0621-\u064A]{3,})/,'');A.push({f:f,g:tk[i+1]})}}
   else A=[{f:t,g:''}];
  }else{
   var tk2=t.replace(/,?\s*(&|and)\s+/g,', ').split(/\s*,\s*/).map(function(x){return x.trim()}).filter(Boolean);
   var ini=/^([A-ZÀ-ŽĐ][A-Za-zÀ-ž'’\-]{0,2}\.\s?)+$/;
   for(var k=0;k<tk2.length;){if(k+1<tk2.length&&(ini.test(tk2[k+1])||/^[A-ZÀ-Ž]{1,3}$/.test(tk2[k+1]))){A.push({f:tk2[k],g:tk2[k+1]});k+=2}else{A.push({f:tk2[k],g:''});k++}}
   if(A.length>1&&A.every(function(a){return !a.g}))A=[{f:t,g:''}];
  }
  return {authors:A,alias:alias}}
 /* ---------- parse one APA reference paragraph ---------- */
 var YR=/\(\s*((?:19|20)\d{2}|n\.d\.|د\.ت\.?)([a-z\u0621-\u064A])?\s*(?:[,،][^)]*)?\)/;
 function parseRef(p){
  var raw=p.text.replace(/[\u2066-\u2069]/g,'').replace(/\s+/g,' ').trim(),t=d2a(raw),m=YR.exec(t);
  if(!m||m.index<1)return null;
  var r={raw:raw,type:'book',year:/\d/.test(m[1])?m[1]:'',ysuf:/[a-z]/.test(m[2]||'')?m[2]:''};
  var pa=parseAuthors(t.slice(0,m.index));r.authors=pa.authors;r.alias=pa.alias;
  var rest=t.slice(m.index+m[0].length).replace(/^[.\s]+/,''),restRaw=raw.slice(m.index+m[0].length).replace(/^[.\s]+/,'');
  var um=/(https?:\/\/\S+)/.exec(rest);
  if(um){var u=um[1].replace(/[.,،]+$/,'');if(/doi\.org\//.test(u))r.doi=u.replace(/^https?:\/\/(dx\.)?doi\.org\//,'');else r.url=u;rest=rest.replace(um[1],'').trim()}
  rest=rest.replace(/\s+/g,' ').trim();
  var th=/\[((?:Master|Doctor|PhD|Ph\.D|M\.A|رسالة|أطروحة)[^\]]*)\]/i.exec(rest);
  var ch=/^(.*?)\s*(?:\.\s*)?(?:In|في)\s+(.+?)\s*\((?:Eds?\.|eds?\.|محرر[^)]*|تحرير)\)[,،]?\s*(.*)$/.exec(rest);
  var vi=/^(.*?)[,،]\s*(\d+)\s*(?:\(([^)]+)\))?\s*[,،]\s*((?:e?\d+)(?:\s*[–-]\s*\d+)?)\s*\.?\s*$/.exec(rest);
  if(th){r.type='thesis';r.title=trimDot(rest.slice(0,th.index));var tp=th[1].split(/[,،]\s*/);r.thesisType=tp[0];r.university=tp.slice(1).join(', ')}
  else if(ch){r.type='chapter';r.title=trimDot(ch[1]);r.editors=ch[2];var rr=ch[3],pm=/\((?:pp?\.|ص ص|ص)\s*([\d\s–-]+)\)/.exec(rr);if(pm)r.pages=pm[1];var bk=rr.replace(/\(.*?\)\.?/,'').split(/\.\s+/);r.container=trimDot(bk[0]);r.publisher=trimDot(bk.slice(1).join('. '))}
  else if(vi){
   /* split "Title. Journal" at the last sentence break before the journal */
   var head=vi[1],cut=-1,k,re=/[.?!؟:]\s+/g,mm;while((mm=re.exec(head)))cut=mm.index+mm[0].length;
   /* prefer italic start as journal boundary when available */
   var it=DOCX.italicRanges(p),ci=-1;if(it.length){var firstIt=it[it.length-1][0];var off=raw.indexOf(restRaw.slice(0,12));if(off>=0){var rel=firstIt-off;if(rel>0&&rel<head.length+3)ci=rel}}
   var jt;
   if(ci>0){r.title=trimDot(head.slice(0,ci));jt=head.slice(ci)}
   else if(cut>0){r.title=trimDot(head.slice(0,cut));jt=head.slice(cut)}
   else{r.title=trimDot(head);jt=''}
   r.type='article';r.container=trimDot(jt);r.volume=vi[2];r.issue=vi[3]||'';r.pages=vi[4]}
  else{
   var sents=rest.split(/(?<=[.?!؟])\s+/).filter(Boolean);
   if(r.url&&!r.doi&&sents.length<=2){r.type='web';r.title=trimDot(sents[0]||'');r.container=trimDot(sents[1]||'')}
   else if(r.doi&&!/\bpress\b|دار|منشورات|publisher|books|university/i.test(rest)&&sents.length<=2){r.type='article';var ts=/^(.*?)[.?!؟]\s+(.*)$/.exec(rest);if(ts){r.title=trimDot(ts[1]);var cv=/^(.*?)[,،]\s*(\d+)(?:\(([^)]+)\))?[,،]?\s*([\w–-]*)$/.exec(trimDot(ts[2]));if(cv){r.container=cv[1];r.volume=cv[2];r.issue=cv[3]||'';r.pages=cv[4]||''}else r.container=trimDot(ts[2])}else r.title=trimDot(rest)}
   else{r.type='book';r.title=trimDot(sents[0]||rest);var ed=/\(([^)]*(?:ed\.|edition|الطبعة|ط\.)[^)]*)\)/i.exec(r.title);if(ed){r.edition=ed[1];r.title=r.title.replace(ed[0],'').trim()}var ed2=/\(([^)]*(?:ed\.|edition|الطبعة)[^)]*)\)/i.exec(sents[0]||'');if(ed2){r.edition=ed2[1];r.title=trimDot(sents[0].replace(ed2[0],''))}
    var pub=sents.slice(1).join(' ');var pl=/^(.*?):\s*(.+)$/.exec(trimDot(pub));if(pl){r.place=pl[1];r.publisher=pl[2]}else r.publisher=trimDot(pub)}}
  if(!r.title)return null;
  if(r.type=='article'&&!r.container)r.type='report';
  return r}
 /* ---------- matching in-text citations to refs ---------- */
 function normAuth(s){s=norm(s).replace(/\s+(?:and|&)\s+/g,' AND ').replace(/\s+و\s*(?=[\u0621-\u064A]{3,})/g,' AND ').replace(/\s+(?:et al|وآخرون|واخرون|وزملاؤه|وزملائه)\s*$/g,' ETAL');return s.replace(/\s+/g,' ').trim()}
 function candidates(r){var A=r.authors||[],c=[];
  if(A.length==1){c.push(norm(A[0].f));(r.alias||[]).forEach(function(a){c.push(norm(a))})}
  else if(A.length==2){c.push(norm(A[0].f)+' AND '+norm(A[1].f))}
  else if(A.length>2){c.push(norm(A[0].f)+' ETAL');c.push(A.map(function(a){return norm(a.f)}).join(' AND '))}
  if(A.length>=1)c.push(norm(A[0].f)+' ETAL');
  return c}
 function matchRef(refs,authText,yearStr,end){
  var y=d2a(yearStr||''),ys=/[a-z]$/.test(y)?y.slice(-1):'',yn=y.replace(/[a-z]$/,''),T=normAuth(authText),best=null,bl=0;
  if(!T)return null;
  refs.forEach(function(r){if((r.year||'')!=yn||(ys&&(r.ysuf||'')!=ys))return;
   candidates(r).forEach(function(c){c=c.replace(/\s+/g,' ');var ok=end?(T==c||T.slice(-c.length-1)==' '+c):T==c;if(ok&&c.length>bl){best=r;bl=c.length}})});
  if(best)return {ref:best,guess:false};
  return null}
 /* ---------- conversion of a whole document ---------- */
 var HEAD=/^(references?|reference list|bibliography|works cited|المراجع|قائمة المراجع|المصادر|قائمة المصادر|المصادر والمراجع|المراجع والمصادر|قائمة المصادر والمراجع|قائمه المراجع|قائمه المصادر)\s*:?$/i;
 function findRefs(d){
  var P=d.paras,hi=-1;
  for(var i=P.length-1;i>=0;i--){var t=norm(P[i].text);if(t&&HEAD.test(P[i].text.trim().replace(/[:：]$/,''))||(t&&HEAD.test(t))){hi=i;break}}
  if(hi<0)return {head:-1,items:[],subs:[]};
  var items=[],subs=[];
  for(var j=hi+1;j<P.length;j++){var tx=P[j].text.trim();if(!tx)continue;
   if(YR.test(d2a(tx))&&tx.length>25)items.push(j);else if(tx.length<60)subs.push(j);else items.push(j)}
  return {head:hi,items:items,subs:subs}}
 var PUNC=/[.،,;:؛]/;
 async function convert(buf,target){
  var d=await DOCX.open(buf instanceof Uint8Array?buf:new Uint8Array(buf)),rep={target:target,refsTotal:0,refsParsed:0,unparsedRefs:[],converted:0,guessed:[],unmatched:[],notes:0,sample:[]};
  var fr=findRefs(d);if(fr.head<0)throw new Error('NOREFS');
  var refs=[],byPara={};
  fr.items.forEach(function(j){rep.refsTotal++;var r=parseRef(d.paras[j]);if(r){r.para=j;refs.push(r);byPara[j]=r;rep.refsParsed++}else rep.unparsedRefs.push(d.paras[j].text.slice(0,80))});
  if(!refs.length)throw new Error('NOPARSE');
  var style=target,fnId=DOCX.nextFootId(d),notes=[],seen={};
  function noteFor(r,pg){var first=!seen[refs.indexOf(r)];seen[refs.indexOf(r)]=1;return first?noteFull(r,pg):noteShort(r,pg)}
  /* body paragraphs */
  for(var pi=0;pi<fr.head;pi++){
   var p=d.paras[pi],tx=p.text;if(!tx||tx.length<8)continue;
   var edits=[],used=[];
   function free(s,e){return !used.some(function(u){return s<u[1]&&e>u[0]})}
   /* parenthetical */
   var re=/\u2066?\(([^()]{3,260}?)\)\u2069?/g,m;
   while((m=re.exec(tx))){
    var inner=d2a(m[1]);if(!/(?:19|20)\d{2}|n\.d\.|د\.ت/.test(inner)||!/[A-Za-z\u0621-\u064A]{2}/.test(inner))continue;
    var prefix='',body=inner;var pm0=/^(see also|see|cf\.|e\.g\.,?|انظر|ينظر|راجع)\s+/i.exec(body);if(pm0){prefix=pm0[0];body=body.slice(pm0[0].length)}
    var parts=body.split(/\s*[;؛]\s*/),okAll=true,items=[];
    parts.forEach(function(pt){var mm=/^(.*?)[,،]?\s*((?:19|20)\d{2}[a-z]?|n\.d\.|د\.ت\.?)(?:\s*[,،]?\s*(?:pp?\.|ص ص|ص)\s*([\d\s–,-]+))?\s*$/.exec(pt.trim());
     if(!mm){okAll=false;return}var mr=matchRef(refs,mm[1].trim(),/\d/.test(mm[2])?mm[2]:'',false);if(!mr){okAll=false;rep.unmatched.push(m[0].replace(/[\u2066\u2069]/g,''));return}
     if(mr.guess)rep.guessed.push(m[0].replace(/[\u2066\u2069]/g,'')+' -> '+mr.ref.authors[0].f);items.push({r:mr.ref,pg:mm[3]?mm[3].trim():''})});
    if(!okAll||!items.length||!free(m.index,m.index+m[0].length))continue;
    var s0=m.index,e0=m.index+m[0].length,hasIso=m[0].charAt(0)=='\u2066';
    edits.push({s:s0,e:e0,kind:'par',items:items,prefix:prefix,iso:hasIso});used.push([s0,e0])}
   /* narrative: Name (2020) */
   var re2=/\((\d{4}[a-z]?)(?:\s*[,،]\s*(?:pp?\.|ص ص|ص)\s*([\d\s–-]+))?\)/g;
   while((m=re2.exec(d2a(tx)))){
    var s1=m.index,e1=s1+m[0].length;if(!free(s1,e1))continue;
    var before=tx.slice(Math.max(0,s1-60),s1).replace(/[\u2066-\u2069]/g,'');
    var mr=matchRef(refs,before.trim(),m[1],true);if(!mr)continue;
    edits.push({s:s1,e:e1,kind:'nar',items:[{r:mr.ref,pg:m[2]?m[2].trim():''}],orig:m[0]});used.push([s1,e1])}
   if(!edits.length)continue;
   edits.sort(function(a,b){return a.s-b.s});
   var ch=DOCX.chars(p);
   /* apply from the end so offsets hold; but numbering needs order -> pre-assign */
   if(style=='footnotes')edits.forEach(function(ed){var segs=[];ed.items.forEach(function(it,k){if(k)segs.push({t:isAr(it.r.title)?'؛ ':'; ',i:false});segs=segs.concat(noteFor(it.r,it.pg))});ed.fn=fnId++;notes.push({id:ed.fn,segs:segs})});
   for(var ei=edits.length-1;ei>=0;ei--){
    var ed=edits[ei],ri=ch[ed.s]?ch[ed.s].ri:0,ins;
    if(style=='footnotes'){
     var s=ed.s,e=ed.e;
     if(ed.kind=='par'){if(s>0&&ch[s-1].c==' ')s--;var nx=ch[e];ins=[];if(nx&&PUNC.test(nx.c)){ins.push({c:nx.c,ri:nx.ri});e++}ins.push({fn:ed.fn,ri:ri})}
     else{if(s>0&&ch[s-1].c==' ')s--;ins=[{fn:ed.fn,ri:ch[Math.max(0,s-1)].ri}]}
     ch.splice.apply(ch,[s,e-s].concat(ins));
    }else{
     if(ed.kind=='par'){var txt=cite(ed.items.map(function(x){return x.r}),'harvard',ed.items.map(function(x){return x.pg}));if(ed.prefix)txt='('+ed.prefix+txt.slice(1);
       if(ed.iso)txt='\u2066'+txt+'\u2069';ins=DOCX.toChars(txt,ri,undefined)}
     else{var it=ed.items[0],ar=lang(it.r)=='ar';var pgs=it.pg?(ar?'، ص ':', p. ')+dash(it.pg):'';ins=DOCX.toChars('('+yr(it.r,ar)+pgs+')',ri,undefined);
       /* Harvard narrative: "&" -> "and" in the author text */
       var k0=ed.s-1;while(k0>=Math.max(0,ed.s-60)&&ch[k0]){if(ch[k0].c=='&'&&!ar){ch[k0].c='and'}k0--;if(ed.s-k0>60)break}}
     ch.splice.apply(ch,[ed.s,ed.e-ed.s].concat(ins))}
    rep.converted++;
   }
   if(style=='footnotes')rep.notes+=edits.length;
   DOCX.emit(d,p,ch)}
  /* reference list */
  refs.forEach(function(r){var p=d.paras[r.para],segs=fmt(r,style),ar=lang(r)=='ar';
   var ch=DOCX.segChars(segs,0);if(!p.runs.length){}
   /* keep first run formatting: emit() reads p.runs for rPr; they were cleared only after emit, so refresh now */
   DOCX.emit(d,p,ch);if(rep.sample.length<4)rep.sample.push(segs.map(function(s){return s.t}).join(''))});
  /* reorder the reference list: Arabic first, then English, each alphabetical (groups split by sub-headings / unparsed lines stay in place) */
  (function(){var sep={};fr.subs.forEach(function(j){sep[j]=1});fr.items.forEach(function(j){if(!byPara[j])sep[j]=1});
   var gs=[],g=[];for(var j=fr.head+1;j<d.paras.length;j++){if(sep[j]){if(g.length)gs.push(g);g=[]}else if(byPara[j])g.push(byPara[j])}if(g.length)gs.push(g);
   gs.forEach(function(g){if(g.length<2)return;var els=g.map(function(r){return d.paras[r.para].el}),ph=els.map(function(el){var c=el.ownerDocument.createComment('x');el.parentNode.insertBefore(c,el);return c});
    els.forEach(function(el){el.parentNode.removeChild(el)});
    var so=sortRefs(g);so.forEach(function(r,k){ph[k].parentNode.insertBefore(d.paras[r.para].el,ph[k])});ph.forEach(function(c){c.parentNode.removeChild(c)})})})();
  if(style=='footnotes'&&notes.length)DOCX.addFootnotes(d,notes);
  rep.footnotes=notes.length;rep.notesList=notes;rep.refs=refs;
  var out=DOCX.save(d);return {bytes:out,report:rep,doc:d}}
 /* ---------- reference checks ---------- */
 var NEED={article:['container','volume','pages'],book:['publisher'],chapter:['container','editors','pages','publisher'],web:['url'],thesis:['university'],report:['publisher']};
 var LBL={authors:'المؤلف',year:'سنة النشر',title:'العنوان',container:'اسم المجلة/الكتاب/الموقع',volume:'المجلد',issue:'العدد',pages:'الصفحات',publisher:'الناشر',place:'مكان النشر',editors:'المحرر',url:'الرابط',university:'الجامعة',accessed:'تاريخ الاطلاع',doi:'DOI'};
 function skey(r){var a=(r.authors&&r.authors[0]&&r.authors[0].f)||r.title||'';a=norm(a).replace(/^ال(?=[\u0621-\u064A]{2})/,'');return a+'|'+norm((r.authors||[]).map(function(x){return x.f+' '+(x.g||'')}).join(' '))+'|'+(r.year||'')+'|'+norm(r.title)}
 function cmp(a,b){var x=skey(a),y=skey(b);return x<y?-1:x>y?1:0}
 function sortRefs(list){var ar=[],en=[];list.slice().sort(cmp).forEach(function(r){(lang(r)=='ar'?ar:en).push(r)});return ar.concat(en)}
 function check(r,style){var miss=[],T=r.type||'book';
  if(!r.authors||!r.authors.length||!(r.authors[0].f||'').trim())miss.push('authors');
  if(!r.year)miss.push('year');if(!(r.title||'').trim())miss.push('title');
  (NEED[T]||[]).forEach(function(k){if(!(r[k]||'').toString().trim()){if(k=='url'&&r.doi)return;miss.push(k)}});
  if(T=='article'&&!r.issue)miss.push('issue');
  if(style!='apa'&&(T=='book'||T=='chapter'||T=='report')&&!r.place)miss.push('place');
  if(style=='harvard'&&T=='web'&&!r.accessed)miss.push('accessed');
  return miss.map(function(k){return LBL[k]||k})}
 return {sortRefs:sortRefs,skey:skey,isAr:isAr,norm:norm,lang:lang,fmt:fmt,cite:cite,noteFull:noteFull,noteShort:noteShort,parseRef:parseRef,parseAuthors:parseAuthors,convert:convert,check:check,findRefs:findRefs,yr:yr,LBL:LBL}
})();
