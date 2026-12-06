/**
 * Creates all inline SVG/CSS props attached to Andy's joints (zero external images).
 */

function svgEl(markup) {
  const wrap = document.createElement('div');
  wrap.innerHTML = markup.trim();
  return wrap.firstElementChild;
}

export function createProps(J) {
  const props = {};

  const mkDiv = (cls, parent) => {
    const d = document.createElement('div');
    d.className = `andy-prop andy-prop-${cls}`;
    d.style.display = 'none';
    parent.appendChild(d);
    return d;
  };

  // Existing wrist/torso props
  props.phone = mkDiv('phone', J.wrR);
  props.pencil = mkDiv('pencil', J.wrR);
  props.pen = mkDiv('pen', J.wrR);
  props.book = mkDiv('book', J.torso);

  // New inline SVG/CSS wrist props
  props.miniLaptop = mkDiv('laptop', J.wrR);
  props.miniLaptop.appendChild(
    svgEl(`<svg viewBox="0 0 140 96" width="140" height="96" aria-hidden="true">
      <rect x="18" y="8" width="104" height="62" rx="6" fill="#18120c" stroke="#f2ebe0" stroke-width="5"/>
      <rect x="28" y="18" width="84" height="42" fill="#2f6bff" opacity="0.85"/>
      <path d="M8 72 H132 L122 88 H18 Z" fill="#f2ebe0" stroke="#0b0805" stroke-width="4"/>
    </svg>`)
  );

  props.camera = mkDiv('camera', J.wrR);
  props.camera.appendChild(
    svgEl(`<svg viewBox="0 0 110 82" width="110" height="82" aria-hidden="true">
      <rect x="8" y="18" width="94" height="56" rx="10" fill="#18120c" stroke="#f2ebe0" stroke-width="5"/>
      <rect x="34" y="6" width="36" height="16" rx="4" fill="#ff7a1a" stroke="#0b0805" stroke-width="4"/>
      <circle cx="55" cy="46" r="18" fill="#7c3aed" stroke="#f2ebe0" stroke-width="5"/>
      <circle cx="55" cy="46" r="7" fill="#0b0805"/>
      <circle cx="84" cy="30" r="5" fill="#ffd400"/>
    </svg>`)
  );

  props.megaphone = mkDiv('megaphone', J.wrR);
  props.megaphone.appendChild(
    svgEl(`<svg viewBox="0 0 130 96" width="130" height="96" aria-hidden="true">
      <polygon points="22,40 108,12 108,82 22,56" fill="#e63946" stroke="#f2ebe0" stroke-width="5" stroke-linejoin="round"/>
      <rect x="10" y="36" width="18" height="24" rx="4" fill="#ffd400" stroke="#0b0805" stroke-width="4"/>
      <rect x="24" y="54" width="16" height="28" rx="4" fill="#18120c" stroke="#f2ebe0" stroke-width="4"/>
    </svg>`)
  );

  // Head props (attached to J.head)
  props.headphones = mkDiv('headphones', J.head);
  props.headphones.appendChild(
    svgEl(`<svg viewBox="0 0 220 140" width="220" height="140" aria-hidden="true">
      <path d="M32 102 C32 22, 188 22, 188 102" fill="none" stroke="#18120c" stroke-width="16" stroke-linecap="round"/>
      <path d="M32 102 C32 22, 188 22, 188 102" fill="none" stroke="#7c3aed" stroke-width="8" stroke-linecap="round"/>
      <rect x="14" y="82" width="26" height="50" rx="12" fill="#e63946" stroke="#0b0805" stroke-width="5"/>
      <rect x="180" y="82" width="26" height="50" rx="12" fill="#e63946" stroke="#0b0805" stroke-width="5"/>
    </svg>`)
  );

  props.santaHat = mkDiv('santa-hat', J.head);
  props.santaHat.appendChild(
    svgEl(`<svg viewBox="0 0 200 130" width="200" height="130" aria-hidden="true">
      <path d="M30 104 C50 28, 128 14, 168 58 L140 104 Z" fill="#e63946" stroke="#0b0805" stroke-width="6"/>
      <rect x="22" y="94" width="136" height="24" rx="12" fill="#f2ebe0" stroke="#0b0805" stroke-width="5"/>
      <circle cx="174" cy="64" r="16" fill="#f2ebe0" stroke="#0b0805" stroke-width="5"/>
    </svg>`)
  );

  props.partyHat = mkDiv('party-hat', J.head);
  props.partyHat.appendChild(
    svgEl(`<svg viewBox="0 0 140 140" width="140" height="140" aria-hidden="true">
      <polygon points="70,14 22,126 118,126" fill="#7c3aed" stroke="#0b0805" stroke-width="6" stroke-linejoin="round"/>
      <line x1="42" y1="84" x2="98" y2="84" stroke="#ffd400" stroke-width="10"/>
      <line x1="54" y1="54" x2="86" y2="54" stroke="#ff7a1a" stroke-width="8"/>
      <circle cx="70" cy="14" r="12" fill="#ffd400" stroke="#0b0805" stroke-width="4"/>
    </svg>`)
  );

  props.nightcap = mkDiv('nightcap', J.head);
  props.nightcap.appendChild(
    svgEl(`<svg viewBox="0 0 200 130" width="200" height="130" aria-hidden="true">
      <path d="M28 106 C46 24, 134 18, 174 68 L142 106 Z" fill="#2f6bff" stroke="#0b0805" stroke-width="6"/>
      <rect x="22" y="96" width="134" height="20" rx="10" fill="#a78bfa" stroke="#0b0805" stroke-width="5"/>
      <circle cx="178" cy="72" r="14" fill="#f2ebe0" stroke="#0b0805" stroke-width="5"/>
    </svg>`)
  );

  props.witchHat = mkDiv('witch-hat', J.head);
  props.witchHat.appendChild(
    svgEl(`<svg viewBox="0 0 210 140" width="210" height="140" aria-hidden="true">
      <ellipse cx="105" cy="116" rx="92" ry="16" fill="#18120c" stroke="#f2ebe0" stroke-width="5"/>
      <polygon points="105,12 48,112 162,112" fill="#18120c" stroke="#f2ebe0" stroke-width="5" stroke-linejoin="round"/>
      <rect x="56" y="92" width="98" height="16" fill="#ff7a1a" stroke="#0b0805" stroke-width="4"/>
    </svg>`)
  );

  props.greenWhiteGreenHeadband = mkDiv('ng-band', J.head);
  props.greenWhiteGreenHeadband.appendChild(
    svgEl(`<svg viewBox="0 0 190 42" width="190" height="42" aria-hidden="true">
      <rect x="6" y="6" width="60" height="30" fill="#008751" stroke="#0b0805" stroke-width="4"/>
      <rect x="66" y="6" width="58" height="30" fill="#f2ebe0" stroke="#0b0805" stroke-width="4"/>
      <rect x="124" y="6" width="60" height="30" fill="#008751" stroke="#0b0805" stroke-width="4"/>
    </svg>`)
  );

  // Juggle balls (attached to torso)
  props.balls = mkDiv('balls', J.torso);
  for (let i = 0; i < 3; i++) {
    const b = document.createElement('div');
    b.className = `andy-juggle-ball andy-juggle-ball-${i}`;
    props.balls.appendChild(b);
  }

  return {
    el: props,
    showOnly(handProp, headProp, showBook = false, showBalls = false) {
      props.phone.style.display = handProp === 'phone' ? 'block' : 'none';
      props.pencil.style.display = handProp === 'pencil' ? 'block' : 'none';
      props.pen.style.display = handProp === 'pen' ? 'block' : 'none';
      props.miniLaptop.style.display = handProp === 'miniLaptop' ? 'block' : 'none';
      props.camera.style.display = handProp === 'camera' ? 'block' : 'none';
      props.megaphone.style.display = handProp === 'megaphone' ? 'block' : 'none';
      props.book.style.display = showBook ? 'block' : 'none';
      props.balls.style.display = showBalls ? 'block' : 'none';

      props.headphones.style.display = headProp === 'headphones' ? 'block' : 'none';
      props.santaHat.style.display = headProp === 'santaHat' ? 'block' : 'none';
      props.partyHat.style.display = headProp === 'partyHat' ? 'block' : 'none';
      props.nightcap.style.display = headProp === 'nightcap' ? 'block' : 'none';
      props.witchHat.style.display = headProp === 'witchHat' ? 'block' : 'none';
      props.greenWhiteGreenHeadband.style.display = headProp === 'greenWhiteGreenHeadband' ? 'block' : 'none';
    },
    updateJuggle(t) {
      if (props.balls.style.display === 'none') return;
      const children = props.balls.children;
      for (let i = 0; i < children.length; i++) {
        const phase = t * 3.8 + (i * Math.PI * 2) / 3;
        const x = Math.sin(phase) * 165;
        const y = -Math.abs(Math.cos(phase)) * 220;
        children[i].style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      }
    },
  };
}
