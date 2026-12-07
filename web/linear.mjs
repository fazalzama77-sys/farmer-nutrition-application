// Two-phase simplex for max(c·x), A·x <= b, x >= 0.
export function maximize(a, b, c) {
  const m = b.length;
  const n = c.length;
  const rhs = n + 1;
  const epsilon = 1e-8;
  const basic = b.map((_, i) => n + i);
  const nonbasic = [...c.map((_, i) => i), -1];
  const t = a.map((row, i) => [...row, -1, b[i]]);
  t.push([...c.map(x => -x), 0, 0], [...c.map(() => 0), 1, 0]);

  function pivot(row, col) {
    const value = t[row][col];
    for (let i = 0; i < m + 2; i++) {
      if (i === row) continue;
      for (let j = 0; j <= rhs; j++) {
        if (j !== col) t[i][j] -= t[row][j] * t[i][col] / value;
      }
    }
    for (let j = 0; j <= rhs; j++) {
      if (j !== col) t[row][j] /= value;
    }
    for (let i = 0; i < m + 2; i++) {
      if (i !== row) t[i][col] /= -value;
    }
    t[row][col] = 1 / value;
    [basic[row], nonbasic[col]] = [nonbasic[col], basic[row]];
  }

  function run(phase) {
    const objective = phase === 1 ? m + 1 : m;
    for (let iteration = 0; iteration < 6000; iteration++) {
      let col = -1;
      // Bland's ordering makes tied and degenerate problems deterministic.
      for (let j = 0; j <= n; j++) {
        if ((phase === 2 && nonbasic[j] === -1) || t[objective][j] >= -epsilon) continue;
        if (col === -1 || nonbasic[j] < nonbasic[col]) col = j;
      }
      if (col < 0) return true;
      let row = -1;
      let bestRatio = Infinity;
      for (let i = 0; i < m; i++) {
        if (t[i][col] <= epsilon) continue;
        const ratio = t[i][rhs] / t[i][col];
        if (ratio < bestRatio - epsilon || (Math.abs(ratio - bestRatio) <= epsilon && basic[i] < basic[row])) {
          row = i;
          bestRatio = ratio;
        }
      }
      if (row < 0) return false;
      pivot(row, col);
    }
    return false;
  }

  const lowest = b.indexOf(Math.min(...b));
  if (t[lowest][rhs] < -epsilon) {
    pivot(lowest, n);
    if (!run(1) || Math.abs(t[m + 1][rhs]) > epsilon) return null;
    const row = basic.indexOf(-1);
    if (row >= 0) {
      const col = nonbasic.findIndex((_, j) => Math.abs(t[row][j]) > epsilon);
      if (col >= 0) pivot(row, col);
    }
  }
  if (!run(2)) return null;
  const x = c.map(() => 0);
  basic.forEach((variable, i) => {
    if (variable >= 0 && variable < n) x[variable] = Math.max(0, t[i][rhs]);
  });
  return x;
}
