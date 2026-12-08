/* v0.8 tasks tracker: own tab, statuses, repeating reminders (native alarms), notification actions */
var TKS=[['todo','لسه ما بدأتش','c5'],['doing','شغال عليها','c3'],['done','خلصت','c2']];
function tkSt(k){return TKS.filter(function(x){return x[0]==k})[0]||TKS[0]}
function p2(n){return ('0'+n).slice(-2)}
function dstr(d){return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())}
function tkDue(t){if(!t.due)return 0;var m=String(t.due).match(/^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)/);return m?new Date(+m[1],+m[2]-1,+m[3],+m[4],+m[5]).getTime():0}
function tkKind(t){if(t.status=='done')return 'done';var d=tkDue(t),n=Date.now();if(d&&d<n)return 'late';var e=new Date();e.setHours(23,59,59,999);if(d&&d<=e.getTime())return 'today';return 'soon'}
function tkRel(t){var d=tkDue(t);if(!d)return '';var df=d-Date.now(),a=Math.abs(df),m=Math.round(a/60000),h=Math.round(a/3600000),dd=Math.round(a/86400000);
 var u=m<60?m+' '+X('دقيقة'):h<24?h+' '+X('ساعة'):dd+' '+X('يوم');return df<0?X('متأخرة بـ ')+u:X('باقي ')+u}
function tkWhen(t){var d=new Date(tkDue(t));return dstr(d)+' · '+p2(d.getHours())+':'+p2(d.getMinutes())}
function tkCounts(){var c={late:0,today:0,soon:0,done:0,todo:0,doing:0};(S.tasks||[]).forEach(function(t){var k=tkKind(t);if(k!='done')c[k]++;c[t.status||'todo']++});return c}
function tkBadge(){var c=tkCounts();return c.late+c.today}
function tkSort(a,b){var ka={late:0,today:1,soon:2,done:3},x=ka[tkKind(a)]-ka[tkKind(b)];if(x)return x;if(tkKind(a)=='done')return (b.doneTs||0)-(a.doneTs||0);return tkDue(a)-tkDue(b)}
function tkCard(t){var k=tkKind(t),st=tkSt(t.status),col=k=='late'?'var(--bad)':k=='today'?'#d28a00':'var(--mut)';
 var rp=t.repeat?'<span class="chip">'+({daily:X('يومية'),weekly:X('أسبوعية'),monthly:X('شهرية')}[t.repeat]||'')+'</span>':'';
 return '<div class="card tk '+k+'"><div class="row" style="align-items:flex-start"><div class="grow" data-a="tked" data-id="'+t.id+'"><b style="line-height:1.8;'+(k=='done'?'text-decoration:line-through;color:var(--mut)':'')+'">'+esc(t.title)+'</b>'+
  '<div style="margin-top:4px;color:'+col+';font-size:13px">'+ico('cal',14)+' '+tkWhen(t)+(k!='done'?' · <b>'+tkRel(t)+'</b>':(t.doneTs?' · '+X('أُنجزت ')+dts(t.doneTs):''))+'</div>'+
  '<div style="margin-top:6px">'+(t.pid?'<span class="chip">'+esc(pname(t.pid))+'</span>':'')+rp+'</div>'+(t.notes?'<div class="mut pp" style="margin-top:4px">'+esc(t.notes)+'</div>':'')+'</div>'+
  '<button class="st '+st[2]+'" data-a="tkcyc" data-id="'+t.id+'">'+(t.status=='done'?ico('check',16)+' ':'')+X(st[1])+'</button></div></div>'}
function rTasks(){S.tasks=S.tasks||[];var f=V.tkf||'open',c=tkCounts(),L=S.tasks.slice();
 var h=pageHd('task',X('المهام'),X('مهامك اليومية والأسبوعية والشهرية'));
 h+='<div class="tkstat">'+TKS.map(function(s){return '<div class="'+s[2]+'"><b>'+c[s[0]]+'</b><span>'+X(s[1])+'</span></div>'}).join('')+'</div>';
 h+=seg([['open',X('المفتوحة')],['late',X('متأخرة')+(c.late?' ('+c.late+')':'')],['today',X('اليوم')+(c.today?' ('+c.today+')':'')],['soon',X('القادمة')],['done',X('خلصت')]],f,'tkf');
 L=L.filter(function(t){var k=tkKind(t);return f=='open'?k!='done':k==f}).sort(tkSort);
 h+=L.length?L.map(tkCard).join(''):empty('📝',f=='late'?X('لا توجد مهام متأخرة. ممتاز!'):f=='done'?X('لم تُنجز مهام بعد.'):X('لا توجد مهام هنا. اضغط + لإضافة مهمة.'));
 h+=tkAlarmCard()+'<button class="fab" data-a="tkadd">'+ico('plus',26)+'</button>';return h}
var ALS=null;
function tkAlarmCard(){var s=ALS,h='<div class="card" style="margin-top:14px"><h3>'+ico('bell',18)+' '+X('حالة التنبيهات')+'</h3>';
 if(!N||!N.alarmState)return h+'<div class="mut">'+X('التنبيهات تعمل داخل التطبيق على الهاتف فقط.')+'</div></div>';
 if(!s){try{s=ALS=JSON.parse(N.alarmState())}catch(e){s={}}}
 var row=function(ok,t,a,l){return '<div class="sw"><span style="color:'+(ok?'var(--ok)':'var(--bad)')+'">'+(ok?'✓ ':'⚠ ')+t+'</span>'+(ok?'':'<button class="btn sm sec" data-a="tkset" data-v="'+a+'">'+l+'</button>')+'</div>'};
 h+=row(s.notif!==false,X('الإشعارات مسموحة'),'notif',X('فتح الإعدادات'))+row(s.exact!==false,X('التنبيه في الميعاد بالضبط'),'exact',X('السماح'))+row(s.battery!==false,X('لا قيود بطارية على التطبيق'),'battery',X('إلغاء التقييد'));
 h+='<div class="mut" style="margin:6px 0">'+X('بعض الهواتف (شاومي، أوبو، سامسونج، هواوي) توقف التنبيهات لتوفير البطارية. اختر للتطبيق «بدون قيود».')+(s.maker?' ('+esc(s.maker)+')':'')+'</div>';
 h+='<div class="sw"><span>'+X('تنبيه صباحي 9:00 يذكّرك بمهامك')+'</span><input type="checkbox" id="tk_dg" '+(S.set.digest?'checked':'')+'></div><button class="btn sec full" data-a="tktest">'+X('جرّب إشعاراً الآن')+'</button></div>';return h}
function tkEd(x){var isNew=!x.id,o=isNew?{title:'',pid:'',due:'',status:'todo',notes:'',rem:['1h','at'],repeat:''}:x;
 var d=tkDue(o)?new Date(tkDue(o)):null,dv=d?dstr(d):dstr(new Date()),tv=d?p2(d.getHours())+':'+p2(d.getMinutes()):'20:00';var rm=o.rem||[];
 sheet('<h2>'+(isNew?X('مهمة جديدة'):X('تعديل المهمة'))+'</h2><label>'+X('المهمة')+'</label><input id="k_t" value="'+esc(o.title)+'" placeholder="'+X('مثال: مراجعة الفصل الثاني')+'">'+
  '<div class="grid2"><div><label>'+X('تاريخ التسليم')+'</label><input id="k_d" type="date" value="'+dv+'"></div><div><label>'+X('الوقت')+'</label><input id="k_h" type="time" value="'+tv+'"></div></div>'+
  '<label>'+X('الحالة')+'</label><div class="seg" id="k_s">'+TKS.map(function(s){return '<button data-a="tkpick" data-v="'+s[0]+'" class="'+(o.status==s[0]?'on':'')+'">'+X(s[1])+'</button>'}).join('')+'</div>'+
  '<div class="grid2"><div><label>'+X('المادة / المشروع')+'</label><select id="k_p"><option value="">'+X('بدون')+'</option>'+S.projects.map(function(p){return '<option value="'+p.id+'"'+(o.pid==p.id?' selected':'')+'>'+esc(p.name)+'</option>'}).join('')+'</select></div><div><label>'+X('تكرار')+'</label><select id="k_r"><option value="">'+X('لا يتكرر')+'</option><option value="daily">'+X('يومياً')+'</option><option value="weekly">'+X('أسبوعياً')+'</option><option value="monthly">'+X('شهرياً')+'</option></select></div></div>'+
  '<label>'+X('ذكّرني')+'</label><div class="sw"><span>'+X('قبل الميعاد بيوم')+'</span><input type="checkbox" id="k_r1d" '+(rm.indexOf('1d')>=0?'checked':'')+'></div><div class="sw"><span>'+X('قبل الميعاد بساعة')+'</span><input type="checkbox" id="k_r1h" '+(rm.indexOf('1h')>=0?'checked':'')+'></div><div class="sw"><span>'+X('في الميعاد')+'</span><input type="checkbox" id="k_rat" '+(rm.indexOf('at')>=0?'checked':'')+'></div><div class="mut">'+X('لو عدّى الميعاد ولم تخلّصها يكرر التطبيق التذكير حتى تخلصها أو تؤجلها.')+'</div>'+
  '<label>'+X('ملاحظات')+'</label><textarea id="k_n" rows="3">'+esc(o.notes||'')+'</textarea><div class="row" style="margin-top:12px"><button class="btn grow" id="k_ok">'+X('حفظ')+'</button>'+(isNew?'':'<button class="btn bad" id="k_del">'+X('حذف')+'</button>')+'<button class="btn sec" data-a="close">'+X('إلغاء')+'</button></div>');
 $('#k_r').value=o.repeat||'';V.tkst=o.status||'todo';
 $('#k_ok').onclick=function(){var t=$('#k_t').value.trim(),dd=$('#k_d').value;if(!t||!dd){toast(X('اكتب المهمة وتاريخ التسليم'));return}
  var rem=[];if($('#k_r1d').checked)rem.push('1d');if($('#k_r1h').checked)rem.push('1h');if($('#k_rat').checked)rem.push('at');
  var u={title:t,due:dd+'T'+($('#k_h').value||'09:00'),pid:$('#k_p').value,notes:$('#k_n').value.trim(),rem:rem,repeat:$('#k_r').value};var ns=V.tkst;
  var tt=isNew?Object.assign({id:uid(),ts:Date.now(),status:'todo'},u):Object.assign(x,u);if(isNew)S.tasks.push(tt);
  if(ns!=tt.status){tt.status=ns;if(ns=='done')tkDone(tt,true);else{tt.doneTs=0}}
  if(tt.status!='done')tt.snz=0;save();syncRem();closeSheet();render()};
 if(!isNew)$('#k_del').onclick=function(){if(!confirm(X('حذف المهمة؟')))return;S.tasks=S.tasks.filter(function(q){return q!=x});save();syncRem();closeSheet();render()}}
function nextDue(t){var d=new Date(tkDue(t)),n=Date.now(),g=0;do{if(t.repeat=='daily')d.setDate(d.getDate()+1);else if(t.repeat=='weekly')d.setDate(d.getDate()+7);else d.setMonth(d.getMonth()+1)}while(d.getTime()<=n&&g++<800);return d}
function tkDone(t,quiet){t.status='done';t.doneTs=Date.now();t.snz=0;if(t.repeat){var d=nextDue(t);S.tasks.push({id:uid(),ts:Date.now(),title:t.title,pid:t.pid,notes:t.notes,rem:t.rem,repeat:t.repeat,status:'todo',due:dstr(d)+'T'+p2(d.getHours())+':'+p2(d.getMinutes())});t.repeat='';t.rolled=1;if(!quiet)toast(X('تم. أُنشئت المهمة التالية: ')+dstr(d))}else if(!quiet)toast(X('أحسنت، خلصت ✓'))}
/* reminders for everything (timeline + tasks) */
function syncRem(){if(!N||!N.setReminders)return;var now=Date.now(),L=[];
 S.tl.forEach(function(x){if(x.done||x.remind===''||x.remind==null)return;var t=new Date(x.date+'T'+(x.time||'09:00')+':00').getTime()-(+x.remind)*60000;if(t>now)L.push({id:hashId(x.id),t:t,title:X('دفتر الباحث'),body:x.title+(+x.remind?X(' (التنبيه قبل الموعد)'):'')})});
 (S.tasks||[]).forEach(function(x){if(x.status=='done')return;var d=tkDue(x);if(!d)return;var add=function(k,t,body){if(t>now)L.push({id:hashId(x.id+'|'+k),t:t,title:X('مهمة'),body:body,tid:x.id})};var rm=x.rem||[];
  if(rm.indexOf('1d')>=0)add('1d',d-86400000,x.title+' — '+X('بعد يوم'));if(rm.indexOf('1h')>=0)add('1h',d-3600000,x.title+' — '+X('بعد ساعة'));if(rm.indexOf('at')>=0)add('at',d,x.title+' — '+X('الآن'));
  if(rm.length){var lt=X('متأخرة: ')+x.title;add('n1',d+3600000,lt);add('n3',d+3*3600000,lt);for(var k=1;k<=7;k++){var e=new Date(d);e.setDate(e.getDate()+k);e.setHours(9,0,0,0);add('d'+k,e.getTime(),lt)}}
  if(x.snz)add('snz',x.snz,X('تذكير مؤجل: ')+x.title)});
 if(S.set.digest){for(var k=0;k<7;k++){var e=new Date();e.setDate(e.getDate()+k);e.setHours(9,0,0,0);if(e.getTime()>now)L.push({id:hashId('dg'+k+dstr(e)),t:e.getTime(),title:X('دفتر الباحث'),body:X('صباح الخير، راجع مهامك اليوم')})}}
 L.sort(function(a,b){return a.t-b.t});N.setReminders(JSON.stringify(L.slice(0,150)))}
function takeActs(){if(!N||!N.takeActs)return;var a=[];try{a=JSON.parse(N.takeActs())}catch(e){}if(!a.length)return false;a.forEach(function(r){var t=(S.tasks||[]).filter(function(x){return x.id==r.tid})[0];if(!t)return;if(r.act=='done'&&t.status!='done')tkDone(t,true);else if(r.act=='doing'&&t.status=='todo')t.status='doing';else if(r.act=='snooze')t.snz=r.until});save();syncRem();return true}
window.onResumeApp=function(){ALS=null;if(V.rec&&V.rec.on&&V.tab=='lec'&&!$('#ov')){keep();return}if(takeActs()&&!$('#ov'))keep();else if(!$('#ov')&&(V.tab=='tasks'||V.tab=='home'))keep()};
setInterval(function(){if($('#ov')||$('#sv')||document.activeElement&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))return;if(V.tab=='tasks'||V.tab=='home')keep()},60000);
Object.assign(A,{
 tkadd:function(){tkEd({})},tked:function(e){tkEd(S.tasks.filter(function(t){return t.id==e.dataset.id})[0])},
 tkf:function(e){V.tkf=e.dataset.v;render()},
 tkcyc:function(e){var t=S.tasks.filter(function(x){return x.id==e.dataset.id})[0],o={todo:'doing',doing:'done',done:'todo'};var n=o[t.status||'todo'];if(n=='done')tkDone(t);else{t.status=n;t.doneTs=0}save();syncRem();keep()},
 tkpick:function(e){V.tkst=e.dataset.v;document.querySelectorAll('#k_s button').forEach(function(b){b.classList.toggle('on',b.dataset.v==V.tkst)})},
 tkset:function(e){if(N&&N.openSettings)N.openSettings(e.dataset.v)},
 tktest:function(){if(N&&N.testNotif)N.testNotif()},
 gtask:function(e){closeSheet();V.tab='tasks';V.tkf='open';render();var t=S.tasks.filter(function(x){return x.id==e.dataset.id})[0];if(t)tkEd(t)},
 tkhome:function(){V.tab='tasks';V.tkf='open';render()}
});
document.addEventListener('change',function(e){if(e.target.id=='tk_dg'){S.set.digest=e.target.checked;save();syncRem()}});

function tkHome(){var L=(S.tasks||[]).filter(function(t){return t.status!='done'&&(tkKind(t)=='late'||tkKind(t)=='today')}).sort(tkSort),c=tkCounts();
 var h='<div class="sec-t">'+X('مهام اليوم')+'</div>';
 if(!L.length)return h+'<div class="card row" data-a="tkhome"><div class="ti c2" style="width:42px;height:42px;border-radius:14px;color:#fff;display:flex;align-items:center;justify-content:center">'+ico('task',20)+'</div><div class="grow"><b>'+((S.tasks||[]).length?X('لا مهام متأخرة أو مستحقة اليوم'):X('أضف مهامك اليومية والأسبوعية'))+'</b><div class="mut">'+c.soon+' '+X('قادمة')+'</div></div></div>';
 return h+'<div class="card" data-a="tkhome" style="padding:12px">'+'<div class="row" style="margin-bottom:6px"><b class="grow">'+ico('task',18)+' '+(c.late?'<span class="chip bad">'+c.late+' '+X('متأخرة')+'</span>':'')+'<span class="chip">'+c.today+' '+X('اليوم')+'</span></b></div>'+
  L.slice(0,3).map(function(t){var st=tkSt(t.status);return '<div class="row" style="padding:6px 0"><span class="grow">'+esc(t.title)+'<div class="mut" style="font-size:12px;color:'+(tkKind(t)=='late'?'var(--bad)':'var(--mut)')+'">'+tkRel(t)+'</div></span><span class="st '+st[2]+'">'+X(st[1])+'</span></div>'}).join('')+'</div>'}
setTimeout(function(){window.onResumeApp()},1500);
