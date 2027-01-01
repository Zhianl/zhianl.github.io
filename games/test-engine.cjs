const assert = require('node:assert/strict');
const E = require('./engine.js');
const chess = E.chessStart();
assert.equal(E.chessMoves(chess,'red').length,44);
assert(E.chessLegal(chess,9,1,7,2));
assert(!E.chessLegal(chess,9,1,8,3));
assert(E.chessLegal(chess,7,1,0,1));
assert(!E.chessLegal(chess,9,0,0,0));
const g = E.grid(15,15);
for(let c=3;c<=7;c++)g[5][c]=1;
assert(E.gomokuWin(g,5,6,1));
g[5][7]=0;
const defense=E.gomokuAI(g,2);
assert(defense.r===5&&[2,7].includes(defense.c));
for(const difficulty of ['easy','medium','hard']){
 for(let k=0;k<5;k++){
  const p=E.sudokuGenerate(difficulty);
  assert.equal(E.sudokuCount(p.puzzle.slice()),1);
  assert(p.solution.every((n,i)=>{const b=p.solution.slice();b[i]=0;return E.sudokuCandidates(b,i).includes(n)}));
 }
}
assert.deepEqual(E.slideLine([2,2,2,2]),{line:[4,4,0,0],score:8});
assert.deepEqual(E.slideLine([2,2,4,0]),{line:[4,4,0,0],score:4});
assert.equal(E.flightDestination(0,-1,6),0);
assert.equal(E.flightDestination(0,-1,5),null);
assert.equal(E.flightDestination(0,42,1),43);
assert.equal(E.flightDestination(0,42,2),null);
assert.equal(E.ring(7).length,24);
assert.equal(E.ring(11).length,40);
assert.equal(E.cityNet({money:100},[-1,0,0],0),360);
console.log('方寸游戏室：核心规则测试全部通过');
