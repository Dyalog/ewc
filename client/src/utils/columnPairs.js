// ⎕WC gives the Points (or Size) of a Rect, Text, Poly ... as columns: (ys)(xs). One value in a column
// stands for every row, as ('Points'(10 35 60)120) puts three lines of text at x=120. Return [x, y] pairs,
// n of them if n is given, extending a single value as ⎕WC does.
export const columnPairs = (cols, n) => {
  if (!cols) return cols;
  const ys = [].concat(cols[0]);
  const xs = [].concat(cols[1]);
  const len = n ?? Math.max(ys.length, xs.length);
  const at = (v, i) => (v.length === 1 ? v[0] : v[i]);
  return Array.from({ length: len }, (_, i) => [at(xs, i), at(ys, i)]);
};
