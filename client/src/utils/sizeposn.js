function boundingBox(id) {
  const el = document.getElementById(id + ".$CONTAINER") || document.getElementById(id);
  if (el === null) return null;
  return el.getBoundingClientRect();
}

function parentId(id) {
  const parts = id.split('.');
  if (parts.length === 1) return null;
  return parts.slice(0, -1).join('.');
}

// The height of the menu bar a Form draws inside itself (Form.jsx): ⎕WC's
// client area, which Size and Posn are measured in, starts below it
function menuBar(id) {
  const el = id === null ? null : document.getElementById(id);
  return Number(el?.dataset?.menubar || 0);
}

function posn(id) {
  const bb = boundingBox(id);
  if (bb === null) return null;
  const pid = parentId(id);
  if (pid === null) return [bb.y, bb.x];
  const pbb = boundingBox(pid);
  return [bb.y - pbb.y - 1 - menuBar(pid), bb.x - pbb.x - 1];
}

// As per boundingBox, but excludes the border
function size(id) {
  const el =
    document.getElementById(id + ".$CONTAINER") || document.getElementById(id);
  if (el === null) return null;
  // Not rendered (Visible 0): nothing to measure, so the caller keeps the Size it has
  if (el.getClientRects().length === 0) return null;
  return [el.clientHeight - menuBar(id), el.clientWidth];
}

export {size, posn};