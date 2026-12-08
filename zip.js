/* minimal zip reader/writer (store + deflate-raw via DecompressionStream) */
var ZIP=(function(){
 var T=null;
 function crc32(u){if(!T){T=new Uint32Array(256);for(var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;T[n]=c>>>0}}
  var c=0xFFFFFFFF;for(var i=0;i<u.length;i++)c=T[(c^u[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0}
 async function inflate(u){var ds=new DecompressionStream('deflate-raw');var w=ds.writable.getWriter();w.write(u);w.close();return new Uint8Array(await new Response(ds.readable).arrayBuffer())}
 function u16(d,o){return d[o]|(d[o+1]<<8)}
 function u32(d,o){return (d[o]|(d[o+1]<<8)|(d[o+2]<<16)|(d[o+3]<<24))>>>0}
 async function read(u){
  var e=-1;for(var i=u.length-22;i>=Math.max(0,u.length-70000);i--){if(u[i]==0x50&&u[i+1]==0x4b&&u[i+2]==5&&u[i+3]==6){e=i;break}}
  if(e<0)throw new Error('not a zip');
  var cnt=u16(u,e+10),off=u32(u,e+16),out=[],dec=new TextDecoder('utf-8');
  for(var k=0;k<cnt;k++){
   if(u32(u,off)!=0x02014b50)throw new Error('bad zip dir');
   var meth=u16(u,off+10),cs=u32(u,off+20),nl=u16(u,off+28),el=u16(u,off+30),cl=u16(u,off+32),lo=u32(u,off+42);
   var name=dec.decode(u.subarray(off+46,off+46+nl));
   var ln=u16(u,lo+26),le=u16(u,lo+28),ds=lo+30+ln+le,raw=u.subarray(ds,ds+cs);
   var data=meth==0?raw.slice():meth==8?await inflate(raw):null;
   if(data)out.push({name:name,data:data});
   off+=46+nl+el+cl}
  return out}
 function write(files){
  var enc=new TextEncoder(),parts=[],cd=[],off=0;
  function w16(a,v){a.push(v&255,(v>>8)&255)}function w32(a,v){a.push(v&255,(v>>>8)&255,(v>>>16)&255,(v>>>24)&255)}
  files.forEach(function(f){
   var nm=enc.encode(f.name),c=crc32(f.data),h=[];
   w32(h,0x04034b50);w16(h,20);w16(h,0x0800);w16(h,0);w16(h,0);w16(h,0x21);w32(h,c);w32(h,f.data.length);w32(h,f.data.length);w16(h,nm.length);w16(h,0);
   parts.push(new Uint8Array(h),nm,f.data);
   var d=[];w32(d,0x02014b50);w16(d,20);w16(d,20);w16(d,0x0800);w16(d,0);w16(d,0);w16(d,0x21);w32(d,c);w32(d,f.data.length);w32(d,f.data.length);w16(d,nm.length);w16(d,0);w16(d,0);w16(d,0);w16(d,0);w32(d,0);w32(d,off);
   cd.push(new Uint8Array(d),nm);off+=h.length+nm.length+f.data.length});
  var cs=0;cd.forEach(function(x){cs+=x.length});
  var en=[];w32(en,0x06054b50);w16(en,0);w16(en,0);w16(en,files.length);w16(en,files.length);w32(en,cs);w32(en,off);w16(en,0);
  var all=parts.concat(cd,[new Uint8Array(en)]),t=0;all.forEach(function(x){t+=x.length});
  var out=new Uint8Array(t),p=0;all.forEach(function(x){out.set(x,p);p+=x.length});return out}
 return {read:read,write:write,crc32:crc32}
})();
function b64enc(u){var s='',CH=0x8000;for(var i=0;i<u.length;i+=CH)s+=String.fromCharCode.apply(null,u.subarray(i,i+CH));return btoa(s)}
function b64dec(s){var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
