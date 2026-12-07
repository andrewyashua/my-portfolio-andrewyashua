import rig from './rig.json';

/**
 * Builds the nested joint DOM tree for Comic Andy inside `stageEl` from `rig.json`.
 * Returns direct element references (`joints`) so no bare global IDs are needed.
 *
 * @param {HTMLElement} stageEl
 * @param {string} [assetBase='/andy']
 */
export function buildRig(stageEl, assetBase = '/andy') {
  const joints = {};
  const parts = rig.parts;

  function appendNode(node, parentEl, parentPivot) {
    if (node.t === 'joint') {
      const el = document.createElement('div');
      el.className = 'andy-j';
      el.dataset.andyJoint = node.id;
      const dx = node.pivot[0] - parentPivot[0];
      const dy = node.pivot[1] - parentPivot[1];
      el.style.left = `${dx}px`;
      el.style.top = `${dy}px`;
      parentEl.appendChild(el);
      joints[node.id] = el;
      if (Array.isArray(node.children)) {
        for (const child of node.children) {
          appendNode(child, el, node.pivot);
        }
      }
      return;
    }

    if (node.t === 'img') {
      const part = parts[node.part];
      if (!part) return;
      const img = document.createElement('img');
      img.className = 'andy-p';
      img.alt = '';
      img.decoding = 'async';
      img.src = `${assetBase}/${part.file}`;
      const ox = node.pivot[0] - part.x;
      const oy = node.pivot[1] - part.y;
      img.style.left = `${part.x - node.pivot[0]}px`;
      img.style.top = `${part.y - node.pivot[1]}px`;
      img.style.transformOrigin = `${ox}px ${oy}px`;
      parentEl.appendChild(img);
      if (node.id) {
        joints[node.id] = img;
      }
      return;
    }

    if (node.t === 'eyes') {
      const wrap = document.createElement('div');
      // Namespace SVG IDs so they never collide with anything else on the page.
      const markup = rig.eyes.svgMarkup
        .replace(/class="eyes"/g, 'class="andy-eyes"')
        .replace(/id="clipL"/g, 'id="andy-clipL"')
        .replace(/id="clipR"/g, 'id="andy-clipR"')
        .replace(/id="irisGrad"/g, 'id="andy-irisGrad"')
        .replace(/url\(#clipL\)/g, 'url(#andy-clipL)')
        .replace(/url\(#clipR\)/g, 'url(#andy-clipR)')
        .replace(/url\(#irisGrad\)/g, 'url(#andy-irisGrad)')
        .replace(/id="irisL"/g, 'data-andy-eye="irisL"')
        .replace(/id="irisR"/g, 'data-andy-eye="irisR"')
        .replace(/id="lidL"/g, 'data-andy-eye="lidL"')
        .replace(/id="lidR"/g, 'data-andy-eye="lidR"');
      wrap.innerHTML = markup;
      const svg = wrap.firstElementChild;
      if (svg) {
        parentEl.appendChild(svg);
        joints.irisL = svg.querySelector('[data-andy-eye="irisL"]');
        joints.irisR = svg.querySelector('[data-andy-eye="irisR"]');
        joints.lidL = svg.querySelector('[data-andy-eye="lidL"]');
        joints.lidR = svg.querySelector('[data-andy-eye="lidR"]');
      }
    }
  }

  for (const node of rig.tree) {
    appendNode(node, stageEl, [0, 0]);
  }

  return joints;
}
