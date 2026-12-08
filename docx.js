/* docx read / paragraph-level edit / footnotes */
var WNS='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
var DOCX=(function(){
 function enc(s){return new TextEncoder().encode(s)}
 function dec(u){return new TextDecoder('utf-8').decode(u)}
 function W(el,n){return el.getElementsByTagNameNS(WNS,n)}
 function child(el,n){for(var c=el.firstChild;c;c=c.nextSibling)if(c.nodeType==1&&c.localName==n&&c.namespaceURI==WNS)return c;return null}
 function onoff(rpr,n){if(!rpr)return false;var e=child(rpr,n);if(!e)return false;var v=e.getAttributeNS(WNS,'val');return !(v=='0'||v=='false'||v=='off')}
 function getFile(files,n){for(var i=0;i<files.length;i++)if(files[i].name==n)return files[i];return null}
 function setFile(files,n,data){var f=getFile(files,n);if(f)f.data=data;else files.push({name:n,data:data})}
 async function open(u8){
  var files=await ZIP.read(u8),df=getFile(files,'word/document.xml');
  if(!df)throw new Error('no document.xml');
  var xml=new DOMParser().parseFromString(dec(df.data),'application/xml');
  if(xml.getElementsByTagName('parsererror').length)throw new Error('bad xml');
  var names={};var sf=getFile(files,'word/styles.xml');
  if(sf){var sx=new DOMParser().parseFromString(dec(sf.data),'application/xml');var ss=W(sx,'style');for(var i=0;i<ss.length;i++){var id=ss[i].getAttributeNS(WNS,'styleId'),nm=child(ss[i],'name');names[id]=nm?nm.getAttributeNS(WNS,'val'):''}}
  var d={files:files,xml:xml,styleNames:names};d.paras=paras(d);return d}
 function paras(d){
  var ps=W(d.xml,'p'),out=[];
  for(var i=0;i<ps.length;i++){
   var p=ps[i],ppr=child(p,'pPr'),st='',lvl=0;
   if(ppr){var ps_=child(ppr,'pStyle');if(ps_)st=ps_.getAttributeNS(WNS,'val');var ol=child(ppr,'outlineLvl');if(ol)lvl=(+ol.getAttributeNS(WNS,'val')||0)+1}
   var nm=(d.styleNames[st]||st||'');var hm=/^(heading|title|عنوان)\s*(\d)?/i.exec(nm);if(hm)lvl=hm[2]?+hm[2]:1;if(/^title$/i.test(nm))lvl=1;
   var runs=[],rs=W(p,'r'),text='';
   for(var j=0;j<rs.length;j++){
    var r=rs[j];if(r.parentNode&&r.parentNode.localName=='del')continue;
    var t='';for(var c=r.firstChild;c;c=c.nextSibling){if(c.nodeType!=1)continue;var ln=c.localName;if(ln=='t')t+=c.textContent;else if(ln=='tab')t+='\t';else if(ln=='br'||ln=='cr')t+='\n'}
    var rp=child(r,'rPr');runs.push({el:r,rpr:rp,text:t,i:onoff(rp,'i')||onoff(rp,'iCs'),b:onoff(rp,'b'),start:text.length});text+=t}
   out.push({el:p,style:st,styleName:nm,lvl:lvl,text:text,runs:runs,idx:i,rtl:!!(ppr&&child(ppr,'bidi'))})}
  return out}
 function italicRanges(p){var a=[];p.runs.forEach(function(r){if(r.i&&r.text.length)a.push([r.start,r.start+r.text.length])});return a}
 /* chars model */
 function chars(p){var a=[];p.runs.forEach(function(r,ri){for(var k=0;k<r.text.length;k++)a.push({c:r.text[k],ri:ri})});return a}
 function mkRun(doc,p,ch){
  var r=doc.createElementNS(WNS,'w:r'),base=p.runs.length?p.runs[Math.min(ch.ri,p.runs.length-1)].rpr:null,rp;
  if(ch.fn){rp=doc.createElementNS(WNS,'w:rPr');var va=doc.createElementNS(WNS,'w:vertAlign');va.setAttributeNS(WNS,'w:val','superscript');rp.appendChild(va);r.appendChild(rp);var fr=doc.createElementNS(WNS,'w:footnoteReference');fr.setAttributeNS(WNS,'w:id',String(ch.fn));r.appendChild(fr);return r}
  rp=base?base.cloneNode(true):doc.createElementNS(WNS,'w:rPr');
  if(ch.it!==undefined){['i','iCs'].forEach(function(n){var e=child(rp,n);if(e)rp.removeChild(e)});
   if(ch.it){var i1=doc.createElementNS(WNS,'w:i'),i2=doc.createElementNS(WNS,'w:iCs');/* schema order: after b/bCs */var ref=child(rp,'bCs')||child(rp,'b');var nx=ref?ref.nextSibling:rp.firstChild;rp.insertBefore(i1,nx);rp.insertBefore(i2,i1.nextSibling)}}
  if(rp.firstChild)r.appendChild(rp);
  var t=doc.createElementNS(WNS,'w:t');t.setAttributeNS('http://www.w3.org/XML/1998/namespace','xml:space','preserve');t.textContent=ch.c;r.appendChild(t);return r}
 function emit(d,p,a){
  var doc=d.xml;
  /* remove old runs and hyperlink wrappers */
  var kill=[];for(var c=p.el.firstChild;c;c=c.nextSibling){if(c.nodeType==1&&(c.localName=='r'||c.localName=='hyperlink'||c.localName=='ins'||c.localName=='smartTag'))kill.push(c)}
  kill.forEach(function(k){p.el.removeChild(k)});
  var cur=null,buf='',runsOut=[];
  function flush(){if(cur&&buf){runsOut.push(mkRun(doc,p,{c:buf,ri:cur.ri,it:cur.it}))}buf=''}
  a.forEach(function(ch){
   if(ch.fn){flush();cur=null;runsOut.push(mkRun(doc,p,ch));return}
   if(!cur||cur.ri!=ch.ri||cur.it!==ch.it){flush();cur={ri:ch.ri,it:ch.it}}
   buf+=ch.c});
  flush();runsOut.forEach(function(r){p.el.appendChild(r)});
  p.runs=[];p.text=a.map(function(x){return x.fn?'':x.c}).join('')}
 function toChars(str,ri,it){var a=[];for(var k=0;k<str.length;k++)a.push({c:str[k],ri:ri,it:it});return a}
 function segChars(segs,ri){var a=[];segs.forEach(function(s){a=a.concat(toChars(s.t,ri,!!s.i))});return a}
 function footXml(notes,rtl){
  function runs(segs,ar){return segs.map(function(s){return '<w:r><w:rPr>'+(ar?'<w:rtl/>':'')+(s.i?'<w:i/><w:iCs/>':'')+'<w:sz w:val="20"/><w:szCs w:val="20"/></w:rPr><w:t xml:space="preserve">'+esc(s.t)+'</w:t></w:r>'}).join('')}
  return notes.map(function(n){var ar=/[\u0600-\u06FF]/.test(n.segs.map(function(s){return s.t}).join(''));
   return '<w:footnote w:id="'+n.id+'"><w:p><w:pPr>'+(ar?'<w:bidi/>':'')+'<w:spacing w:after="0"/></w:pPr><w:r><w:rPr>'+(ar?'<w:rtl/>':'')+'<w:vertAlign w:val="superscript"/><w:sz w:val="20"/></w:rPr><w:footnoteRef/></w:r><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t xml:space="preserve"> </w:t></w:r>'+runs(n.segs,ar)+'</w:p></w:footnote>'}).join('')}
 function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
 function addFootnotes(d,notes){
  var files=d.files,ff=getFile(files,'word/footnotes.xml'),head='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  if(!ff){
   var x=head+'<w:footnotes xmlns:w="'+WNS+'" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:footnote w:type="separator" w:id="-1"><w:p><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr><w:r><w:separator/></w:r></w:p></w:footnote><w:footnote w:type="continuationSeparator" w:id="0"><w:p><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr><w:r><w:continuationSeparator/></w:r></w:p></w:footnote>'+footXml(notes)+'</w:footnotes>';
   setFile(files,'word/footnotes.xml',enc(x));
   var rf=getFile(files,'word/_rels/document.xml.rels'),rx=dec(rf.data);
   rx=rx.replace('</Relationships>','<Relationship Id="rIdFn9001" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footnotes" Target="footnotes.xml"/></Relationships>');rf.data=enc(rx);
   var cf=getFile(files,'[Content_Types].xml'),cx=dec(cf.data);
   if(cx.indexOf('/word/footnotes.xml')<0)cx=cx.replace('</Types>','<Override PartName="/word/footnotes.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footnotes+xml"/></Types>');cf.data=enc(cx);
  }else{
   var s=dec(ff.data);s=s.replace('</w:footnotes>',footXml(notes)+'</w:footnotes>');ff.data=enc(s)}
 }
 function nextFootId(d){var ff=getFile(d.files,'word/footnotes.xml');if(!ff)return 1;var m,mx=0,re=/w:id="(-?\d+)"/g,s=dec(ff.data);while((m=re.exec(s)))mx=Math.max(mx,+m[1]);return mx+1}
 function save(d){
  var s=new XMLSerializer().serializeToString(d.xml);if(s.indexOf('<?xml')!=0)s='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'+s;
  setFile(d.files,'word/document.xml',enc(s));
  return ZIP.write(d.files)}
 function plain(d){return d.paras.map(function(p){return p.text}).join('\n')}
 function model(d,notes){var nm={};(notes||[]).forEach(function(n){nm[n.id]=n.segs});var ps=d.xml.getElementsByTagNameNS(WNS,'p'),out=[];
  for(var i=0;i<ps.length;i++){var p=ps[i],ppr=child(p,'pPr'),lvl=0,rtl=!!(ppr&&child(ppr,'bidi')),segs=[],nts=[],allb=true,any=false;
   if(ppr){var ol=child(ppr,'outlineLvl');if(ol)lvl=(+ol.getAttributeNS(WNS,'val')||0)+1;var st=child(ppr,'pStyle');if(st&&/^(heading|title)/i.test(st.getAttributeNS(WNS,'val')))lvl=lvl||1}
   var rs=p.getElementsByTagNameNS(WNS,'r');
   for(var j=0;j<rs.length;j++){var r=rs[j],rp=child(r,'rPr'),it=onoff(rp,'i')||onoff(rp,'iCs'),b=onoff(rp,'b');
    for(var c=r.firstChild;c;c=c.nextSibling){if(c.nodeType!=1)continue;
     if(c.localName=='t'){var t=c.textContent;if(t){segs.push({t:t,i:it,b:b});any=true;if(!b&&t.trim())allb=false}}
     else if(c.localName=='footnoteReference'){var id=c.getAttributeNS(WNS,'id');nts.push(nm[id]||[]);segs.push({fn:nts.length})}}}
   var tx=segs.map(function(s){return s.t||''}).join('').trim();if(!tx&&!nts.length)continue;
   if(!lvl&&any&&allb&&tx.length<90&&!/[.:]$/.test(tx))lvl=2;
   out.push({segs:segs,lvl:lvl,rtl:rtl,notes:nts,text:tx})}
  return out}
 return {model:model,open:open,paras:paras,italicRanges:italicRanges,chars:chars,emit:emit,toChars:toChars,segChars:segChars,addFootnotes:addFootnotes,nextFootId:nextFootId,save:save,plain:plain}
})();
