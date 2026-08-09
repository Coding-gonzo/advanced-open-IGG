import type { Cell, Vec } from './types';

export const CELL_SIZE=20,COLS=80,ROWS=50;
const CELL_COUNT=COLS*ROWS;
export type BlockedCells=Set<number>;
export const toCell=(p:Vec):Cell=>({col:Math.max(0,Math.min(COLS-1,Math.floor(p.x/CELL_SIZE))),row:Math.max(0,Math.min(ROWS-1,Math.floor(p.y/CELL_SIZE)))});
export const toWorld=(c:Cell):Vec=>({x:c.col*CELL_SIZE+10,y:c.row*CELL_SIZE+10});
const index=(col:number,row:number)=>row*COLS+col;

export function obstacleCells(obstacles:Array<Vec&{radius:number}>):BlockedCells{
 const blocked:BlockedCells=new Set();
 for(const obstacle of obstacles){
  const radius=obstacle.radius+12,minCol=Math.max(0,Math.floor((obstacle.x-radius)/CELL_SIZE)),maxCol=Math.min(COLS-1,Math.floor((obstacle.x+radius)/CELL_SIZE)),minRow=Math.max(0,Math.floor((obstacle.y-radius)/CELL_SIZE)),maxRow=Math.min(ROWS-1,Math.floor((obstacle.y+radius)/CELL_SIZE));
  for(let row=minRow;row<=maxRow;row++)for(let col=minCol;col<=maxCol;col++)if(Math.hypot(col*CELL_SIZE+10-obstacle.x,row*CELL_SIZE+10-obstacle.y)<radius)blocked.add(index(col,row));
 }
 return blocked;
}

class MinHeap{
 private values:Array<{cell:number;priority:number}>=[];
 get length(){return this.values.length}
 push(cell:number,priority:number){const item={cell,priority};this.values.push(item);let i=this.values.length-1;while(i>0){const parent=(i-1)>>1;if(this.values[parent].priority<=priority)break;this.values[i]=this.values[parent];i=parent}this.values[i]=item}
 pop(){const root=this.values[0],last=this.values.pop()!;if(this.values.length){let i=0;while(true){const left=i*2+1;if(left>=this.values.length)break;const right=left+1,child=right<this.values.length&&this.values[right].priority<this.values[left].priority?right:left;if(this.values[child].priority>=last.priority)break;this.values[i]=this.values[child];i=child}this.values[i]=last}return root}
}

export function findPath(start:Vec,goal:Vec,blocked:BlockedCells):Vec[]{
 const startCell=toCell(start),goalCell=toCell(goal),startIndex=index(startCell.col,startCell.row),goalIndex=index(goalCell.col,goalCell.row);
 if(blocked.has(goalIndex))return[];
 const costs=new Float64Array(CELL_COUNT);costs.fill(Infinity);costs[startIndex]=0;
 const cameFrom=new Int32Array(CELL_COUNT);cameFrom.fill(-1);
 const closed=new Uint8Array(CELL_COUNT),open=new MinHeap();
 const heuristic=(col:number,row:number)=>{const dx=Math.abs(col-goalCell.col),dy=Math.abs(row-goalCell.row);return Math.max(dx,dy)+.414*Math.min(dx,dy)};
 open.push(startIndex,heuristic(startCell.col,startCell.row));
 const directions=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]] as const;
 while(open.length){const current=open.pop().cell;if(closed[current])continue;closed[current]=1;if(current===goalIndex){const path:number[]=[];for(let cell=current;cell!==startIndex;cell=cameFrom[cell]){if(cell<0)return[];path.push(cell)}return path.reverse().map(cell=>toWorld({col:cell%COLS,row:Math.floor(cell/COLS)}))}
  const col=current%COLS,row=Math.floor(current/COLS);
  for(const [dc,dr] of directions){const nc=col+dc,nr=row+dr;if(nc<0||nr<0||nc>=COLS||nr>=ROWS)continue;const next=index(nc,nr);if(blocked.has(next)||closed[next])continue;if(dc&&dr&&(blocked.has(index(col+dc,row))||blocked.has(index(col,row+dr))))continue;const nextCost=costs[current]+(dc&&dr?1.414:1);if(nextCost<costs[next]){costs[next]=nextCost;cameFrom[next]=current;open.push(next,nextCost+heuristic(nc,nr))}}
 }
 return[];
}
