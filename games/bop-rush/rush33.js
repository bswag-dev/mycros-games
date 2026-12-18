const cv=document.querySelector('canvas'),c=cv.getContext('2d'),pi=Math.PI,S=Math.sin,C=Math.cos,N='#162956',W='white',Y='#ffdf36'
c.lineJoin=c.lineCap='round'
function fill(a,b,w){if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke()}c.fillStyle=a;c.fill()}
function oval(x,y,r,h,a,b,w){c.beginPath();c.ellipse(x,y,r,h,0,0,7);fill(a,b,w)}
function box(x,y,w,h,r,a,b,l){c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);fill(a,b,l)}
function poly(p,a,b,w){c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();fill(a,b,w)}
function line(p,a,w){c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.strokeStyle=a;c.lineWidth=w;c.stroke()}
function grad(y,h,...a){let g=c.createLinearGradient(0,y,0,h);a.forEach((v,i)=>g.addColorStop(i/(a.length-1),v));return g}
function label(s,x,y,z,a=W,b=N,w=6){c.font='1000 '+z+'px "Arial Black",system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';if(b){c.strokeStyle=b;c.lineWidth=w;c.strokeText(s,x,y)}c.fillStyle=a;c.fillText(s,x,y)}
function at(x,y,r=1,t=0){c.save();c.translate(x,y);c.rotate(t);c.scale(r,r)}
function end(){c.restore()}
let time=0,mode=0,d=0,h=0,v=0,x=270,lane=0,target=0,count=0,world=0,boost=0,paused=false,mute=false,parts=[],items=[],held={},timer=0,ac,next=0,beat=0
let between=false,pick=0,names=['Bop','Cassidy','Jane','Spencer','Naomi','Milo','Asher','Candice']
function tone(m,len,g=.05,type='sine',when=ac?.currentTime,to=0){if(!ac||mute||paused)return;let o=ac.createOscillator(),a=ac.createGain();o.type=type;o.frequency.value=440*2**((m-69)/12);if(to){o.frequency.setValueAtTime(o.frequency.value,when);o.frequency.exponentialRampToValueAtTime(to,when+len)}a.gain.setValueAtTime(.0001,when);a.gain.linearRampToValueAtTime(g,when+.009);a.gain.exponentialRampToValueAtTime(.0001,when+len);o.connect(a);a.connect(ac.destination);o.start(when);o.stop(when+len)}
function burst(X,T,n=10){for(let i=0;i<n;i++)parts.push([X,T,Math.random()*460-230,-Math.random()*420,.83,[Y,W,'#ff7083','#67ffdb'][i%4]])}
function sound(){try{if(!ac&&window.AudioContext)ac=new AudioContext()}catch{};if(ac?.state=='suspended')ac.resume()}
const pics=['valley','night','cliffs','team','guard','dragon'].map(n=>{let i=new Image;i.src=n+'.png';return i})
const A='#55f6ea',B='#081225',gold='#ffbf24',abs=Math.abs,cl=(z,l,r)=>Math.min(r,Math.max(l,z))
const titles=['Emerald Valley','Crystal Caverns','Ironworks','Turbo City','Outer Orbit'],routes=['The Viaduct','Ravine Run','Prism Drop','Echo Chamber','Steamline','The Foundry','Slipstream','Neon Circuit','Moonwalk','Solar Flare']
function txt(s,X,T,size,color=W,align='center',slant=false){c.textAlign=align;c.textBaseline='middle';c.font=(slant?'italic ':'')+'900 '+size+'px system-ui,sans-serif';c.fillStyle=color;c.fillText(s,X,T)}
function bg(i,k,X=0,T=0,w=1152,H=648){
let im=pics[i<3?0:1],sh=im.height/(i<3?3:2),sw=Math.min(im.width,(sh-5)*w/H*1.08)
c.drawImage(im,(im.width-sw)*k,sh*(i<3?i:i-3)+3,sw,sh-6,X,T,w,H)}
function original(i,X,T,r,angle=0){
let im=pics[3],sw=im.width/4,sh=im.height/2
at(X,T,1,angle);c.drawImage(im,i%4*sw,Math.floor(i/4)*sh,sw,sh,-r*1.18,-r*1.18,r*2.36,r*2.36);end()}
function gem(X,T,r){
at(X,T,r/20,.08*S(time*4));let p=[0,-23,17,-5,0,23,-17,-5];poly(p,'#ff9409','#743413',5);poly([0,-23,17,-5,0,0,-17,-5],Y);poly([-17,-5,0,0,0,23],'#ffbe0c');poly([0,-23,-17,-5,-4,-9],W);poly([0,0,17,-5,0,23],'#ff7600');line([-14,-5,0,-20,14,-5,0,20,-14,-5],'#fff79c',2);end()}
function pill(X,T,w,s,on=false){box(X-w/2,T-31,w,62,16,on?Y:'#081225ef',on?'#fffbb2':'#6882a6',3);txt(s,X,T,24,on?B:W)}
function bot(X,T,r){
at(X,T+3*S(time*6),r/40);let metal=grad(-40,38,'#a6cde2','#405274','#12192d','#414868')
for(let j of [-1,1]){line([j*24,-14,j*45,-35],B,9);oval(j*44,-34,6,6,'#ff5336');oval(j*38,9,10,19,metal,B,4)}
oval(0,0,39,37,metal,B,5);box(-33,-16,66,31,13,'#120e22','#8898b1',3)
for(let j of [-1,1])line([j*23,-7,j*8,4],'#ff392d',8)
for(let j=-1;j<=1;j++)line([j*8,21,j*8,28],B,4);end()}
function terrain(o){
let {a,b,T,U,type}=o,w=b-a
if(b<cam-20||a>cam+1180)return
if(type!='rock'){
for(let j of [a,b]){let t=floorAt(j);box(j-9,t-76,18,173,4,'#78422c',B,4);box(j-11,t-70,22,13,2,'#ebbc73')}
for(let j=a;j<b;j+=24){let t=floorAt(j),u=floorAt(Math.min(j+24,b));line([j,t-59,j+24,u-59],'#613c29',7);line([j,t-61,j+24,u-61],'#f6cd80',2);if((j-a)%72==0)line([j,t-60,j,t],'#744a33',5);poly([j,t,j+24,u,j+24,u+28,j,t+28],grad(t,t+28,'#f7d891','#a45a2e','#542b25'),'#391f1e',3);oval(j+9,t+9,3,3,B)}
return}
let im=pics[2],row=Math.min(world,3),H=im.height/4
c.save();c.translate(a,T);c.transform(1,(U-T)/w,0,1,0,0);c.beginPath();c.rect(0,-4,w+1,460);c.clip();c.fillStyle='#0a101b';c.fillRect(0,0,w+1,460)
for(let j=0;j<w;j+=904)c.drawImage(im,0,H*row+4,im.width,H-14,j,-4,905,273)
end()}
const bosses=['Mossjaw','Vesper','Boiler Jack','Nitro','Eclipse'],tracks=['Canopy Run','Blue Refraction','Piston Parade','Night Ignition','Saturn Return','Overdrive','Slipstream'],colors=[A,'#ff92ce'],moves=['Blazing dash','Double jump','Bubble shield','Gem magnet','Time warp','Super bounce','Shock blast','Power charge','Dragon fire','Star flight','Phase shift'],hats=['Classic','Gold crown','Winged helm','Pirate','Turbo cap','Halo']
names.push('Ember','Nova','Jet')
let duo=false,easy=true,crew=[8,1],gear=[0,0],sel=0,P=[],keys=[{},{}],touch={},pads=[],done=0,closet=0,best=[],stage=0,cam=0,tiles=[],gaps=[],ledges=[],loops=[],foes=[],finish,gateX,gate,crate,unsealed,prize,phase,clock,enemy,shots,track,loot,bonus,activeSong=-1,player=new Audio(),ready=false,buttons=[],hint='',hintT=0
player.loop=true;player.volume=.55
try{let s=JSON.parse(localStorage.bop3);if(s)({done,closet,gear,crew,easy,best}=s)}catch{}
function save(){try{localStorage.bop3=JSON.stringify({done,closet,gear,crew,easy,best})}catch{}}
function song(n){if(activeSong!=n){activeSong=n;player.src=n+'.mp3'}player.muted=mute;if(!paused)player.play().catch(()=>{})}
function say(s){hint=s;hintT=1.8}
function guard(i,X,T,r,rot=0){at(X,T,1,rot);c.drawImage(pics[4],(i%3)*512,Math.floor(i/3)*512,512,512,-r,-r,2*r,2*r);end()}
function dress(i,X,T,r,t=0,g=0){
at(X,T,r/50,t);if(i<8)original(i,0,0,48);else if(i==8)c.drawImage(pics[5],-58,-58,116,116);else guard(i==9?5:3,0,0,56)
if(g==1){poly([-28,-38,-34,-69,-14,-55,0,-78,14,-55,34,-69,28,-38],Y,'#8c471a',5);oval(0,-52,6,8,'#f12c5a')}
if(g==2){for(let j of [-1,1])poly([j*15,-36,j*62,-64,j*52,-46,j*59,-45,j*34,-28],W,'#2975cc',5);box(-40,-44,80,12,6,A)}
if(g==3){poly([-48,-36,-57,-64,-28,-56,0,-78,28,-56,57,-64,48,-36],B,gold,4);txt('X',0,-52,29)}
if(g==4){oval(-4,-43,41,22,'#e72b4b',B,4);box(-38,-47,99,13,6,Y,B,3);txt('R',-5,-55,18)}
if(g==5){oval(0,-68,36,11,'transparent',Y,8);oval(0,-68,36,11,'transparent',W,3)}
end()}
const unlocked=()=>9+(done>=2)+(done>=5)
function button(X,T,w,s,on,cb){pill(X,T,w,s,on);buttons.push([X-w/2,T-36,w,72,cb])}
function area(X,T,w,H,cb){buttons.push([X,T,w,H,cb])}
function menu(){
bg(world,.35+.25*S(time*.18));box(0,0,1152,648,0,grad(0,648,'#03132c88','#09152c44','#051128ed'))
let go=()=>input(0,'a'),back=()=>input(0,'b')
if(mode==0){
let g=c.createLinearGradient(0,0,970,0);g.addColorStop(0,'#030d24ee');g.addColorStop(1,'#07163400');box(0,0,1152,648,0,g)
at(81,120,1,-.06);txt('D E S M O N D    +    C O L E',10,-32,21,A,'left')
for(let [s,T,color] of [['BOP',53,W],['RUSH',174,Y]]){txt(s,4,T+9,147,B,'left',true);txt(s,0,T,147,color,'left',true)}txt('III',460,174,88,A,'left',true);end()
for(let j=0;j<5;j++)line([535-j*33,384+j*28,841,205+j*26],[A,W,Y,'#ff6835','#da174c'][j],9+j*4)
dress(crew[0],duo?755:846,duo?195:236+12*S(time*3),duo?119:164,-.13,gear[0]);if(duo)dress(crew[1],930,320,102,.16,gear[1])
button(210,456,254,'SOLO',!duo,()=>{duo=false;go()});button(495,456,266,'2 PLAYERS',duo,()=>{duo=true;go()});button(817,456,260,easy?'ASSIST ON':'ASSIST OFF',false,back)
button(565,558,264,device=='pad'?'MENU  BOSSES':device=='touch'?'BOSS RUSH':'R  BOSS RUSH',false,()=>input(0,'rush'))
button(868,558,270,'X   SKY LOOP',false,()=>input(0,'x'))
txt(device=='keyboard'?'LEFT / RIGHT    MODE     |     ENTER    START     |     ESC    ASSIST':device=='pad'?'LEFT / RIGHT    MODE     |     A    START     |     B    ASSIST':'Tap a mode to play',576,608,17)
}else if(mode==3){
box(0,0,1152,648,0,'#050e2777');txt('P'+(sel+1)+'    /    SELECT RIDER',576,70,40,colors[sel],'center',true)
for(let i=0;i<11;i++){let X=(i<6?126:216)+i%6*180,T=187+Math.floor(i/6)*159,b=i==crew[sel],locked=i>=unlocked()
box(X-82,T-74,164,146,19,b?Y:'#071325ea',b?W:'#6882a6',3)
c.globalAlpha=locked?.35:1;dress(i,X,T-13,47,0,b?gear[sel]:0);c.globalAlpha=1
txt(locked?(i==9?'WIN 2 WORLDS':'WIN ALL FIVE'):names[i],X,T+51,locked?15:20,b?B:W)
area(X-82,T-74,164,146,()=>{if(!locked)crew[sel]=i})}
txt(moves[crew[sel]].toUpperCase()+'    -    '+hats[gear[sel]],576,460,26,A)
button(189,526,205,'BACK',false,back);button(493,526,323,'X   COSTUME',false,()=>input(sel,'x'));button(852,526,300,'READY    ',true,go)
txt(device=='keyboard'?(duo?'P1: ARROWS / SPACE / X      P2: A D / W / F      ENTER: READY':'ARROWS OR A / D    MOVE      SPACE    JUMP      X    POWER      ENTER    READY'):'Choose a rider and select READY',576,601,18)
}else if(mode==4){
txt('WORLD SELECT',576,87,48,W,'center',true)
for(let i=0;i<5;i++){let X=158+i*209;box(X-95,177,190,199,15,B,i==world?Y:'#566e92',i==world?10:3);bg(i,.53,X-90,183,180,135);guard(i,X,244,65);txt(i<=done?titles[i]:'LOCKED',X,347,19,i==world?Y:W)
area(X-95,177,190,199,()=>{if(i<=done)world=i})}
txt(missions[world]+'   /   '+(best[world]||0)+' GEMS   /   '+hats[world+1]+(closet>>world&1?' OK':''),576,429,21)
button(303,515,248,'RIDERS',false,back);button(717,515,445,'PLAY   '+titles[world],true,go);txt(device=='keyboard'?'LEFT / RIGHT    WORLD     |     ENTER    PLAY     |     ESC    BACK':'Choose a world and select PLAY',576,597,19)
}else{
box(0,0,1152,648,0,'#030e28aa');P.forEach((p,i)=>dress(p.id,576+(duo?(i?105:-105):0),157+9*S(time*4+i),83,0,p.g))
txt(rush?bosses[world]+' defeated':world==3?(enemy.first?'NITRO BEATEN - 1ST':'NITRO BEATEN'):'WORLD CLEAR',576,299,54,Y,'center',true);txt(Math.floor(elapsed/60)+':'+String(Math.floor(elapsed%60)).padStart(2,'0')+(rush?'    /    BOSS '+(world+1)+' OF 5':'    /    '+task+' '+goals[world]+'    /    '+count+' gems'),576,363,26)
txt(bonus||'New route complete',576,422,23,A)
button(345,514,290,rush?'TITLE':device=='keyboard'?'ESC   RIDERS':'B   RIDERS',false,back);button(765,514,395,rush?(world==4?'FINISH':'NEXT BOSS'):world==4?'WORLD SELECT':'NEXT WORLD   ',true,go)}
}
function intro(){
let t=timer,u=cl(t/5,0,1),zoom=1.08+.13*u
at(576,324,zoom);bg(world,.12+.74*u,-576,-324);end()
box(0,0,1152,648,0,grad(0,648,'#0207179a','#08132922','#050b20dc'))
for(let i=0;i<40;i++){let X=1300-((i*167+t*(140+i*6))%1480);line([X,i*71%610,X+12,i*71%610-4],i%2?A:Y,2)}
let z=cl((t-1.3)/1,0,1);guard(world,1350-505*(1-(1-z)**3),300+18*S(t*3),164+20*z,.08*S(t*6))
for(let i of [0,1])if(!i||duo)dress(crew[i],-125+cl(t*.82,0,1)*(375+i*127)+42*u,425-105*abs(S(t*3+i))*Math.max(0,1-u),55,t<1.3?t*5:0,gear[i])
let X=75-620*(1-cl(t*1.6,0,1))**3
box(X-20,125,590,164,18,'#060d26d9');txt('0'+(world+1)+'    /    '+tracks[world].toUpperCase(),X,161,22,A,'left');txt(titles[world].toUpperCase(),X,213,48,W,'left',true)
if(t>1.8)txt(missions[world].toUpperCase(),X,263,23,Y,'left')
for(let T of [0,580])box(0,T,1152,68,0,'#030618')
txt('A / ENTER    SKIP',1070,613,18,W,'right');area(0,0,1152,648,()=>input(0,'a'))
}
function floorAt(z){let o=tiles.find(o=>z>=o.a&&z<=o.b);if(!o)return 485;return o.T+(o.U-o.T)*(z-o.a)/(o.b-o.a)+(o.type=='lift'?42*S(time*2)*S(pi*(z-o.a)/(o.b-o.a)):0)}
let rush=false
function rushStart(){start();rush=true;mode=1;arena()}
function start(){rush=false;
stage=world*2;mode=5;timer=clock=track=cam=count=gate=hintT=0;phase='run';paused=unsealed=false;bonus='';parts=[];shots=[];tiles=[];gaps=[];items=[];ledges=[];foes=[];loops=[]
keys=[{},{}];P=crew.slice(0,duo?2:1).map((id,i)=>({id,i,g:gear[i],x:190-i*95,y:433,vx:0,vy:0,ang:0,cp:135,grace:0,queue:0,cd:0,power:0,boost:0,inv:0,stun:0,loop:null,gnd:false,lane:duo?(i?1:-1):0,target:duo?(i?1:-1):0,air:0,av:0}))
layout()















song(world);save()}
function gain(o,X,T){o.got=true;count++;burst(X,T,6);tone([74,78,81,86,90][count%5],.16,.05)}
function skill(p){
if(p.cd>0||p.loop||phase=='race')return
p.cd=4;p.power=[.56,1,3,3,2.5,1,.45,1.25,1.1,1.25,2.5][p.id]
if([0,7,10].includes(p.id)){p.boost=p.power;p.vx=860;p.inv=p.power}
if([1,5,9].includes(p.id)){p.vy=p.id==5?-920:-635;p.gnd=false}
if(p.id==2){p.inv=3;for(let mate of P)mate.inv=3}
if(p.id==7&&phase=="run"&&!unsealed&&abs(crate-p.x)<510){crate=gateX-180;unsealed=true;burst(crate-cam,430,25)}
if(p.id==10){p.vx=0;p.boost=0;p.inv=2.5;shots=[];p.queue=.16}
if(p.id==8){
p.inv=1.1;shots=shots.filter(o=>abs(o.X-p.x)>550)

for(let f of foes)if(!f.dead&&abs(f.base-p.x)<550){f.dead=true;burst(f.base-cam,420,21)}
tone(43,.5,.11,'sawtooth',undefined,87)}
if(p.id==6){for(let f of foes)if(!f.dead&&abs(f.base-p.x)<440){f.dead=true;burst(f.base-cam,400,12)}shots=[];}
tone(56,.45,.13,'triangle',undefined,1100);burst(p.x-cam,p.y,18)}
function pickup(p){
for(let o of items)if(!o.got&&Math.hypot(p.x-o.X,p.y-o.T)<((p.magnetUntil>elapsed||p.id==3&&p.power>0)?345:easy?77:54))gain(o,o.X-cam,o.T)
if(!prize.got&&Math.hypot(prize.x-p.x,prize.y-p.y)<92){prize.got=true;closet|=1<<world;p.g=gear[p.i]=world+1;save();say(hats[world+1]+' acquired!');burst(p.x-cam,p.y,32);tone(84,.6,.15)}
}
function hit(p){if(p.inv>0)return;p.vx=easy?-100:-330;p.vy=-350;p.stun=easy?.13:.35;p.inv=1.16;p.gnd=false;tone(43,.2,.1,'triangle',undefined,85)}
function run(p,dt){
let K=keys[p.i],move=Number(!!K.r)-Number(!!K.l),old=p.x,Y0=p.y
if(p.tap>0){p.tap-=dt;if(!move)move=p.step}
for(let k of ['stun','boost','inv','cd','power','grace','queue'])p[k]-=dt
if(p.loop){let u=p.loop;u.t+=dt;let r=cl(u.t/1.19,0,1),theta=2*pi*r-.27*S(2*pi*r)
p.x=u.x+140*S(theta);p.y=313+140*C(theta);p.ang=theta*5;pickup(p)
if(r>=1){p.loop=null;p.x=u.x+5;p.y=453;p.vx=790;p.boost=.65;p.gnd=true;burst(p.x-cam,435,12)}
return}
if(p.gnd)p.grace=.13
if(p.stun<=0){p.vx+=move*dt*(p.gnd?1670:1080)
if(p.gnd)p.vx+=(floorAt(p.x+4)-floorAt(p.x-4))*95*dt
if(!move&&p.boost<=0)p.vx*=Math.exp(-dt*(p.gnd?8:1.3))
p.vx=cl(p.vx,-450,p.boost>0?890:465)}
if(p.queue>0&&p.grace>0){p.vy=world==4?-595:-744;p.queue=p.grace=0;p.gnd=false;tone(56,.21,.07,'triangle',undefined,740)}
p.x+=p.vx*dt
if(phase=='run'){
p.x=cl(p.x,50,finish)
for(let u of loops){
if(old<u-234&&p.x>=u-234){p.vx=840;p.boost=.58;tone(42,.7,.12,'triangle',undefined,850)}
if(old<u&&p.x>=u){p.loop={x:u,t:0};p.y=453;p.vy=0;p.gnd=false;return}}
if(!unsealed){
if(old<=crate-62&&p.x>crate-62&&(easy||p.y>378)){crate=Math.min(gateX-180,p.x+62);p.x=crate-62
if(crate>=gateX-181){unsealed=true;burst(crate-cam,461,34);tone(64,.43,.15,'triangle',undefined,890)}}
if(p.x>gateX-48){p.x=gateX-48;p.vx=0}}
special(p,old,dt)
}else p.x=cl(p.x,anchor-268,easy?Math.max(anchor+140,enemy.x+12):anchor+752)
let F=floorAt(p.x)-32
for(let [a,b] of gaps){
if(easy&&p.gnd&&old<a-26&&p.x>=a-26){p.vy=-660;p.gnd=false}
if(p.x>a&&p.x<b){if(easy&&p.y>F-8&&p.vy>=0){p.vy=-580;p.gnd=false}F=980}}
for(let [a,b,T] of ledges)if(p.x>a-9&&p.x<b+9&&Y0<=T-30&&p.vy>=0)F=T-32
p.vy+=(world==4?950:1740)*dt
if(p.id==10&&p.power>0&&F==980)F=floorAt(p.x)-32;
if(p.id==9&&p.power>0&&p.vy>0)p.vy=Math.min(p.vy,22)
p.y+=p.vy*dt;if(p.y<92){p.y=92;p.vy=Math.max(0,p.vy)}
if(p.y>=F&&Y0<=F+32||p.gnd&&p.vy>=0&&F-p.y<12){p.y=F;p.vy=0;p.gnd=true}else p.gnd=false
if(p.y>700){let last=gaps.filter(o=>o[0]<p.x).at(-1);p.x=last?last[0]-275:p.cp;p.y=floorAt(p.x)-60;p.vx=p.vy=0;p.gnd=false;return}
p.ang+=(p.x-old)/34
for(let f of foes){let X=f.base+48*S(time*2),T=floorAt(X)-30
if(!f.dead&&Math.hypot(p.x-X,p.y-T)<63){if(easy||p.power>0||p.vy>0&&p.y<T-12){f.dead=true;p.vy=-465;p.gnd=false;gain(f,X-cam,T)}else hit(p)}}
pickup(p)}
function arena(){
 phase='boss';clock=cam=hintT=0;shots=[]
 enemy={first:track>=rival,max:easy?6:8,hp:easy?6:8,mark:0,pad:421,round:-1,x:800,y:300,hit:false}
 if(world==1)runItems=items;track=0;loopStarts=[];traffic=[];items=[]
 for(let p of P)Object.assign(p,{x:410-p.i*105,y:438,air:0,av:0,ang:0,cd:0,inv:0,stun:0,target:0,lane:0,loop:null})
 song(5);tone(34,1,.14,'triangle',undefined,220)
}
function roadBoss(){return world==3||world==4&&enemy.hp<=enemy.max-2&&enemy.hp>2}
function attack(p){
 let b=enemy
 if(clock<3||p.stun>0||p.air>0||b.hp<=0)return
 p.av=790;tone(62,.2,.08,'triangle',undefined,970)
 if(!b.open||b.hit)return
 if(!easy&&(roadBoss()?abs(p.lane-b.mark)>.55:abs(p.x-b.pad)>110))return
 b.hit=true;b.actor=p;b.launch=clock;b.from=roadBoss()?576+p.lane*220:p.x
}
function fight(dt){
 let b=enemy;clock+=dt
 if(b.hp==0){
 if(clock>b.out+1.45){if(rush){mode=2;timer=0;bonus=world==4?'All five bosses beaten!':'Up next   /   '+bosses[world+1]}else if(world==1){midDone=true;returnRun(midFight+945);say('Vesper down! Find the exit')}else complete()}
 return}
 let t=Math.max(0,clock-3),n=Math.floor(t/5.4),u=t%5.4,d=roadBoss()
 if(n!=b.round){b.round=n;b.hit=false;b.mark=[0,1,-1,0,-1,1][n%6];b.pad=(world==0?610:421)+b.mark*145;b.warn=P[n%P.length].x}
 b.open=clock>=3&&u>=(easy?1.95:2.5)&&u<4.91;b.u=u
 if(d)track+=dt*1570
 b.x=d?576+170*b.mark+34*S(clock*3):world==0?163+90*S(u*1.15):850+76*S(clock*2)
 b.y=d?247+22*S(clock*4):world==1?250+65*C(clock*3):365-90*Math.max(0,S(u*3))**2
 let drop=(world+n)%2
 b.ax=d?576+b.mark*220:drop?b.warn:world==0?195+450*u:837-436*u
 b.ay=d?254+126*u:drop?118+206*u:445
 for(let p of P){
 let k=keys[p.i],dir=Number(!!k.r)-Number(!!k.l)
 p.stun-=dt;p.cd-=dt;p.inv-=dt
 p.x=cl(p.x+dir*dt*405,world==0?342:126,world==0?997:678)
 if(easy&&u>1){
 if(d)p.target=b.mark
 else if(world==1||world==2)p.x+=(b.pad+p.i*55-p.x)*dt*10}
 p.lane+=(p.target-p.lane)*dt*10
 p.av-=dt*1750;p.air=Math.max(0,p.air+p.av*dt);if(!p.air)p.av=0
 p.y=438-p.air;p.ang+=dt*(p.air?8:world==0?5:dir*4)
 if(clock>3&&u<1.86&&p.inv<=0&&Math.hypot(b.ax-(d?576+p.lane*220:p.x),b.ay-p.y)<61){
 p.stun=easy?.12:.55;p.inv=1;burst(b.ax,b.ay,9);if(!easy){p.x+=75;p.target=0}}
 }
 if(b.launch!=null&&clock-b.launch>(world==2?.92:.44)){
 if(world==2){burst(b.pad,448,24);b.actor.av=510}
 if(world==1)b.actor.av=400
 if(world==0)b.actor.x=Math.min(965,b.actor.x+95)
 b.launch=null;b.hp--;b.flash=clock;burst(b.x,b.y,38);tone(49,.45,.14,'triangle',undefined,110)
 if(!b.hp)b.out=clock
 }
}
function duel(){
 let b=enemy,d=roadBoss(),u=b.u||0,hue=[Y,'#cd90ff','#ff994e',A,'#ffc948'][world]
 if(d)highway()
 else{
 bg(world,.5+.46*S(clock*(world==0?.58:.1)))
 box(0,0,1152,648,0,'#06142b44')
 if(world==0){for(let j=0;j<12;j++){let x=j*116-clock*332%116,y=471+Math.pow(Math.max(0,305-x)/17,2);terrain({a:x,b:x+115,T:y,U:y,type:'rock'})}}
 else terrain({a:0,b:1152,T:471,U:471,type:'rock'})
 for(let p of P){oval(p.x,468,32,7,B);dress(p.id,p.x,p.y,34,p.ang,p.g);if(duo)tag(p,p.x,p.y-55)}
 }
 let x=d?576+b.mark*220:b.pad
 if(clock>=3&&b.hp){
 if(!b.hit){oval(x,474,85,14,b.open?'#66fff599':'#070e2e99',b.open?A:W,4)
 if(world==1)gem(x,425+20*S(clock*6),32)
 if(world==2)box(x-43,446,86,24,6,hue,B,4)
 if(b.open)line([x-20,390,x,370,x+20,390],A,7)}
 if(u<1.86){oval(b.ax,b.ay,26,26,'#ff384d',W,4);gem(b.ax,b.ay,15)}
 }
 let size=(world==0?151:d?94:119)*(b.hp?1:Math.max(0,1-clock+b.out))
 if(size){
 at(b.x,b.y,1,clock*.6)
 for(let j=0;j<(world==2?b.hp:3);j++){let a=j*2*pi/(world==2?b.hp:3);at(C(a)*size,S(a)*size,1,a);box(-7,-28,14,56,6,b.open?hue:A,B,2);end()}end()
 if(clock-b.flash<.2)c.globalAlpha=.45
 guard(world,b.x,b.y,size,.1*S(clock*6));c.globalAlpha=1}
 if(b.launch!=null){let k=cl((clock-b.launch-(world==2?.61:0))/(world==2?.31:.44),0,1),X=b.from+(b.x-b.from)*k,T=434+(b.y-434)*k-150*S(k*pi)
 if(world==2)line([b.from,445,X,445,X,T],Y,9)
 else if(world==1){line([X-26,T+35,X,T],A,8);gem(X,T,36)}
 else if(d){line([b.from,434,X,T],hue,10);oval(X,T,19,19,W,A,4)}
 else {oval(X,T,23,23,hue,W,4);gem(X,T,15)}}
 if(clock<3){
 let f=Math.min(1,clock*2,(3-clock)*2)
 box(0,0,1152,648,0,'#040d23ce');box(0,0,1152,72*f,0,B);box(0,648-72*f,1152,72,0,B)
 guard(world,300-(1-f)*520,320,176+clock*10,.11*S(4*clock))
 txt('BOSS   /   0'+(world+1),767,235,24,hue);txt(bosses[world].toUpperCase(),767,307,52,W,'center',true)
 txt(['OUTRUN THE COLLAPSE','BOUNCE THE CRYSTALS','BREAK THE ARMOR','NEON INTERCEPT','ORBITAL SHOWDOWN'][world],767,378,24,hue)}
}
function complete(){let prior=unlocked();done=Math.max(done,world+1);count+=task*10;best[world]=Math.max(count,best[world]||0);save();mode=2;timer=0
bonus=[prize.got?hats[world+1]+' collected':'Badge missed - replay for '+hats[world+1],unlocked()>prior?names[unlocked()-1]+' unlocked':''].filter(Boolean).join('     +     ')
for(let i=0;i<6;i++){burst(115+i*184,225,28);if(ac)tone([67,71,74,79,83,86][i],.65,.12,'triangle',ac.currentTime+i*.11)}}
function tick(dt){
time+=dt;timer+=dt;hintT-=dt
for(let p of parts){p[0]+=p[2]*dt;p[1]+=p[3]*dt;p[3]+=680*dt;p[4]-=dt}parts=parts.filter(p=>p[4]>0)
if(mode==5&&timer>5){mode=1;timer=0;if(world==3)song(6)}
if(mode!=1)return
elapsed+=dt;if(phase=='boss'){fight(dt);return}if(phase=="race"){race(dt);return}
gate=cl(gate+(unsealed?dt*3:0),0,1)
for(let p of P)run(p,dt)
let lead=P.reduce((a,b)=>a.x>b.x?a:b)
if(duo){for(let p of P)if(lead.x-p.x>680&&!p.loop&&!lead.loop){Object.assign(p,{x:lead.x-65,y:lead.y-63,vy:0,vx:lead.vx,inv:1,gnd:false});burst(p.x-cam,p.y,9)}}
let center=duo?(P[0].x+P[1].x)/2:lead.x
cam+=cl(dt*7,0,1)*(cl(center-(duo?480:382)+lead.vx*.08,0,finish-315)-cam)
let i=sections.reduce((n,o,j)=>lead.x>=o.x?j:n,-1)
if(i>chapter){chapter=i;say(sections[i].name)}
if(!midDone&&world==1&&lead.x>=midFight){arena();return}
if(!midDone&&(world==0||world==4)&&i>=4){midDone=true;beginRace(sections[4].x+120,25400,[5200]);return}
if(lead.x>=finish){if(world!=1)arena();else complete()}}
function scene(){
bg(world,.07+.86*cl(cam/finish,0,1));box(0,0,1152,648,0,grad(0,648,'#0a203940','#143d6112','#07123499'))
for(let i=0;i<42;i++){let X=((i*127-cam*.38+time*18)%1250+1250)%1250;oval(X,(i*131+24*S(time+i))%600,2,2,'#fffbb7ab')}
at(-cam,0)
c.save();c.beginPath();c.rect(-400,0,finish+900,700)
for(let [a,b] of gaps)c.rect(a,0,b-a,700)
c.clip('evenodd');for(let o of tiles)terrain(o);end()
for(let [a,b] of gaps){if(a>cam+1270||b<cam-60)continue
at(a-64,floorAt(a-64)-38);box(-30,-28,60,56,10,B,Y,3);line([-13,5,0,-9,13,5],Y,6);end()
for(let j=0;j<4;j++)line([a+10,615+j*9+4*S(time*5+j),b-10,615+j*9+4*C(time*4+j)],j%2?A:W,3)}
for(let [a,b,t] of ledges)if(b>=cam&&a<cam+1160){box(a,t,b-a,36,8,B);c.drawImage(pics[2],0,Math.min(world,3)*pics[2].height/4+5,370,75,a,t,b-a,32);line([a,t,b,t],Y,3)}
for(let u of loops){
if(u<cam-260||u>cam+1410)continue
for(let [r,color,w] of [[184,B,20],[182,'#486788',10],[175,A,5],[195,Y,3]])oval(u,313,r,r,'transparent',color,w)
for(let j=0;j<32;j++){let a=j*pi/16;line([u+179*S(a),313+179*C(a),u+193*S(a),313+193*C(a)],j%2?W:Y,4)}
for(let j=0;j<3;j++)line([u-290+32*j,446,u-274+32*j,461,u-290+32*j,476],Y,9)}
features();if(world==2){box(gateX-228,473,98,13,5,unsealed?A:'#ff4840',B,3)
box(crate-33,419,66,66,4,grad(419,485,'#ffc678','#854628'),'#4a251c',5)
for(let j of [-1,1])line([crate-27,452+j*26,crate+27,452-j*26],'#ffe0a5',7)
if(gate<1){for(let i=-1;i<2;i++)box(gateX+i*22,80,19,405*(1-gate),5,grad(80,485,'#202840','#8694a8','#242540'),B,3)
box(gateX-530,263,360,51,13,B);txt(P.some(p=>p.x>crate)?'   BACK TO THE BOX':'PUSH THE BOX    ',gateX-350,288,22,Y)}}
if(!prize.got){oval(prize.x,prize.y,36+4*S(time*5),36+4*S(time*5),B,Y,7);dress(0,prize.x,prize.y+5,21,0,world+1)}
for(let f of foes)if(!f.dead){let X=f.base+48*S(time*2);bot(X,floorAt(X)-30,28)}
for(let o of items)if(!o.got&&o.X>cam-40&&o.X<cam+1200)gem(o.X,o.T+6*S(time*4+o.X),16)
for(let p of P){
let X=p.x,T=p.y
if(p.id==8&&p.power>0){let dir=phase=='boss'&&enemy.x<X?-1:1
for(let j=30;j>0;j--){let k=(j/30+time*1.7)%1,r=26*(1-k)+5;oval(X+dir*(32+455*k),T-45*k+S(37*k+time*7)*14,r*1.6,r,k>.64?'#fc3545bb':k>.28?'#ff8720ee':'#ffed63')}}
if(!p.loop)oval(X,floorAt(X)-3,32,7,'#08112577')
if(p.boost>0)for(let j=-1;j<2;j++)line([X-138+25*j,T+j*11,X,T+j*11],[A,Y,W][j+1],6)
if(p.power>0||p.inv>0){let r=47+4*S(time*12);oval(X,T,r,r,'#44eeff55',p.id==2?A:Y,4)}
dress(p.id,X,T,33,p.loop||!p.gnd||p.boost>0?p.ang:.17*S(p.ang),p.g)
if(duo)tag(p,X,T-64)
}end()}
function tag(p,X,T){box(X-23,T-14,46,28,8,colors[p.i]);txt('P'+(p.i+1),X,T,18,B)}
let props=[],sections=[],task=0,total=0,runItems=[],rideEnd=0,loopStarts=[],resumeX=0,midFight=0,midDone=false,elapsed=0,lap=0,traffic=[],rival=0,boostTime=0,chapter=-1,anchor=0,medals=0
const missions=['Rescue the hatchlings','Tune the crystal towers','Restart the generators','Race Nitro through three sectors','Light the orbital beacons']
const goals=['rescued','tuned','online','gates','lit']
const accents=['#7dff95','#67f4ff','#ffc14b','#ff5ce7','#dfabff']
const maps=[
[['Riverbank','hjbw'],['Fern Falls','wjjh'],['Cloud Garden','bhjs'],['Canopy Run','hlwb'],['Nest Ridge','jwhj'],['Twin Falls','wbjl'],['Sunlit Cliffs','hhwj'],['Home Tree','jbwh']],
[['Echo Steps','ckbc'],['Glass Lake','bkck'],['Prism Vault','cksc'],['Bat Roost','kbbc'],['Deep Chasm','kkcb'],['Blue Lanterns','cckb'],['Resonance','bkck'],['Daybreak','cbjc']],
[['Intake','emeh'],['Conveyors','mmeo'],['Loading Bay','eqme'],['Steam Tunnels','mesm'],['Smelter','eome'],['Pressure Line','meml'],['Exhaust','omme'],['Escape','lmme']],
[],
[['Moonrise','gogk'],['Satellite Belt','kgog'],['Comet Field','ggko'],['Star Ladder','gksg'],['Solar Winds','oggl'],['Meteor Shower','gogo'],['Dark Side','kkgo'],['Event Horizon','gkog'],['Eclipse','kgog']]
]
function layout(){
props=[];sections=[];task=total=elapsed=midFight=anchor=medals=0;chapter=-1;midDone=false;gateX=Infinity;crate=Infinity;unsealed=world!=2
prize={x:-900,y:0,got:false}
let a=-100,T=485,n=0
function add(w,U=T,type='rock'){tiles.push({a,b:a+w,T,U,type});a+=w;T=U}
function prop(type,X,extra={}){props.push({type,X,...extra})}
add(880)
for(let [i,[name,pattern]] of maps[world].entries()){
sections.push({x:a-450,name})
for(let k of pattern){
let z=a,j=(n++*193+i*73)%207
if(k=='h'){add(360+j,340+j*.42);add(210+j);add(410+j,485);foes.push({base:a+120});add(260)}
if(k=='j'){prop('spring',a+230);add(410);ledges.push([a,a+410,262],[a+470,a+770,355]);add(960)}
if(k=='b'){add(330+j,394,'wood');add(320+j,394,'lift');add(440+j,485,'wood')}
if(k=='w'){add(320,537);add(400+j,537);prop('wind',a-238);add(400,370);add(370,485,'wood')}
if(k=='l'){add(440);loops.push(a);add(560);add(420,370);add(450,485)}
if(k=='q'){add(200);crate=a+130;gateX=a+820;add(1030)}
if(k=='o'){add(380,447);gaps.push([a,a+130+j*.2]);add(535+j,447);add(420,485)}
if(k=='s'){ledges.push([a+155,a+420,378],[a+460,a+785,285]);prize={x:a+604,y:222,got:false};add(1170)}
if(k=='c'){add(395,400);add(350+j,365,'lift');add(320,485);add(420);foes.push({base:a-211})}
if(k=='k'){ledges.push([a+220,a+475,374],[a+510,a+790,271],[a+849,a+1150,366]);add(1420)}
if(k=='m'){prop('belt',a+210);add(1250+j);add(340,381);add(420,485)}
if(k=='e'){add(360,453);prop('steam',a+178);prop('steam',a+610);add(940+j);add(370,485)}
if(k=='g'){add(370,400);prop('meteor',a+155);add(580+j,532);add(460,485);prop('moon',a-250)}
if(k=='j'||k=='k'||k=='s')for(let [u,v,t] of ledges)if(u>=z)for(let m=u+35;m<v;m+=73)items.push({X:m,T:t-46})
}
add(400)
prop('goal',a,{id:++total});add(490)
if(world==1&&i==3){midFight=a+320;add(1610)}
}
finish=a+560;add(1900)
for(let j=345;j<finish;j+=128){
if(loops.some(u=>abs(j-u)<225))continue
let arc=props.find(o=>o.type=='spring'&&j>o.X&&j<o.X+514)
items.push({X:j,T:arc?420-225*S(pi*(j-arc.X)/514):floorAt(j)-57-98*Math.max(0,S(j*.008+world))})}
for(let u of loops)for(let j=1;j<12;j++)items.push({X:u+140*S(j*pi/6),T:313+140*C(j*pi/6)})
if(world==3)beginRace(0,168000,[8600,64500,81900,137500])
}
function activate(o,p){
o.got=true;task++;burst(o.X-cam,410,22);tone(76,.44,.11,'triangle',undefined,1300)
if(world==1)for(let m of P)m.magnetUntil=elapsed+6
if(world==2||world==4)for(let m of P)m.inv=5
if(world==0)p.cd=0
say(task+' / '+total+' '+goals[world]);p.cp=o.X
}
function special(p,old,dt){
for(let o of props){
let dx=p.x-o.X
if(abs(dx)>1300)continue
let F=floorAt(o.X)
if(o.type=='goal'&&!o.got){
if(world==0&&abs(dx)<90&&p.y>308)activate(o,p)
if(world==1&&abs(dx)<125&&(p.y<390||p.power>0))activate(o,p)
if(world==2&&abs(dx)<133&&(p.power>0||p.y<398))activate(o,p)
if(world==4&&abs(dx)<128&&p.y<375)activate(o,p)
if(easy&&!o.got&&dx>=0&&old<o.X)activate(o,p)
}
if(o.type=='spring'&&old<o.X&&dx>=0&&p.y>360){p.vy=-973;p.gnd=false;tone(55,.27,.11,'triangle',undefined,980)}
if(o.type=='wind'&&abs(dx)<141&&p.y>235){p.vy=Math.min(p.vy,-450);p.gnd=false}
if(o.type=='belt'&&dx>0&&dx<800&&p.gnd){p.vx=Math.max(p.vx,762);p.boost=.52}
if(o.type=='steam'&&abs(dx)<42&&S(time*3+o.X)>.24&&p.y>F-117){if(easy){p.vy=-692;p.gnd=false}else hit(p)}
if(o.type=='meteor'&&Math.hypot(dx,p.y-((time*295+o.X)%670))<59)hit(p)
if(o.type=='moon'&&old<o.X&&dx>=0){p.vy=-660;p.gnd=false}
}
}
function features(){
let color=accents[world]
for(let o of props){let X=o.X,T=floorAt(X)
if(X<cam-850||X>cam+1210)continue
at(X,T)
if(o.type=='goal'){
let y=world==0?-60:-147
if(world!=0){box(-15,-148,30,148,7,B,color,3);box(-60,-16,120,20,6,B,color,3)}
if(!o.got){
oval(0,y,54+4*S(time*4),54+4*S(time*4),'#07102cbb',color,5)
if(world==0){guard(5,0,y+7*S(time*5),49);for(let i=-1;i<=1;i++)line([i*31,-96,i*31,-21],'#dda550',6)}
if(world==1){gem(0,y,28);for(let j of [-1,1])line([j*34,y-13,j*34,y+13],A,5)}
if(world==2)poly([3,-182,-23,-140,-4,-140,-10,-114,23,-155,6,-155],Y)
if(world==4){oval(0,y,26,26,color);at(0,y,1,.5);oval(0,0,43,10,'transparent',Y,5);end()}
box(-107,y-102,214,38,10,B);txt(['RESCUE','JUMP TO TUNE','JUMP OR POWER','','JUMP TO LIGHT'][world],0,y-83,17,color)
}else{oval(0,y,32,32,color);line([-16,y, -4,y+11,16,y-14],B,7)}
}
if(o.type=='belt'){box(0,-7,800,40,5,B,color,4);for(let j=0;j<10;j++){let u=(80*j+time*240)%768;line([u,1,u+14,13,u,25],Y,6)}}
if(o.type=='steam'||o.type=='wind'||o.type=='spring'||o.type=='moon'){
let up=o.type!='steam'||S(time*3+X)>.24
box(-60,-16,120,26,7,B,up?color:'#ee5337',5)
for(let j=-1;j<=1;j++){let y=-25-(up?(time*126+j*32)%100:0)
line([j*32-11,y,j*32,y-11,j*32+11,y],up?color:'#ff682a',6)}
}
if(o.type=='meteor'){let y=(time*295+X)%670-T;line([0,y-104,0,y],'#ff8e4677',22);oval(0,y,29,29,'#982949',Y,6);gem(0,y,15)}
end()}
if(phase=='run'&&finish-cam<1300){at(finish,485);for(let j of [-1,1])line([j*68,0,j*68,-235],B,12);box(-100,-246,200,54,9,B,color,5);txt(world==4?'ECLIPSE':'FINISH',0,-218,26,Y);end()}
}

const radius=2040,circ=2*pi*radius
function ringAt(s){return loopStarts.find(z=>s>=z&&s<z+circ)}
function angleAt(s){let z=ringAt(s);return z===undefined?0:(s-z)/radius}
function frameAt(s){
let back=0,turn=0,height=0
for(let z of loopStarts){
if(s<z)break
if(s>=z+circ){back+=circ;continue}
turn=(s-z)/radius;back+=s-z-radius*S(turn);height=radius*(1-C(turn));break}
return [s-back,height,turn]}
function beginRace(to,len,rings){
resumeX=to;rideEnd=len;loopStarts=rings;phase='race';track=clock=boostTime=0;rival=0;lap=0
runItems=items;items=[];traffic=[]
for(let j=0;j*228<len-900;j++){
let z=900+j*228,l=Math.round(S(Math.floor(j/5)*1.86+world))
items.push({z,l,high:j%9==5})
if(j%13==8)traffic.push({z,l,kind:'gate'})
if(j%17==10)traffic.push({z,l:-l,kind:'barrier'})}
if(world==3&&!practice){total=traffic.filter(o=>o.kind=='gate').length;traffic.push({z:45500,l:0,kind:'badge'})}
for(let p of P)Object.assign(p,{air:0,av:0,target:duo?(p.i?1:-1):0,lane:duo?(p.i?1:-1):0})
song(6)}
function practiceRun(){
start();mode=1;timer=5;beginRace(0,19000,[2600])}
function returnRun(z){
items=runItems;phase='run';cam=Math.max(0,z-392);shots=[]
for(let p of P)Object.assign(p,{x:z-p.i*94,y:417,loop:null,vx:310,vy:0,gnd:false,cp:z,inv:1,stun:0})
song(world)}
function race(dt){
let old=track;clock+=dt;boostTime-=dt
let speed=ringAt(track)!=null?2320:1170+world*65+160*S(track/2130)+lap*160
track+=dt*(speed+(boostTime>0?390:0))
if(world==3&&!practice){
let sector=Math.floor(track/56000)
if(sector>lap&&sector<3){lap=sector;say(['','Sector 2 - Double loop','Final sprint'][lap]);song(lap==1?3:6)}
rival+=dt*(ringAt(rival)!=null?2320:1440+lap*160+(easy?-85:30))}
for(let z of loopStarts){
if(old<z&&track>=z)tone(42,1.8,.09,'triangle',undefined,995)
if(old<z+circ/2&&track>=z+circ/2){tone(86,.42,.12);burst(576,130,15)}}
for(let p of P){
p.lane+=(p.target-p.lane)*dt*10;p.av-=dt*1600;p.air+=dt*p.av;if(p.air<=0)p.air=p.av=0
let X=576+p.lane*220
for(let o of items)if(!o.got&&abs(o.z-track)<106&&abs(p.lane-o.l)<.58&&(!o.high||p.air>60))gain(o,X,447-p.air)
for(let o of traffic)if(!o.got&&abs(o.z-track)<88&&abs(p.lane-o.l)<.56){
if(o.kind=='badge'){prize.got=true;gear[p.i]=p.g=world+1;closet|=1<<world;save();say('Turbo cap collected')}
else if(o.kind=='gate'){boostTime=1.9;if(world==3)task++;tone(60,.32,.1,'triangle',undefined,1320)}
else if(p.air<52){boostTime=-1;tone(48,.2,.12);if(!easy)rival+=215}
else count+=3
o.got=true;burst(X,418,9)}}
if(track<rideEnd)return
if(practice){mode=0;practice=false;world=0;player.pause();activeSong=-1;return}
if(resumeX)returnRun(resumeX);else arena()}
function highway(){
let [z0,h0,theta]=frameAt(track),cs=C(theta),sn=S(theta),up=cs<0,fade=cl(abs(cs)*1.65,0,1)
let color=world==3?'#140f3b':world==4?'#150c37':'#093963'
box(0,0,1152,648,0,grad(0,648,color,'#185999',color))
for(let i=0;i<55;i++){let y=(i*177+track*.24)%680;line([i*67%1152,y,i*67%1152,y+9],'#c2eaff77',2)}
at(576,324+sn*510,1,up?pi:0);c.globalAlpha=fade;bg(world,.5+.39*S(track/3010),-576,-324);end()
box(0,0,1152,648,0,grad(0,648,'#11213216','#17194425','#040a1d'))
let curve=s=>320*S(s/990+stage)+125*S(s/591),base=curve(track)
function proj(X,Y,d){
let [Z,H,a]=frameAt(track+d)
let dz=Z-z0-Y*S(a),dy=H-h0+Y*C(a),f=dz*cs+dy*sn,lift=dy*cs-dz*sn
let scale=650/(650+f)
return [576+(X+curve(track+d)-base)*scale,211+(301-lift)*scale,scale]}
function face(a,b,d,e,color){poly([a[0],a[1],b[0],b[1],d[0],d[1],e[0],e[1]],color,color,1.2)}
let far=5450
for(let z of loopStarts)if(track>=z-3300&&track<z+circ)far=Math.min(far,2900+Math.max(0,z-track))
let palette=[['#132d3a','#1a3b45'],['#1c1644','#262654'],['#362632','#463441'],['#171336','#25204c'],['#231444','#302258']][world]
if(world==3&&lap)palette=lap==1?['#05384b','#095366']:['#4e1648','#67204c']
for(let i=Math.floor(far/80);i>=-5;i--){
let z=i*80-track%80,k=i+Math.floor(track/80),Z=z+80
for(let j of [-1,1]){
face(proj(j*365,0,z),proj(j*365,0,Z),proj(j*365,52,Z),proj(j*365,52,z),k%4<2?accents[world]:'#3363b1')
if(k%7==0){let [X,T,s]=proj(j*395,0,z),[u,t]=proj(j*395,308,z);line([X,T,u,t],B,17*s);line([X,T,u,t],A,6*s)
if(k%21==0){let [r,v]=proj(0,380,z);line([u,t,r,v],'#193767',19*s);line([u,t,r,v],Y,6*s)}}}
face(proj(-365,0,z),proj(365,0,z),proj(365,0,Z),proj(-365,0,Z),palette[abs(k)%2])
for(let j of [-1,1])for(let X of (k%4<2?[110,334]:[334]))face(proj(j*X,0,z),proj(j*(X+8),0,z),proj(j*(X+8),0,Z),proj(j*X,0,Z),X==110?'#a3bfd7':'#ff459c')
}
for(let i=items.length-1;i>=0;i--){let o=items[i],z=o.z-track;if(o.got||z< -110||z>far-110)continue;let [X,T,s]=proj(o.l*220,o.high?164:48,z);gem(X,T,31*s)}
for(let o of traffic){let z=o.z-track;if(o.got||z< -120||z>far-110)continue;let [X,T,s]=proj(o.l*220,0,z);at(X,T,s)
if(o.kind=='gate'){oval(0,-91,91,98,'#3affde25',A,12);line([-38,-45,0,-80,38,-45],A,10)}
else if(o.kind=='badge'){oval(0,-83,69,69,B,Y,6);dress(0,0,-76,46,0,4)}
else{box(-81,-51,162,53,9,'#f53846',B,5);for(let j=-1;j<=1;j++)line([j*47-14,-9,j*47+14,-43],W,8)}
end()}
if(phase=="race"&&world==3&&!practice&&rival-track>50&&rival-track<far){let [x,y,r]=proj(220*S(rival*.002),102,rival-track);guard(3,x,y,67*r)}
for(let p of P){let X=576+p.lane*220+(duo?(p.i?43:-43):0),T=452-p.air+(duo?(p.i?28:-28):0);oval(X,T+p.air+51,54,12,'#070b27aa');dress(p.id,X,T,duo?48:60,(p.target-p.lane)*.5,p.g);if(duo)tag(p,X,T-80)}
if(theta||loopStarts.some(z=>z-track>0&&z-track<1900)){
box(466,105,220,40,13,B);txt(theta?Math.round(theta*180/pi)+' DEG  /  360':'LOOP AHEAD',576,125,18,Y)}
}























































let practice=false,testPad=false,lastButton=['',''],padNames=['','']
function input(i,k){
sound();if(k=='m'){mute=!mute;player.muted=mute;return}
if(testPad){if(k=='p'||k=='b')testPad=false;return}
if(mode==0&&(k=='rush'||(device=='pad'&&k=='p'))){world=0;practice=false;rushStart();return}
if(mode==0&&k=='p'){testPad=true;return}
let step=k=='l'?-1:k=='r'?1:0
if(mode==0){if(k=='x'){practice=true;practiceRun();return}if(step)duo=step>0;if(k=='b')easy=!easy;if(k=='a'){sel=0;mode=3;song(world)}}
else if(mode==3){
if(step)crew[sel]=(crew[sel]+step+unlocked())%unlocked()
if(k=='x'){let g=gear[sel];do{g=(g+1)%6}while(g&&!(closet>>(g-1)&1));gear[sel]=g;if(!closet)say('Find the gold badge above the ledges')}
if(k=='b'){if(sel)sel=0;else mode=0}
if(k=='a'){save();if(duo&&!sel)sel=1;else mode=4}}
else if(mode==4){world=cl(world+step,0,Math.min(4,done));if(k=='a'){practice=false;start();}if(k=='b'){mode=3;sel=0}}
else if(mode==5){if(k=='a'){mode=1;timer=0;if(world==3)song(6)}}
else if(mode==2&&rush){
 if(k=='b'||(k=='a'&&timer>.45&&world==4)){rush=false;mode=world=0;song(0)}
 else if(k=='a'&&timer>.45){world++;rushStart()}}
else if(mode==2){if(k=='b'){mode=3;sel=0}else if(k=='a'&&timer>.45){if(world<4){world++;start()}else mode=4}}
else if(mode==1){
if(paused){if(k=='b'){mode=practice||rush?0:4;if(rush)world=0;rush=practice=false;paused=false;song(world)}else if(k=='a'||k=='p'){paused=false;song(activeSong)}return}
if(k=='p'||k=='b'){paused=true;player.pause();return}
let p=P[i];if(!p)return
if(phase=='boss'){
 if(step){p.target=cl(p.target+step,-1,1);p.x+=step*30}
 if(k=='a'||k=='x')attack(p)
 return}
if(phase=='race'){p.target=cl(p.target+step,-1,1);if(k=='a'&&!p.air)p.av=690}
else if(k=='a')p.queue=.16;else if(step&&!p.loop&&p.stun<=0){p.tap=.09;p.step=step;p.vx=step*Math.max(165,p.vx*step)}else if(k=='x')skill(p)
return}
tone(step?70:76,.15,.07,'triangle')}
function key(i,k,on){let prev=keys[i][k];keys[i][k]=on;if(on&&!prev){lastButton[i]=({l:'LEFT',r:'RIGHT',a:'A   JUMP',x:'X   POWER',m:'Y   AUDIO',p:'MENU',b:'B'})[k];input(i,k)}}
function nativePad(i,k,on,stadia){if(on)device="pad";padNames[i]=stadia?'Stadia':'Android pad';key(i,k,on)}
function drop(i){keys[i]={};padNames[i]='';pads[i]=null;if(mode==1)sleep()}
function pad(){
if(location.pathname.includes('android_asset'))return
let list;try{list=Array.from(navigator.getGamepads()).filter(Boolean)}catch{return}
for(let i=0;i<2;i++)if(pads[i]&&!list.some(p=>p.index==pads[i].id))drop(i)
for(let p of list){
let b=j=>!!p.buttons[j]?.pressed,z={l:b(14)||p.axes[0]<-.48,r:b(15)||p.axes[0]>.48,a:b(0)||b(12),x:b(2)||b(4)||b(5),b:b(1),p:b(9)||b(8),m:b(3)}
let i=pads.findIndex(q=>q?.id==p.index)
if(i<0){if(!Object.values(z).some(Boolean))continue;i=!pads[0]?0:!pads[1]?1:-1;if(i<0)continue;pads[i]={id:p.index};padNames[i]=/stadia/i.test(p.id)?'Stadia':'Gamepad '+(i+1)}
for(let k in z)if(!!pads[i][k]!=z[k]){pads[i][k]=z[k];if(z[k])device="pad";key(i,k,z[k])}
}}
let keyboard={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'a',Enter:'a',Space:'a',KeyX:'x',KeyC:'x',KeyR:'rush',KeyP:'p',KeyM:'m',Escape:'b',ArrowDown:'b',KeyA:'l',KeyD:'r',KeyW:'a',KeyF:'x'}
let device=location.pathname.includes('android_asset')?'pad':'keyboard'
const physical=new Map()
const legacy={13:'Enter',27:'Escape',32:'Space',37:'ArrowLeft',38:'ArrowUp',39:'ArrowRight',40:'ArrowDown'}
function kb(e,on){
 if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return
 let raw=e.key||'',fallback=raw==' '?'Space':raw.length==1?'Key'+raw.toUpperCase():raw
 let code=keyboard[e.code]?e.code:keyboard[fallback]?fallback:legacy[e.keyCode]||'Key'+String.fromCharCode(e.keyCode||0)
 let k=keyboard[code];if(!k)return
 e.preventDefault();e.stopPropagation();device='keyboard'
 if(on){
 if(physical.has(code))return
 let i=duo&&/^Key[ADWF]$/.test(code)?1:0
 physical.set(code,[i,k]);padNames[i]='Keyboard';key(i,k,true)
 }else{
 let pair=physical.get(code);physical.delete(code)
 if(pair&&!Array.from(physical.values()).some(([i,k])=>pair[0]==i&&pair[1]==k))key(...pair,false)
 }}
window.addEventListener?.('keydown',e=>kb(e,true),true)
window.addEventListener?.('keyup',e=>kb(e,false),true)
cv.focus?.({preventScroll:true})
cv.onpointerdown=e=>{
cv.focus?.({preventScroll:true});if(e.pointerType=='touch')device='touch'
e.preventDefault();cv.setPointerCapture(e.pointerId);let b=cv.getBoundingClientRect(),X=(e.clientX-b.left)*1152/b.width,T=(e.clientY-b.top)*648/b.height
for(let j=buttons.length-1;j>=0;j--){let [a,z,w,h,cb]=buttons[j];if(X>=a&&X<a+w&&T>=z&&T<z+h){sound();cb();return}}
if(mode==1&&!paused&&e.pointerType=="touch"){let i=duo&&X>576?1:0,X0=X-i*576,k=duo?X0<147?'l':X0<285?'r':X0<417?'x':'a':X<180?'l':X<360?'r':X>780&&X<948?'x':'a'
touch[e.pointerId]=[i,k];key(i,k,true)}}
function release(e){let p=touch[e.pointerId];if(p){delete touch[e.pointerId];key(...p,false)}}
cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=release
function sleep(){physical.clear();if(mode==1)paused=true;keys=[{},{}];touch={};player.pause();ac?.suspend()}
onblur=sleep;document.onvisibilitychange=()=>{if(document.hidden)sleep()}
function hud(){
box(44,31,149,58,16,B);gem(80,61,17);txt(count,145,61,28)
box(265,31,615,58,15,'#06142be9')
let boss=phase=='boss',r=boss?enemy.hp/enemy.max:phase=='race'?track/rideEnd:Math.max(...P.map(p=>p.x))/finish
let title=boss?bosses[world]+'   /   '+(!enemy.hp?'VICTORY':enemy.hit?'DIRECT HIT':clock<3?'BOSS BATTLE':enemy.open?['JUMP TO COUNTER','JUMP TO BOUNCE','JUMP TO SMASH','JUMP TO FIRE','JUMP TO STRIKE'][world]:easy?'GET READY':roadBoss()?'STEER TO THE RING':'MOVE TO THE RING'):phase=='race'?(practice?'SKY LOOP':world==3?'SECTOR '+(lap+1)+' / 3   -   '+(track>rival?'LEADING':'CHASE NITRO')+'   -   '+task+' GATES':'SKY RUN    /    '+titles[world]):titles[world]+'    /    '+task+' OF '+total+' '+goals[world].toUpperCase()
txt(title,575,52,19)
box(289,70,565,7,4,'#43516a');box(289,70,565*cl(r,0,1),7,4,boss?'#ff6273':A)
if(boss){
for(let j=0;j<enemy.max;j++)box(290+j*564/enemy.max,68,564/enemy.max-4,14,4,j<enemy.hp?'#ff4565':'#393d60')
if(enemy.open&&!enemy.hit&&enemy.hp){box(426,105,300,55,18,A);txt(device=='keyboard'?'SPACE   JUMP!':device=='touch'?'JUMP!':'A   JUMP!',576,132,27,B)}}
if(device=='touch')button(953,60,90,'II',false,()=>input(0,'p'))
for(let p of P){
let X=p.i*576
if(phase=='run'){box(55+X,106,242,36,12,B);txt('P'+(p.i+1)+'   '+moves[p.id]+(p.cd>0?'   '+Math.ceil(p.cd):'   OK'),176+X,124,18,colors[p.i])}
if(device=='touch'){
for(let [j,k] of ['l','r','x','a'].entries()){
if(k=='x'&&phase=='race')continue
let U=X+(duo?[87,214,353,484]:[108,246,880,1033])[j]
oval(U,555,51,51,keys[p.i][k]?'#fff':'#05142ac9',colors[p.i],4);let ink=keys[p.i][k]?B:W;if(j==2)txt('X',U,555,31,ink);else{at(U,555,1,j==0?pi:j==3?-pi/2:0);line([-9,-16,9,0,-9,16],ink,8);end()}}
}}
if(paused){box(0,0,1152,648,0,'#02091dd6');txt('PAUSED',576,216,64,W,'center',true);button(576,322,340,device=='keyboard'?'ENTER   RESUME':'A   RESUME',true,()=>input(0,'a'));button(576,425,340,rush?'TITLE':device=='keyboard'?'ESC   WORLD SELECT':'B   WORLD SELECT',false,()=>input(0,'b'))}}
function draw(){
buttons=[]
if(mode==1){if(phase=='boss')duel();else if(phase=='race')highway();else scene();hud()}
else if(mode==5)intro();else menu()
if(mode==0)button(260,558,257,'P   INPUT CHECK',false,()=>testPad=true)
if(mode!=5&&(mode!=1||device=='touch'))button(1055,60,96,mute?'OFF':'SFX',false,()=>input(0,'m'))
if(hintT>0){box(359,164,434,48,15,B);txt(hint,576,188,21,Y)}
for(let [X,T,u,v,l,a] of parts){at(X,T,l,time*7+X);box(-5,-9,10,18,2,a);end()}
if(testPad){buttons=[];box(0,0,1152,648,0,'#061126f7');txt('INPUT CHECK',576,98,48,W,'center',true)
for(let i of [0,1]){let X=310+i*532;box(X-232,172,464,224,22,B,colors[i],4);txt('P'+(i+1)+'   '+(padNames[i]||'Press a button'),X,220,28,colors[i]);txt(lastButton[i]||'-',X,282,28);txt(Object.keys(keys[i]).filter(k=>keys[i][k]).map(k=>k.toUpperCase()).join(' + ')||'Released',X,349,23,Y)}
txt(device=='keyboard'?'ARROWS OR A / D    MOVE     |     SPACE    JUMP     |     X    POWER':'Left stick / D-pad    |    A jumps    |    X or shoulder uses power',576,461,24);button(576,552,337,device=='keyboard'?'ESC    BACK':'B / MENU    BACK',true,()=>testPad=false)}
}
let last=0
function frame(t){let dt=Math.min(.07,(t-last)/1000);last=t;pad();if(!paused)while(dt>0){let s=Math.min(dt,.01);tick(s);dt-=s}draw();requestAnimationFrame(frame)}
box(0,0,1152,648,0,B);txt('BOP RUSH III   /   LOADING',576,324,43,Y)
Promise.all(pics.map(i=>i.decode())).then(()=>requestAnimationFrame(frame)).catch(()=>txt('Reload to retry',576,400,30))
