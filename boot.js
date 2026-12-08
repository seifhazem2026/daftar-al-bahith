document.getElementById('sp1').textContent=X('دفتر الباحث');document.getElementById('sp2').textContent=X('من تطوير سيف حازم');document.querySelector('[data-a=togl]').textContent=LANG=='en'?'عربي':'EN';
document.querySelector('[data-a=search]').innerHTML=ico('search',20);
(async function(){await DB.open();var s=await DB.get('state');if(s){try{S=Object.assign(S,JSON.parse(s))}catch(e){}}if(S.projects.length==1&&/^(مشروعي الأول|My first project)$/.test(S.projects[0].name)&&!S.projects[0].ren){S.projects[0].name=X('رسالة الماجستير');S.projects[0].ren=1;save()}ensureProject();render();syncRem()})();

setTimeout(function(){var s=document.getElementById('splash');if(s){s.style.opacity=0;setTimeout(function(){s.remove()},650)}},1600);
