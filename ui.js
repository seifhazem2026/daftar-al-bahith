/* v0.6 ui: icons, theme, navigation, home */
var IC6={task:'<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/>',bell:'<path d="M6 16V11a6 6 0 0112 0v5l1.5 2h-15z"/><path d="M10 21h4"/>',
home:'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
lib:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>',
refs:'<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z"/><path d="M9 8h6M9 12h4"/>',
write:'<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
lec:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8.5 21h7"/>',
slides:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
prm:'<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.4.4.6.8.6 1.2h6c0-.4.2-.8.6-1.2A6 6 0 0 0 12 3z"/>',
folder:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
note:'<path d="M5 3h10l4 4v14H5z"/><path d="M14 3v5h5M8 13h8M8 17h5"/>',
q:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01"/>',
cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
more:'<circle cx="12" cy="5" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="12" cy="19" r="1.2"/>',
plus:'<path d="M12 5v14M5 12h14"/>',
mx:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
ti:'<path d="M4 6h16M4 12h10M4 18h6"/><path d="M17 15l2 2 3-4"/>',
sn:'<path d="M21 12a8 8 0 0 1-11.5 7.2L4 20l1-4.5A8 8 0 1 1 21 12z"/><path d="M8.5 12h7"/>',
backup:'<path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 17v3h16v-3"/>',
moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>',
mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
stop:'<rect x="6" y="6" width="12" height="12" rx="2"/>',
spark:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
check:'<path d="M5 12.5l4.5 4.5L19 7"/>',
copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>',
file:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
chev:'<path d="M15 5l-7 7 7 7"/>'};
function ico(k,sz){return '<svg viewBox="0 0 24 24" width="'+(sz||22)+'" height="'+(sz||22)+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle;flex:none">'+(IC6[k]||IC6.lib)+'</svg>'}
function applyTheme(){document.documentElement.setAttribute('data-theme',S.set.dark?'dark':'light')}
TABS=[['home','home',X('الرئيسية')],['lib','lib',X('مكتبتي')],['refs','refs',X('المراجع')],['write','write',X('الكتابة')],['tasks','task',X('المهام')]];
var SUBT={slides:1,prm:1,lec:1};
nav=function(){var cur=SUBT[V.tab]?'home':V.tab;$('#nav').innerHTML=TABS.map(function(t){return '<button data-a="tab" data-v="'+t[0]+'" class="'+(cur==t[0]?'on':'')+'"><i>'+ico(t[1],22)+(t[0]=='tasks'&&typeof tkBadge=='function'&&tkBadge()?'<u class="bdg">'+tkBadge()+'</u>':'')+'</i>'+t[2]+'</button>'}).join('')};
function rHome(){
 var pid=ensureProject(),p=S.projects.filter(function(x){return x.id==pid})[0]||{name:''};
 var c=function(k){return (S[k]||[]).filter(function(x){return x.pid==pid}).length};
 var tl=S.tl.filter(function(x){return x.pid==pid});var done=tl.filter(function(x){return x.done}).length;
 var nxt=tl.filter(function(x){return !x.done&&x.date}).sort(function(a,b){return a.date<b.date?-1:1})[0];
 var hr=new Date().getHours(),g=hr<5?X('سهر الليل بيفيد'):hr<12?X('صباح الخير'):hr<18?X('مساء الخير'):X('مساء النور');
 var h='<div class="hero"><div class="hi">'+g+'</div><h2>'+esc(p.name)+'</h2><div class="st"><span>'+ico('refs',15)+c('refs')+' '+X('مرجع')+'</span><span>'+ico('note',15)+c('notes')+' '+X('ملاحظة')+'</span><span>'+ico('lec',15)+c('lec')+' '+X('محاضرة')+'</span><span>'+ico('q',15)+c('qa')+' '+X('سؤال محفوظ')+'</span></div>'+
  (tl.length?'<div class="pbar"><i style="width:'+Math.round(done*100/tl.length)+'%"></i></div><div class="hi">'+done+' / '+tl.length+' '+X('من خطتك الزمنية')+'</div>':'')+'</div>';
 if(S.projects.length>1)h+='<div class="seg sc">'+S.projects.map(function(x){return '<button data-a="hproj" data-v="'+x.id+'" class="'+(x.id==pid?'on':'')+'">'+esc(x.name)+'</button>'}).join('')+'</div>';
 if(nxt)h+='<div class="card row" data-a="gtl" data-id="'+nxt.id+'"><div class="ti c3" style="width:42px;height:42px;border-radius:14px;color:#fff;display:flex;align-items:center;justify-content:center">'+ico('cal',20)+'</div><div class="grow"><div class="mut">'+X('الموعد القادم')+'</div><b>'+esc(nxt.title)+'</b></div><span class="chip">'+esc(nxt.date)+'</span></div>';
 h+=typeof tkHome=='function'?tkHome():'';
 var T=function(a,v,cl,ic,t,s){return '<button class="tile" data-a="'+a+'"'+(v?' data-v="'+v+'"':'')+'><div class="ti '+cl+'">'+ico(ic,22)+'</div><b>'+t+'</b><small>'+s+'</small></button>'};
 h+='<div class="sec-t">'+X('أدواتك')+'</div><div class="tiles">'+
  T('tab','lec','c4','lec',X('المحاضرات'),X('سجّل أو الصق واستخرج أسئلة'))+
  T('tab','slides','c3','slides',X('العروض التقديمية'),X('٢٠ قالب مع حركة'))+
  T('tab','prm','c6','prm',X('برومبت'),X('أوامر الذكاء الاصطناعي'))+
  T('gsn','','c5','sn',X('ملاحظات المشرف'),X('تابع التعديلات المطلوبة'))+
  T('gti','','c2','ti',X('اتساق العنوان'),X('راجع عنوان البحث'))+
  T('gmx','','c1','mx',X('مصفوفة الدراسات'),X('قارن المراجع'))+'</div>'+
 '<div class="sec-t">'+X('أمان بياناتك')+'</div><div class="card row" data-a="backup"><div class="ti c2" style="width:42px;height:42px;border-radius:14px;color:#fff;display:flex;align-items:center;justify-content:center">'+ico('backup',20)+'</div><div class="grow"><b>'+X('نسخة احتياطية')+'</b><div class="mut">'+X('آخر نسخة: ')+(S.set.lastBackup?dts(S.set.lastBackup):X('لم تُحفظ بعد'))+'</div></div></div>';
 return h}
function pageHd(ic,t,sub){return '<div class="ph"><div class="pi">'+ico(ic,24)+'</div><div><h2>'+t+'</h2>'+(sub?'<div class="mut">'+sub+'</div>':'')+'</div></div>'}
render=function(){nav();var m=$('#main'),y=m.scrollTop;var f={home:rHome,lib:rLib,refs:rRefs,write:rWrite,slides:rSlides,prm:rPrm,lec:rLec,tasks:rTasks}[V.tab]||rHome;$('#ttl').innerHTML=X('دفتر الباحث');m.innerHTML=f();if(!render.keep)m.scrollTop=0;else m.scrollTop=y;render.keep=false;applyTheme();if(V.tab=='slides'&&typeof pxStart=='function')pxStart()};
V.tab='home';
A.hproj=function(e){S.set.cur=e.dataset.v;save();render()};
A.gti=function(){closeSheet();V.tab='write';V.sub.write='ti';render()};
A.dark=function(){S.set.dark=!S.set.dark;save();applyTheme();openMenu()};
window.onBackBtn=function(){if($('#sv')){closeSlides();return true}if($('#ov')){closeSheet();return true}if(V.proj){V.proj=null;render();return true}if(V.tab=='lec'&&V.lv){V.lv=null;render();return true}if(V.tab=='lec'||V.tab=='slides'||V.tab=='prm'){V.tab='home';render();return true}if(V.tab!='home'){V.tab='home';render();return true}return false};
var openMenu0=openMenu;
openMenu=function(){openMenu0();var sh=$('.sheet');if(!sh)return;var d=document.createElement('div');d.className='card';d.innerHTML='<div class="sw"><span class="row">'+ico(S.set.dark?'moon':'sun',20)+' <b>'+X('الوضع الليلي')+'</b></span><button class="btn sm '+(S.set.dark?'':'sec')+'" data-a="dark">'+(S.set.dark?X('مفعّل'):X('إيقاف'))+'</button></div>';var h2=sh.querySelector('h2');h2.parentNode.insertBefore(d,h2.nextSibling)};
A.menu=function(){openMenu()};
(function(){var b=document.querySelector('[data-a=menu]');if(b)b.innerHTML=ico('more',20);var s=document.querySelector('[data-a=search]');if(s)s.innerHTML=ico('search',20)})();
