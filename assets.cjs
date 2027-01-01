
// Rebuild the GitHub-safe, self-contained graphics with `node assets.cjs`.
const fs = require('node:fs');
const path = require('node:path');
const dir = path.join(__dirname, 'assets');
const autoTilt = require('./auto-tilt.cjs');
const delays = {header:1.9, tradedex:6.4, terminal:3.5, stack:8.2};
const white='#f5f5f6', soft='#c6c7cb', muted='#a4a6ad', edge='#34363b', dark='#111215';
const mono='SFMono-Regular,Consolas,Liberation Mono,monospace',sans='Inter,Helvetica Neue,Arial,sans-serif';
const t=(x,y,str,size,c=white,weight=400,f=sans,attr='')=>`<text x="${x}" y="${y}" fill="${c}" font-family="${f}" font-size="${size}" font-weight="${weight}" ${attr}>${str}</text>`;
const line=(d,c=soft,w=1.5,attr='')=>`<path fill="none" d="${d}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${attr}/>`;
const rect=(x,y,w,h,fill,r=0,attrs='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" rx="${r}" ${attrs}/>`;
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const at=(x,y,s,items,attrs='')=>`<g transform="translate(${x} ${y}) scale(${s})" ${attrs}>${items}</g>`;
const gradient=(id,stops,dir='x2="0" y2="1"')=>`<linearGradient id="${id}" ${dir}>${stops.map(([p,c])=>`<stop offset="${p}%" stop-color="${c}"/>`).join('')}</linearGradient>`;
const theme=gradient('surface',[[0,'#1b1c20'],[100,'#0c0d0f']],'x2=".7" y2="1"')+
 gradient('alloy',[[0,'#fff'],[46,'#e6e7e9'],[100,'#9b9da2']],'x2=".28" y2="1"')+
 `<pattern id="matrix" width="16" height="16" patternUnits="userSpaceOnUse">${dot(2,2,.77,'#4b4e55')}</pattern>
 <radialGradient id="spot"><stop stop-color="#646870" stop-opacity=".34"/><stop offset="1" stop-color="#53565d" stop-opacity="0"/></radialGradient>`;
const styles=`<style>@media (prefers-reduced-motion:no-preference){
 .cursor{animation:pulse 2.7s ease-in-out infinite}
 @keyframes pulse{50%{opacity:.42}}
 .object{animation:drift 11s ease-in-out infinite}
 @keyframes drift{50%{transform:translateY(-5px) rotate(3deg)}}
 .track{animation:track 5s linear infinite}
 @keyframes track{to{stroke-dashoffset:-140}}
}</style>`;
function save(name,w,h,title,inner,r=12,extra=''){
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img"><title>${title}</title>
 <defs>${theme}${extra}<clipPath id="frame">${rect(0,0,w,h,'white',r)}</clipPath></defs>
 ${styles}<g clip-path="url(#frame)">${inner}</g>${rect(.8,.8,w-1.6,h-1.6,'none',r,`stroke="${edge}" stroke-width="1.6"`)}</svg>`;
 const delay = delays[name.replace(/-small$/, '')];
 if(delay){
  const still=path.join(dir,'still');
  fs.mkdirSync(still,{recursive:true});
  fs.writeFileSync(path.join(still,name+'.svg'),svg.replace(styles,'').replace(/<style>[\s\S]*?<\/style>/g,''));
 }
 fs.writeFileSync(path.join(dir,name+'.svg'),delay ? autoTilt(svg,delay) : svg);
}

// Orthographic software renderer for a single silver trefoil.
const {sin,cos,PI,hypot,max,min,pow}=Math;
const wireRings=[], spine=[];
const fixed=n=>+n.toFixed(1);
function mesh(){
 const size=1200, out=size/2, radius=31, ribs=148;
 const depth=new Float32Array(size*size).fill(-Infinity),color=new Uint8Array(size*size);
 const point=u=>{
  const x=sin(u)+2*sin(2*u), y=cos(u)-2*cos(2*u), z=-1.25*sin(3*u);
  const tilt=.25,turn=-.43,v=y*cos(tilt)-z*sin(tilt);
  return [45*(x*cos(turn)-v*sin(turn)),39*(x*sin(turn)+v*cos(turn)),45*(y*sin(tilt)+z*cos(tilt))];
 };
 const norm=([a,b,c])=>{const r=hypot(a,b,c);return [a/r,b/r,c/r]};
 const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
 function fill(a,b,c){
  const xl=max(0,Math.floor(min(a.x,b.x,c.x))),xh=min(size-1,Math.ceil(max(a.x,b.x,c.x)));
  const yl=max(0,Math.floor(min(a.y,b.y,c.y))),yh=min(size-1,Math.ceil(max(a.y,b.y,c.y)));
  const ax=b.x-a.x,ay=b.y-a.y,bx=c.x-a.x,by=c.y-a.y,f=ax*by-ay*bx;
  if(Math.abs(f)<1e-6)return;
  for(let y=yl;y<=yh;y++)for(let x=xl;x<=xh;x++){
    const p=((x-a.x)*by-(y-a.y)*bx)/f,q=((y-a.y)*ax-(x-a.x)*ay)/f,r=1-p-q;
    if(min(p,q,r)<-1e-6)continue;
    const i=y*size+x,z=a.z*r+b.z*p+c.z*q;
    if(z>depth[i]){color[i]=a.s*r+b.s*p+c.s*q;depth[i]=z;}
  }
 }
 let prev=[];
 const steps=12;
 for(let i=0;i<=ribs*steps;i++){
  const u=i*PI*2/(ribs*steps),a=point(u),b=point(u+.0001);
  const T=norm(b.map((v,k)=>v-a[k])), N=norm(cross(T,[0,0,1])),B=cross(N,T);
  const ring=[], phase=u*ribs, groove=pow(.5+.5*cos(phase),2.5);
  const R=radius-2.2*groove;
  for(let j=0;j<=112;j++){
   const angle=2*PI*j/112, radial=N.map((v,k)=>v*cos(angle)+B[k]*sin(angle));
   const [px,py,pz]=a.map((v,k)=>v+R*radial[k]);
   const [nx,ny,nz]=norm(radial.map((v,k)=>v-.61*sin(phase)*T[k]));
   const light=max(0,-.58*nx-.66*ny+.47*nz), shine=pow(max(0,-.42*nx-.51*ny+.75*nz),16);
   const rim=pow(1-Math.abs(nz),2.3), stripe=pow(max(0,.78*nx-.15*ny+.607*nz),18);
   const factor=min(1,.78+pz/240);
   const s=min(255,(41+light*116+shine*144+rim*142+stripe*138)*(1-groove*.89)*factor);
   ring.push({x:(px-7)*3.39+out,y:(py+6)*3.39+out,z:pz,s});
   if(i&&j){fill(prev[j-1],prev[j],ring[j]);fill(prev[j-1],ring[j-1],ring[j]);}
  }
  if(i%steps===0){
   spine.push([fixed(a[0]-7),fixed(a[1]+6)].join(','));
   if(i%(steps*2)===0) wireRings.push('M'+ring.filter((_,j)=>j%4===0).map(p=>
     [fixed((p.x-out)/3.39),fixed((p.y-out)/3.39)].join(',')).join('L')+'Z');
  }
  prev=ring;
 }
 // Two-channel PNG, prefiltered by row. No external graphics dependencies.
 const raw=Buffer.alloc((out*2+1)*out);
 for(let y=0;y<out;y++){
  let offset=(out*2+1)*y,last=0,alpha=0;raw[offset++]=1;
  for(let x=0;x<out;x++){
   let v=0,hit=0;
   for(const p of [0,1,size,size+1]){
    const k=2*(y*size+x)+p;
    if(depth[k]>-Infinity){hit++;v+=color[k];}
   }
   const shade=hit?Math.round(v/hit):0,next=Math.round(hit*255/4);
   raw[offset++]=shade-last;raw[offset++]=next-alpha;last=shade;alpha=next;
  }
 }
 const zlib=require('node:zlib');
 const int=v=>{const b=Buffer.alloc(4);b.writeUInt32BE(v);return b};
 const chunk=(tag,bytes)=>{const payload=Buffer.concat([Buffer.from(tag),bytes]);return Buffer.concat([int(bytes.length),payload,int(zlib.crc32(payload))])};
 return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([int(out),int(out),Buffer.from([8,4,0,0,0])])),chunk('IDAT',zlib.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]).toString('base64');
}
const silver=mesh();
function knot(){return `<image x="-177" y="-177" width="354" height="354" href="data:image/png;base64,${silver}"/>`}

const mark=line('M7 4L0 11L7 18M23 4L30 11L23 18M18 0L12 22',white,2.6);

// Shared graphite finish for the masthead, shortcuts and project.
const finish=gradient('ink',[[0,'#232529'],[48,'#101114'],[100,'#08090b']],'x1="0" x2=".83" y2="1"')+
 gradient('rim',[[0,'#85888e'],[17,'#393c42'],[58,'#282b30'],[82,'#595b61'],[100,'#282a2c']],'x2="1" y2=".36"')+
 gradient('platinum',[[0,'#fff'],[32,'#efeff1'],[72,'#d4d5d9'],[100,'#a9acb3']],'x2=".28" y2="1"')+
 gradient('foil',[[0,'#777a81'],[9,'#e4e6e8'],[21,'#fff'],[38,'#bfc2c8'],[70,'#777980'],[94,'#f2f3f5'],[100,'#a8abb1']],'x2="1" y2=".26"')+
 gradient('dial',[[0,'#42444b'],[100,'#17181d']])+
 gradient('sink',[[0,'#0b0c0f'],[100,'#292a2e']])+
 `<radialGradient id="light"><stop stop-color="#b3bbc7" stop-opacity=".23"/><stop offset="1" stop-color="#8b929f" stop-opacity="0"/></radialGradient>
 <radialGradient id="sphere" cx=".33" cy=".23" r=".78"><stop stop-color="white"/><stop offset=".3" stop-color="#c5c9ce"/><stop offset=".8" stop-color="#373a42"/><stop offset="1" stop-color="#84868e"/></radialGradient>
 <radialGradient id="falloff"><stop stop-color="white"/><stop offset=".55" stop-color="white" stop-opacity=".84"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient>
 <mask id="fadegrid">${rect(0,0,960,400,'url(#falloff)')}</mask>
 <pattern id="precision" width="22" height="22" patternUnits="userSpaceOnUse">
 ${dot(1,1,.95,'#898d96')}</pattern>`;
const rim=(w,h,r)=>rect(1.45,1.45,w-2.9,h-2.9,'none',r-1,'stroke="url(#rim)" stroke-width="1.3"');
const glow=(x,y,rx,ry)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#light)"/>`;
const cross=(x,y,s=1)=>at(x,y,s,line('M-6 0H6M0-6V6','#888c94',1.2));
const circ=(x,y,r,color,width=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${color}" stroke-width="${width}"/>`;
function arrow(x,y,down=false,scale=1){
 return at(x,y,scale,dot(0,1,20.6,'#090a0d')+dot(0,0,20,'url(#dial)')+circ(0,0,20,'#565960',1)+
 line(down?'M0-8V8M-7 1L0 8L7 1':'M-6.8 6.8L6.8-6.8M-5.6-6.8H6.8V5.6',white,2.05));
}
// Geometric lettering keeps the proportions stable across browser fonts.
function wordmark(){
 const letterD='M0 0H49C93 0 120 25 120 66S93 132 49 132H0ZM31 27V105H49C74 105 88 91 88 66S74 27 49 27Z';
 const letterA='M202 45V35H231V132H202V121C195 130 185 135 171 135C145 135 126 114 126 84C126 54 145 32 171 32C184 32 195 36 202 45ZM179 59C165 59 156 70 156 84S165 109 179 109S203 98 203 84S193 59 179 59Z';
 const letterI='M245 35H275V132H245ZM260-8A17 17 0 1 1 260 26A17 17 0 1 1 260-8Z';
 return `<path fill-rule="evenodd" fill="url(#platinum)" d="${letterD}${letterA}${letterI}"/>`+
 rect(290,114,77,18,'url(#alloy)',2,'class="cursor"');
}
function sculpture(){
 const orbit=`<g transform="rotate(-27)">
  <ellipse rx="212" ry="86" fill="none" stroke="#b9bec9" stroke-width="1" opacity=".4"/>
  <ellipse rx="222" ry="94" fill="none" stroke="#d6d9de" stroke-width="1" stroke-dasharray="1 8" opacity=".42"/>
  <g class="satellite">${dot(-209,14,7,'url(#sphere)')}${dot(193,-36,5,'url(#sphere)')}</g>
 </g>`;
 const reticle=circ(0,0,147,'#ffffff15')+
 Array.from({length:72},(_,i)=>`<g transform="rotate(${i*5})">${line(i%9?'M0-148v3':'M0-154v11',i%9?'#ffffff37':'#ffffff87',1)}</g>`).join('');
 return glow(13,-15,272,212)+reticle+orbit+`<g class="object">${knot()}</g>`;
}

// Small details share the same metal palette as the keycaps.
const glint=(x,y,r,delay=0)=>at(x,y,r/10,`<path class="twinkle" style="animation-delay:${delay}s" d="M0-12Q1-1 10 0Q1 1 0 12Q-1 1-10 0Q-1-1 0-12Z" fill="url(#platinum)"/>`);
function paw(x,y,s,angle){
 return at(x,y,s,`<g transform="rotate(${angle})" fill="url(#platinum)">
 <path d="M-8 3Q0-10 8 3C14 14 3 9 0 9S-14 14-8 3Z"/>
 ${[-1,1].map(i=>`<ellipse cx="${4*i}" cy="-8" rx="3.1" ry="4.3"/><ellipse rx="2.7" ry="3.7" transform="translate(${10*i} -3) rotate(${i*24})"/>`).join('')}</g>`);
}
const nightMotion=`<style>@media(prefers-reduced-motion:no-preference){
 .twinkle{animation:glimmer 4.9s ease-in-out infinite;transform-origin:center;transform-box:fill-box}
 @keyframes glimmer{0%,100%{opacity:.52;transform:scale(.7)}45%{opacity:1;transform:scale(1.08)}}
 .napping{animation:rest 4.6s ease-in-out infinite}
 @keyframes rest{50%{transform:scaleY(1.075)}}
 .snooze{animation:snooze 5.5s ease-in-out infinite}
 @keyframes snooze{0%,100%{opacity:0;transform:translateY(2px)}28%,62%{opacity:.95}85%,100%{transform:translate(4px,-9px)}}
}</style>`;

// The tabby's front paws hang over the cursor.
function tabby(){
 return `<g stroke-linecap="round" stroke-linejoin="round">
 <g class="napping">
 <path d="M-22-5C-23-27-8-39 15-36C36-34 43-13 35-5Q29 2-22-5Z" fill="url(#platinum)" stroke="#1b1d20" stroke-width="2"/>
 <path d="M6-36Q8-24 14-25L14-36M20-35Q20-25 25-24L27-32" fill="#82858e"/>
 <path d="M33-19C49-1 27 6 13-1Q4-6 12-11Q25-7 25-15" fill="#90939d" stroke="#303135" stroke-width="1.8"/>
 ${line('M28-4L30-10M37-10L32-13','#565a62',3)}
 <path d="M-39-19L-38-36Q-38-40-34-37L-24-30Q-16-33-9-30L2-37Q5-39 5-34L6-16Q7 0-16 0Q-43 0-39-19Z" fill="#f0f0f2" stroke="#222328" stroke-width="2.1"/>
 <path d="M-36-33L-29-28L-36-24ZM1-33L-6-28L1-24Z" fill="#9598a0"/>
 ${line('M-21-30L-20-26M-15-30L-15-25M-9-29L-10-26','#9a9da4',2.4)}
 ${line('M-32-17q4 5 9 0M-12-17q4 5 9 0M-21-10q2 3 4 0q2 3 4 0','#27292e',2.1)}
 ${line('M-18-12h2M-32-11l-12-2M-32-8l-11 2M-2-11l11-2M-2-8l11 2','#4d4e56',1.5)}
 </g>
 ${[-29,-6].map(x=>at(x,0,1,rect(-8,-6,16,11,'url(#platinum)',5,'stroke="#393b40" stroke-width="1.4"')+line('M-2 4V1M2 4V1','#8d9097',1.1))).join('')}
 <g class="snooze">${t(-9,-45,'z',15,soft,600,mono)}${t(5,-54,'z',19,white,600,mono)}</g>
 </g>`;
}

function banner(mobile){
 const w=mobile?448:960,h=mobile?258:358, cx=mobile?335:718, cy=mobile?133:178;
 const bg=rect(0,0,w,h,'url(#ink)')+
 at(mobile?86:244,mobile?30:-19,mobile?.535:1,rect(0,0,960,400,'url(#precision)',0,'opacity=".45" mask="url(#fadegrid)"'));
 const art=at(cx,cy,mobile?.525:1,sculpture()+
  glint(-159,-75,14,-.9)+glint(-138,-95,6,-2.3)+glint(144,79,11,-3.2)+glint(165,65,5,-.5)+glint(113,-127,7,-1.6));
 const label=at(mobile?24:53,mobile?25:46,mobile?.78:1,mark+
 line('M49 0V22','#62656b',1.35)+t(67,17,'SOFTWARE DEVELOPER',16,soft,500,mono,'letter-spacing="2.35"'));
 const title=at(mobile?25:54,mobile?78:108,mobile?.54:1,wordmark()+at(329,113,1,tabby())+glint(376,54,7,-1.9));
 const sub=mobile?t(25,198,'I build tools for',20,white,400)+t(25,225,'gaming communities.',20,soft,400):
 t(54,301,'I build tools for <tspan fill="#fafafb" font-weight="500">gaming communities.</tspan>',25,soft,400,sans,'letter-spacing="-.38"');
 const guides=mobile?'':cross(510,35)+cross(925,35)+cross(510,323)+cross(925,323)+
 line('M510 48V310','#5c5f663d',1.25)+
 Array.from({length:19},(_,i)=>line(`M510 ${53+i*14}h${i%3===0?7:3}`,'#74787f',1)).join('');
 const motion='<style>@media(prefers-reduced-motion:no-preference){.satellite{animation:orbit 21s ease-in-out infinite}@keyframes orbit{50%{transform:matrix(.9848,.0704,-.428,.9848,0,0)}}}</style>';
 save('header'+(mobile?'-small':''),w,h,'Dai · Software developer · Tools for gaming communities',bg+art+guides+label+title+sub+rim(w,h,17),17,finish+motion+nightMotion);
}

// Decorative heading icons keep their text labels and project anchor in Markdown.
const heart='M0 6L-6 0C-11-6-3-10 0-5C3-10 11-6 6 0Z';
const headingIcons={
 'projects':`<path d="M3 11Q3 7 7 7H15L20 12H33Q37 12 37 16V30Q37 34 33 34H7Q3 34 3 30Z" fill="url(#platinum)"/>
  <path d="M4 16H36" stroke="#80838a" stroke-width="1.8"/>`+at(20,25,.83,`<path d="${heart}" fill="#34373c"/>`),
 'stack':`<path d="M2 13L20 4L38 13L20 22Z" fill="url(#platinum)"/>`+line('M4 21L20 29L36 21M4 28L20 36L36 28','#a7abb3',3.3),
 'cpp':`<path d="M5 20L6 6L15 12Q20 10 25 12L34 6L35 20Q38 35 20 35Q2 35 5 20Z" fill="url(#platinum)"/>`+
 line('M12 17L17 22L12 27M21 27H28','#383a40',3),
 'contact':rect(2,8,36,26,'url(#platinum)',5)+line('M4 12L20 24L36 12','#43454c',2.4)+
 at(20,23,.97,`<path d="${heart}" fill="#34373c" stroke="#dedfe2" stroke-width="1.5"/>`)
};
for(const [key,icon] of Object.entries(headingIcons)){
 fs.writeFileSync(path.join(dir,'heading-'+key+'.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 40 40"><defs>${gradient('platinum',[[0,'#f5f6f7'],[100,'#a9adb5']])}</defs><g stroke="#71757e" stroke-width="1.15" stroke-linejoin="round">${icon}</g></svg>`);
}

for(const small of [false,true])banner(small);
const globe=circ(0,0,13.6,'#17191e',1.85)+`<ellipse rx="6.4" ry="13.6" fill="none" stroke="#17191e" stroke-width="1.85"/>`+
 line('M-12-4.6H12M-12 4.6H12','#17191e',1.85);
const discord=`<path d="M-16 8Q-16-1-10-10Q-7-11.5-4-12L-3-10Q0-11 3-10L4-12Q7-11.5 10-10Q16-1 16 8Q13 11 9 12L7.5 9Q10 8 11 6Q0 12-11 6Q-10 8-7.5 9L-9 12Q-13 11-16 8Z" fill="#191b21"/>`+dot(-5.5,1,2.6,'#e1e3e8')+dot(5.5,1,2.6,'#e1e3e8');
const folder=`<path d="M-14 8V-9Q-14-12-11-12H-4L0-8H11Q14-8 14-5V-4H-14V-2H14V8Q14 11 11 11H-11Q-14 11-14 8" fill="#191b21"/>`+line('M4 5H9','#d3d5da',1.7);
function keycap(glyph,s){
 return at(0,0,s,rect(-23,-20,46,46,'#07080a',12)+rect(-22,-21,44,45,'#878b92',11)+
 rect(-22,-22,44,43,'url(#platinum)',11,'stroke="#f5f5f6" stroke-width="1"')+glyph);
}
for(const [id,label,icon] of [['web','daivr.dev',globe],['discord','Discord',discord],['projects','Projects',folder]]){
 for(const sm of [false,true]){
  const w=sm?160:304, h=sm?63:82, r=sm?10:14;
  const content=rect(0,0,w,h,'url(#ink)')+glow(-28,-14,151,130)+
    at(sm?26:42,sm?31:40,1,keycap(icon,sm?.70:.98))+
    t(sm?52:82,sm?39:49,label,sm?21:24,white,600,sans,'letter-spacing="-.5"')+
    (sm?'':arrow(267,41,id==='projects',.83)+glint(65,18,8)+glint(73,26,3.8))+rim(w,h,r);
  save(id+(sm?'-small':''),w,h,label,content,r,finish);
 }
}

// The TradeDex mark uses the same material on the top of three beveled plates.
function plates(){
 const diamond='M-93-8L-12-51Q0-57 12-51L93-8Q106 0 93 8L12 51Q0 57-12 51L-93 8Q-106 0-93-8Z';
 const face=(fill,stroke,sw=1)=>`<path d="${diamond}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
 const edgePath='M-99 0Q-99 5-92 8L-12 51Q0 57 12 51L92 8Q99 4 99 0V9Q99 14 92 17L12 60Q0 66-12 60L-92 17Q-99 14-99 9Z';
 const body=[2,1,0].map(i=>{
  const bevel=`<path d="${edgePath}" fill="url(#${i===0?'foil':'smoked'})" stroke="#0b0c0f" stroke-width=".8"/>`;
  const top=face(i===0?'url(#machined)':'url(#dial)',i===0?'#fff':'#93979e',1.25);
  const inlay=i?'':at(0,0,.91,face('none','#ffffffaf',1))+
   `<g transform="matrix(.94 -.5 .94 .5 0 0)">
   ${line('M-27-13H26M13-26L26-13L13 0M27 13H-26M-13 0L-26 13L-13 26','#ffffffaa',7,'transform="translate(-1 1)"')}
   ${line('M-27-13H26M13-26L26-13L13 0M27 13H-26M-13 0L-26 13L-13 26','#282b31',6.7)}
   </g>`;
  const slots=i?Array.from({length:7},(_,j)=>line(`M${34+6*j} ${45-3.2*j}v4`,'#0c0c0e',2.65)).join('')
    :line('M28 47l23-12','#eff1f7',2.35);
  return at(0,i*25,1,bevel+top+slots+inlay);
 }).join('');
 return `<ellipse cy="92" rx="92" ry="17" fill="#000" opacity=".48"/>`+body;
}
function project(sm){
 const w=sm?448:960,h=sm?237:235;
 const extra=finish+gradient('machined',[[0,'#fff'],[27,'#cdced2'],[47,'#f3f4f6'],[72,'#b7bbc2'],[100,'#71757b']],'x1=".12" x2=".82" y2=".8"')+
  gradient('smoked',[[0,'#525660'],[18,'#3f434a'],[42,'#1f2026'],[50,'#565a62'],[60,'#18191b'],[100,'#4a4d54']],'x2="1" y2="0"');
 const bg=rect(0,0,w,h,'url(#ink)')+rect(0,0,sm?140:259,sm?130:h,'url(#precision)',0,'opacity=".34"')+
  glow(sm?54:105,sm?56:101,sm?120:197,sm?105:156);
 const art=at(sm?70:130,sm?48:86,sm?.57:1,plates()+glint(-83,-40,12,-1.4)+glint(-99,-23,5,-.2)+glint(74,-37,7,-3.2));
 const trail=at(sm?384:819,sm?100:199,sm?.56:1,paw(0,0,.68,51)+paw(35,-22,.8,73)+paw(73,-16,.92,49),'opacity=".48"');
 const title=t(sm?143:288,sm?56:70,'TradeDex',sm?34:46,white,700,sans,'letter-spacing="-1.6"');
 const label=(x,width,str)=>rect(x,0,width,30,'#202227',7,'stroke="#41434b" stroke-width="1"')+t(x+width/2,20,str,16,'#dcdee3',500,mono,'text-anchor="middle"');
 const stack=at(sm?145:290,sm?76:171,sm?.95:1,label(0,48,'C#')+label(57,66,'.NET')+label(132,104,'WinForms'));
 const desc=(sm?['Players request Pokémon trades through','Discord. Admins manage the Nintendo','Switch bots from Windows.']:
 ['Players request Pokémon trades through Discord.','Admins manage the Nintendo Switch bots from Windows.']).map((s,i)=>t(sm?23:289,(sm?155:112)+i*(sm?26:31),s,sm?20:22,'#d2d3d7',400,sans,'letter-spacing="-.2"')).join('');
 const separator=sm?line('M24 126H424','#3c3e43',1.1):line('M258 30V205','#3c3e43',1.2);
 save('tradedex'+(sm?'-small':''),w,h,'TradeDex · C# / .NET / WinForms',bg+art+trail+separator+title+desc+stack+arrow(w-(sm?36:48),sm?43:49,false,sm?.9:1.07)+rim(w,h,16),16,extra+nightMotion);
}

function cpp(sm){
 const w=sm?448:960,h=sm?598:362, split=sm?0:518, top=sm?347:0, side=w-split;
 const code=fs.readFileSync(path.join(__dirname,'examples','kitty.cpp'),'utf8').trim().split(/\r?\n/);
 const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const format=s=>s.split(/("[^"]*"|'[^']*'|#include|<iostream>|\b(?:int|const|auto|for|char|main|std)\b)/g).map((piece,i)=>{
   if(i%2===0)return esc(piece);
   const color=/^["'<]/.test(piece)?'#cedecf':piece==='main'?white:'#afc4e1';
   return `<tspan fill="${color}" font-weight="${piece==='main'?650:400}">${esc(piece)}</tspan>`;
 }).join('');
 const step=sm?24:25, dx=sm?55:68, size=sm?18:20;
 const editor=rect(0,0,w,h,'#141518')+rect(0,0,w,52,'#1b1c20')+
  at(20,16,.82,mark)+t(60,34,'kitty.cpp',19,white,600,mono)+
  t((sm?w:split)-24,33,'C++',16,muted,500,mono,'text-anchor="end"')+
  line(`M0 52H${sm?w:split}`,edge,1.3)+line('M19 52H160','#c1c6cf',2)+
  line(`M${dx-15} 66V${top||h-6}`,'#2d3036',1)+
  line(`M${dx+2} ${83+step*3-12}v${step*6+12}M${dx+size*2.3} ${83+step*4-12}v${step*2+15}`,'#34373d',1)+
  code.map((s,i)=>t(15,82+step*i,String(i+1).padStart(2,'0'),sm?14:15,'#8b909a',400,mono)+t(dx,82+step*i,format(s),size,'#e6e7ec',400,mono,'xml:space="preserve"')).join('');
 const sleep=`<path d="M-32-3L-31-28Q-31-32-27-29L-13-18Q-1-22 13-18L27-29Q31-32 31-28L32-3C42 31-41 31-32-3Z" fill="#24272c" stroke="#c6cbd3" stroke-width="2" stroke-linejoin="round"/>
 ${line('M-25-15v-6l6 5M25-15v-6l-6 5M-5-18l1 4M5-18l-1 4','#858d98',2)}
 ${line('M-22-3q7 8 14 0M8-3q7 8 14 0M-6 8q3 5 6 0q3 5 6 0M-2 5h4l-2 2Z',white,2)}
 ${line('M-24 5l-17-2M-24 10l-15 4M24 5l17-2M24 10l15 4','#abb0b8',1.65)}
 ${[-20,20].map(x=>at(x,19,1,'<rect x="-10" y="-6" width="20" height="12" rx="6" fill="#25272d" stroke="#bcc1ca" stroke-width="1.7"/>'+line('M-3 5V2M3 5V2',muted,1.35))).join('')}
 ${t(4,-30,'z',13,muted,600,mono)}${t(16,-40,'z',16,soft,600,mono)}`;
 const cmd=at(25,17,.85,line('M1 1L10 10L1 19M13 19H24',soft,2.3))+t(60,33,'TERMINAL',15,soft,500,mono,'letter-spacing="2"');
 const output=code.filter(s=>s.includes('"')).map((s,i)=>{
  const [face,word]=s.split('"')[1].split(' ');
  return t(28,sm?130+33*i:141+37*i,esc(face),22,white,600,mono)+t(111,sm?130+33*i:141+37*i,word,21,soft,400,mono);
 }).join('');
 const terminal=at(split,top,1,rect(0,0,side,h-top,'#0d0e10')+
  rect(0,0,side,52,'#141518')+line(`M0 0H${side}M0 52H${side}M0 0V${h-top}`,edge,1.35)+cmd+
  t(27,90,'$ ',21,muted,500,mono)+t(56,90,'./kitty',21,white,600,mono)+output+
  t(27,sm?229:268,'$',21,muted,500,mono)+rect(56,sm?213:252,10,19,'#c6ccd5',1,'class="cursor"')+
  at(side-88,sm?184:284,sm?1.1:1.28,sleep));
 save('terminal'+(sm?'-small':''),w,h,'kitty.cpp · C++ array and range-based loop with three lines of terminal output',editor+terminal);
}

for(const sm of [false,true]){project(sm);cpp(sm)}



// The process plate uses the same samples and camera as the finished header.
const centerPath='M'+spine.join('L')+'Z';
const curveDrawing=line(centerPath,'#ebeced',5)+spine.filter((_,i)=>i%8===0).map(pair=>{
 const [x,y]=pair.split(',');
 return dot(x,y,7,dark)+dot(x,y,4,white);
}).join('');
const wireDrawing=line(wireRings.join(''),'#cdd0d6',1.65,'opacity=".72"')+line(centerPath,'white',1.4);
function steps(sm){
 const w=sm?448:960,h=sm?178:256;
 const stages=['Curve','Cross sections','Shading'];
 const views=[curveDrawing,wireDrawing,knot()];
 const images=views.map((drawing,i)=>{
  const x=w*(i+.5)/3;
  return at(x,sm?66:103,sm?.36:.55,drawing)+
   t(x,h-23,stages[i],sm?15:19,soft,500,mono,'text-anchor="middle"');
 }).join('');
 const arrows=[1,2].map(i=>at(w*i/3,h*.39,sm?.68:1,line('M-13 0H12M5-7L12 0L5 7',muted,1.8))).join('');
 save('geometry'+(sm?'-small':''),w,h,'Trefoil knot. The centerline, cross sections and final shaded surface.',
 rect(0,0,w,h,'url(#surface)')+rect(0,0,w,h,'url(#matrix)',0,'opacity=".36"')+images+arrows);
}
const desktop=`
 <path fill="url(#foil)" d="M-11 19H11L14 34H-14Z"/>
 ${rect(-24,33,48,4,'url(#platinum)',2)}
 ${rect(-46,-33,92,60,'#55585f',8)}
 ${rect(-46,-35,92,60,'url(#platinum)',8,'stroke="url(#foil)" stroke-width="1.5"')}
 ${rect(-42,-31,84,48,'url(#sink)',5)}
 ${[-34,-28,-22].map(x=>dot(x,-24,1.7,soft)).join('')}
 ${line('M-41-18H41M-22-17V16','#484b50',1.3)}
 ${line('M-34-10H-29M-34-4H-29M-34 2H-29','#a6a8ae',2)}
 <path d="M-15 7L-5-2L3 3L14-9L22-2L33-12V16H-15Z" fill="url(#platinum)" opacity=".14"/>
 ${line('M-15 7L-5-2L3 3L14-9L22-2L33-12',white,2.4)}
 ${dot(33,-12,2.5,white)}`;
const botShape='M-41-16Q-41-31-26-31H26Q41-31 41-16V10Q41 24 26 24H-4L-21 37V24H-26Q-41 24-41 10Z';
const bot=`<path d="M-36-21L-33-43Q-32-47-29-45L-9-29M36-21L33-43Q32-47 29-45L9-29" fill="url(#platinum)" stroke="#aaaeb5" stroke-width="1.4"/>
 <path d="M-31-31L-30-40L-19-31M31-31L30-40L19-31" fill="#686b71"/>`+at(0,3,1,`<path d="${botShape}" fill="url(#foil)"/>`)+
 `<path d="${botShape}" fill="url(#platinum)" stroke="url(#foil)" stroke-width="1.3"/>`+
 rect(-33,-23,66,39,'url(#sink)',11,'stroke="#afb2b6" stroke-width="1.6"')+
 line('M-17-12L-8-4L-17 4M1 5H17',white,4.2)+
 dot(33,-24,10,'#181a1d')+dot(33,-24,7,'url(#sphere)');
const web=dot(0,0,37,'url(#platinum)')+circ(0,0,37,'url(#foil)',2)+`
 <g transform="rotate(26)" fill="none" stroke="#27292f" stroke-width="2.8">
 <ellipse rx="20" ry="36"/>
 <path d="M0-36V36M-36 0H36M-30-20Q0-13 30-20M-30 20Q0 13 30 20"/></g>
 <g transform="rotate(-28)">
 <path d="M-36-10C-73-3-48 15 0 15S72-3 36-10" stroke="#151619" stroke-width="6" fill="none"/>
 ${line('M-36-10C-73-3-48 15 0 15S72-3 36-10','url(#foil)',2.5)}
 ${dot(40,8,6,'url(#sphere)')}</g>`;
function stack(sm){
 const w=sm?448:960,h=sm?378:254;
 const list=[
  [desktop,'Desktop apps','C# · .NET · WinForms','Bot controls and live logs'],
  [bot,'Discord bots','C# · Node.js','Slash commands and permissions'],
  [web,'Web interfaces','TypeScript · React · MapLibre','Interactive maps and dashboards']
 ];
 let body=rect(0,0,w,h,'url(#ink)');
 list.forEach(([icon,title,tech,detail],i)=>{
  const x=sm?62:160+320*i,y=sm?63+126*i:69;
  if(i) body+=line(sm?`M25 ${126*i}h398`:`M${320*i} 26v202`,'#383a40',1.25);
  const tx=sm?124:x,align=sm?'':'text-anchor="middle"';
  body+=glow(x,y,sm?100:157,sm?68:107)+
   at(x,y,sm?.85:1,`<ellipse cy="45" rx="36" ry="4" fill="#000" opacity=".45"/>`+icon+
      (sm?'':glint(i===1?-61:61,-25,9,-i*1.6)+glint(i===1?-73:74,-11,4,-1.4-i)))+
   t(tx,sm?y-21:151,title,sm?23:27,white,700,sans,align+' letter-spacing="-.65"')+
   t(tx,sm?y+9:185,tech,sm?16.8:16.6,'#d0d2d8',400,mono,align)+
   t(tx,sm?y+36:218,detail,sm?17.4:18.2,'#bbbec5',400,sans,align);
 });
 save('stack'+(sm?'-small':''),w,h,'Development stack · Desktop apps, Discord bots and web interfaces',body+rim(w,h,16),16,finish+nightMotion);
}
for (const sm of [false,true]) {stack(sm);steps(sm)}
