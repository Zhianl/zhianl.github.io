/* Pure game rules. No network or external assets. */
(function(root){
"use strict";
const rnd=n=>Math.floor(Math.random()*n);
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const clone=a=>JSON.parse(JSON.stringify(a));
const inside=(r,c,h,w=h)=>r>=0&&r<h&&c>=0&&c<w;
const grid=(h,w,v=0)=>Array.from({length:h},()=>Array(w).fill(v));
const dice=()=>1+rnd(6);
const dirs=[[1,0],[0,1],[1,1],[1,-1]];
function gomokuWin(b,r,c,p){return dirs.some(([dr,dc])=>{let len=1;for(let s of [-1,1])for(let i=1;inside(r+i*dr*s,c+i*dc*s,15)&&b[r+i*dr*s][c+i*dc*s]===p;i++)len++;return len>=5})}
function gomokuAI(b,p){let opts=[];for(let r=0;r<15;r++)for(let c=0;c<15;c++)if(!b[r][c]&&(Math.abs(r-7)+Math.abs(c-7)<3||[-2,-1,0,1,2].some(dr=>[-2,-1,0,1,2].some(dc=>inside(r+dr,c+dc,15)&&b[r+dr][c+dc])))){
function score(q){let val=0;for(let [dr,dc] of dirs){let len=1,open=0;for(let s of [-1,1]){let i=1;while(inside(r+i*dr*s,c+i*dc*s,15)&&b[r+i*dr*s][c+i*dc*s]===q){len++;i++}if(inside(r+i*dr*s,c+i*dc*s,15)&&!b[r+i*dr*s][c+i*dc*s])open++}if(len>=5)return 1e7;val+=([0,4,25,160,1800][len]||0)*(open===2?4:open===1?1:.04)}return val}
opts.push({r,c,s:score(p)*1.1+score(3-p)-.15*(Math.abs(r-7)+Math.abs(c-7))+Math.random()})}
return opts.sort((a,b)=>b.s-a.s)[0]||null}
const chessNames={r:"车",h:"马",e:"相",a:"仕",k:"帅",c:"炮",p:"兵",R:"車",H:"馬",E:"象",A:"士",K:"将",C:"砲",P:"卒"};
const side=p=>p?p===p.toLowerCase()?"red":"black":null;
function chessStart(){let b=grid(10,9,"");b[0]="RHEAKAEHR".split("");b[9]="rheakaehr".split("");b[2][1]=b[2][7]="C";b[7][1]=b[7][7]="c";for(let c=0;c<9;c+=2){b[3][c]="P";b[6][c]="p"}return b}
function chessPseudo(b,r,c,tr,tc){if(!inside(tr,tc,10,9)||(!b[r][c])||(r===tr&&c===tc)||side(b[r][c])===side(b[tr][tc]))return false;
const p=b[r][c],s=side(p),dr=tr-r,dc=tc-c,ar=Math.abs(dr),ac=Math.abs(dc),palace=tc>=3&&tc<=5&&(s==="red"?tr>=7:tr<=2),river=s==="red"?r<=4:r>=5,fwd=s==="red"?-1:1;
function between(){if(dr&&dc)return -1;let count=0,rr=r+Math.sign(dr),cc=c+Math.sign(dc);while(rr!==tr||cc!==tc){if(b[rr][cc])count++;rr+=Math.sign(dr);cc+=Math.sign(dc)}return count}
switch(p.toLowerCase()){
case "k":return (ar+ac===1&&palace)||(c===tc&&b[tr][tc].toLowerCase()==="k"&&between()===0);
case "a":return ar===1&&ac===1&&palace;
case "e":return ar===2&&ac===2&&(s==="red"?tr>=5:tr<=4)&&!b[r+dr/2][c+dc/2];
case "h":return ar===2&&ac===1?!b[r+Math.sign(dr)][c]:ar===1&&ac===2?!b[r][c+Math.sign(dc)]:false;
case "r":return between()===0;
case "c":return between()===(b[tr][tc]?1:0);
case "p":return dc===0&&dr===fwd||river&&dr===0&&ac===1;
default:return false}}
function chessCheck(b,s){let king=s==="red"?"k":"K",pos=null;for(let r=0;r<10;r++)for(let c=0;c<9;c++)if(b[r][c]===king)pos=[r,c];if(!pos)return true;for(let r=0;r<10;r++)for(let c=0;c<9;c++)if(b[r][c]&&side(b[r][c])!==s&&chessPseudo(b,r,c,...pos))return true;return false}
function chessMove(b,m){const a=b.map(row=>row.slice());a[m.tr][m.tc]=a[m.r][m.c];a[m.r][m.c]="";return a}
function chessLegal(b,r,c,tr,tc){return chessPseudo(b,r,c,tr,tc)&&!chessCheck(chessMove(b,{r,c,tr,tc}),side(b[r][c]))}
function chessMoves(b,s){let a=[];for(let r=0;r<10;r++)for(let c=0;c<9;c++)if(side(b[r][c])===s)for(let tr=0;tr<10;tr++)for(let tc=0;tc<9;tc++)if(chessLegal(b,r,c,tr,tc))a.push({r,c,tr,tc});return a}
const vals={k:10000,r:90,c:45,h:43,e:21,a:20,p:12};
function chessValue(b,s){let val=0;for(let r=0;r<10;r++)for(let c=0;c<9;c++){let p=b[r][c];if(p){let score=vals[p.toLowerCase()];if(p.toLowerCase()==="p"&&(side(p)==="red"?r<=4:r>=5))score+=9;score+=p.toLowerCase()==="k"?0:(4-Math.abs(c-4))*.6;val+=side(p)===s?score:-score}}return val}
function chessAI(b,s){let enemy=s==="red"?"black":"red",ms=chessMoves(b,s);let candidates=ms.map(m=>({m,a:chessMove(b,m),v:chessValue(chessMove(b,m),s)})).sort((x,y)=>y.v-x.v).slice(0,18);let best=null,high=-Infinity;for(let {m,a} of candidates){let reply=chessMoves(a,enemy),v=reply.length?Math.min(...reply.map(n=>chessValue(chessMove(a,n),s))):1e6;v+=(chessCheck(a,enemy)?2:0)+Math.random()*.15;if(v>high){high=v;best=m}}return best}
function sudokuCandidates(b,i){let r=Math.floor(i/9),c=i%9,seen=new Set();for(let x=0;x<9;x++){seen.add(b[r*9+x]);seen.add(b[x*9+c])}for(let rr=Math.floor(r/3)*3;rr<Math.floor(r/3)*3+3;rr++)for(let cc=Math.floor(c/3)*3;cc<Math.floor(c/3)*3+3;cc++)seen.add(b[rr*9+cc]);return [1,2,3,4,5,6,7,8,9].filter(v=>!seen.has(v))}
function sudokuCount(b,limit=2){let pos=-1,opts=null;for(let i=0;i<81;i++)if(!b[i]){let a=sudokuCandidates(b,i);if(!a.length)return 0;if(!opts||a.length<opts.length){pos=i;opts=a;if(a.length===1)break}}if(pos<0)return 1;let n=0;for(let v of opts){b[pos]=v;n+=sudokuCount(b,limit-n);b[pos]=0;if(n>=limit)return n}return n}
function sudokuGenerate(difficulty){let bands=shuffle([0,1,2]),stacks=shuffle([0,1,2]),rows=bands.flatMap(x=>shuffle([0,1,2]).map(y=>3*x+y)),cols=stacks.flatMap(x=>shuffle([0,1,2]).map(y=>3*x+y)),nums=shuffle([1,2,3,4,5,6,7,8,9]);let solution=rows.flatMap(r=>cols.map(c=>nums[(r*3+Math.floor(r/3)+c)%9]));let puzzle=solution.slice(),target={easy:43,medium:35,hard:28}[difficulty]||35,n=81;for(let i of shuffle(Array.from({length:81},(_,i)=>i))){if(n<=target)break;let old=puzzle[i];puzzle[i]=0;if(sudokuCount(puzzle.slice())===1)n--;else puzzle[i]=old}return {puzzle,solution}}
function slideLine(line){let a=line.filter(Boolean),out=[],score=0;for(let i=0;i<a.length;i++){if(a[i]===a[i+1]){out.push(a[i]*2);score+=a[i]*2;i++}else out.push(a[i])}while(out.length<4)out.push(0);return {line:out,score}}
function move2048(b,dir){let out=grid(4,4),score=0;for(let i=0;i<4;i++){let line=[];for(let j=0;j<4;j++)line.push(dir==="left"?b[i][j]:dir==="right"?b[i][3-j]:dir==="up"?b[j][i]:b[3-j][i]);let a=slideLine(line);score+=a.score;for(let j=0;j<4;j++){if(dir==="left")out[i][j]=a.line[j];if(dir==="right")out[i][3-j]=a.line[j];if(dir==="up")out[j][i]=a.line[j];if(dir==="down")out[3-j][i]=a.line[j]}}return {board:out,score,changed:JSON.stringify(out)!==JSON.stringify(b)}}
function spawn2048(b){let cells=[];for(let r=0;r<4;r++)for(let c=0;c<4;c++)if(!b[r][c])cells.push([r,c]);if(cells.length){let [r,c]=cells[rnd(cells.length)];b[r][c]=Math.random()<.9?2:4}return b}
function can2048(b){return ["left","right","up","down"].some(d=>move2048(b,d).changed)}
const flightStarts=[5,15,25,35],flightSafe=new Set(flightStarts);
function flightDestination(p,steps,d){if(steps===-1)return d===6?0:null;if(steps>=43)return null;let n=steps+d;if(n>43)return null;if(n<40){let global=(flightStarts[p]+n)%40;if(global%4===p&&n+4<40)n+=4}return n}
function flightCapture(p,n,pieces){if(n<0||n>=40)return [];let g=(flightStarts[p]+n)%40;if(flightSafe.has(g))return [];let a=[];pieces.forEach((row,q)=>{if(q!==p)row.forEach((pos,i)=>{if(pos>=0&&pos<40&&(flightStarts[q]+pos)%40===g)a.push([q,i])})});return a}
function ring(n){let a=[];for(let c=0;c<n;c++)a.push([0,c]);for(let r=1;r<n;r++)a.push([r,n-1]);for(let c=n-2;c>=0;c--)a.push([n-1,c]);for(let r=n-2;r>=1;r--)a.push([r,0]);return a}
const citySpaces=[
{type:"start",name:"起点"},{type:"land",name:"书香街",cost:120,rent:35},{type:"land",name:"花园路",cost:140,rent:40},{type:"event",name:"机会"},{type:"land",name:"星光巷",cost:160,rent:45},{type:"tax",name:"公共基金",cost:80},{type:"land",name:"湖畔广场",cost:200,rent:60},{type:"land",name:"林荫大道",cost:220,rent:65},{type:"event",name:"机会"},{type:"land",name:"云端商圈",cost:240,rent:70},{type:"land",name:"滨河新城",cost:260,rent:80},{type:"rest",name:"休憩站"},{type:"land",name:"创意园",cost:280,rent:85},{type:"land",name:"科技街",cost:300,rent:90},{type:"tax",name:"公共基金",cost:100},{type:"land",name:"美食街",cost:320,rent:100},{type:"event",name:"机会"},{type:"land",name:"艺术中心",cost:340,rent:105},{type:"land",name:"体育公园",cost:360,rent:115},{type:"rest",name:"休憩站"},{type:"land",name:"未来港",cost:380,rent:120},{type:"land",name:"智造园",cost:400,rent:130},{type:"event",name:"机会"},{type:"land",name:"中央广场",cost:420,rent:140}];
function cityNet(p,owners,id){return p.money+owners.reduce((sum,v,i)=>sum+(v===id?(citySpaces[i].cost||0):0),0)}
const E={rnd,shuffle,clone,grid,inside,dice,gomokuWin,gomokuAI,chessNames,side,chessStart,chessPseudo,chessCheck,chessMove,chessLegal,chessMoves,chessAI,sudokuCandidates,sudokuCount,sudokuGenerate,slideLine,move2048,spawn2048,can2048,flightStarts,flightSafe,flightDestination,flightCapture,ring,citySpaces,cityNet};
if(typeof module!=="undefined"&&module.exports)module.exports=E;else root.Engine=E;
})(typeof globalThis!=="undefined"?globalThis:this);
