async function timeToRot(grid) {
  if (!Array.isArray(grid) || grid.length === 0) return 0;
  const rows = grid.length, cols = grid[0].length; const queue = []; let fresh = 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { if (grid[r][c] === 2) queue.push([r,c]); else if (grid[r][c] === 1) fresh++; }
  if (!fresh) return 0;
  let minutes = 0; const directions = [[1,0],[-1,0],[0,1],[0,-1]];
  while (queue.length && fresh) { const levelSize = queue.length; let changed = false; for (let i = 0; i < levelSize; i++) { const [r,c] = queue.shift(); for (const [dr,dc] of directions) { const nr=r+dr,nc=c+dc; if (nr>=0&&nr<rows&&nc>=0&&nc<cols&&grid[nr][nc]===1) { grid[nr][nc]=2; fresh--; changed=true; queue.push([nr,nc]); } } } if (changed) minutes++; await Promise.resolve(); }
  return fresh === 0 ? minutes : -1;
}
module.exports = timeToRot;
