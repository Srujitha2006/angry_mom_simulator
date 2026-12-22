/* =====================================================
   ANGRY MOM SIMULATOR - A* Grid Pathfinding for Mom AI
   ===================================================== */
window.AMS = window.AMS || {};

AMS.Nav = (function () {
  const G = AMS.CONFIG.GRID_SIZE;
  const COLS = Math.floor(AMS.CONFIG.WORLD_W / G);
  const ROWS = Math.floor(AMS.CONFIG.WORLD_H / G);
  const grid = new Uint8Array(COLS * ROWS);

  function build() {
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cx = c * G + G * 0.5;
        const cy = r * G + G * 0.5;
        // Keep a comfortable clearance inside the house
        const outOfBounds = cx < 110 || cx > 1470 || cy < 90 || cy > 950;
        grid[r * COLS + c] = (outOfBounds || AMS.World.pointBlocked(cx, cy, 13)) ? 1 : 0;
      }
    }
  }

  function isBlocked(c, r) {
    if (c < 0 || r < 0 || c >= COLS || r >= ROWS) return true;
    return grid[r * COLS + c] === 1;
  }

  function findNearestOpen(c, r) {
    if (!isBlocked(c, r)) return { c, r };
    for (let rad = 1; rad <= 5; rad++) {
      for (let dr = -rad; dr <= rad; dr++) {
        for (let dc = -rad; dc <= rad; dc++) {
          if (Math.abs(dr) !== rad && Math.abs(dc) !== rad) continue;
          if (!isBlocked(c + dc, r + dr)) return { c: c + dc, r: r + dr };
        }
      }
    }
    return { c, r };
  }

  function findPath(sx, sy, tx, ty) {
    const start = findNearestOpen(Math.floor(sx / G), Math.floor(sy / G));
    const goal = findNearestOpen(Math.floor(tx / G), Math.floor(ty / G));
    if (start.c === goal.c && start.r === goal.r) {
      return [{ x: tx, y: ty }];
    }

    const total = COLS * ROWS;
    const gScore = new Float32Array(total).fill(Infinity);
    const fScore = new Float32Array(total).fill(Infinity);
    const cameFrom = new Int32Array(total).fill(-1);
    const closed = new Uint8Array(total);
    const open = [];

    const startIdx = start.r * COLS + start.c;
    const goalIdx = goal.r * COLS + goal.c;
    gScore[startIdx] = 0;
    fScore[startIdx] = Math.hypot(goal.c - start.c, goal.r - start.r);
    open.push(startIdx);

    const dirs = [
      [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
      [1, 1, 1.414], [-1, 1, 1.414], [1, -1, 1.414], [-1, -1, 1.414]
    ];

    let found = false;
    let safety = 0;
    while (open.length > 0 && safety++ < 1400) {
      // Pick lowest fScore in open list
      let bestI = 0;
      let current = open[0];
      let bestF = fScore[current];
      for (let i = 1; i < open.length; i++) {
        const idx = open[i];
        if (fScore[idx] < bestF) {
          bestF = fScore[idx];
          current = idx;
          bestI = i;
        }
      }
      if (current === goalIdx) {
        found = true;
        break;
      }
      open.splice(bestI, 1);
      closed[current] = 1;

      const cr = Math.floor(current / COLS);
      const cc = current % COLS;

      for (let d = 0; d < dirs.length; d++) {
        const nc = cc + dirs[d][0];
        const nr = cr + dirs[d][1];
        if (isBlocked(nc, nr)) continue;
        // Prevent diagonal corner clipping
        if (dirs[d][0] !== 0 && dirs[d][1] !== 0) {
          if (isBlocked(cc + dirs[d][0], cr) || isBlocked(cc, cr + dirs[d][1])) continue;
        }
        const nIdx = nr * COLS + nc;
        if (closed[nIdx]) continue;
        const tentative = gScore[current] + dirs[d][2];
        if (tentative < gScore[nIdx]) {
          cameFrom[nIdx] = current;
          gScore[nIdx] = tentative;
          fScore[nIdx] = tentative + Math.hypot(goal.c - nc, goal.r - nr);
          if (open.indexOf(nIdx) === -1) open.push(nIdx);
        }
      }
    }

    if (!found) {
      return [{ x: tx, y: ty }];
    }

    const path = [];
    let cur = goalIdx;
    while (cur !== -1 && cur !== startIdx) {
      const r = Math.floor(cur / COLS);
      const c = cur % COLS;
      path.push({ x: c * G + G * 0.5, y: r * G + G * 0.5 });
      cur = cameFrom[cur];
    }
    path.reverse();
    if (path.length > 0) {
      path[path.length - 1] = { x: tx, y: ty };
    }
    return path;
  }

  build();

  return { build, findPath, isBlocked };
})();
