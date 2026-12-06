import React, { useState } from 'react';
import { ACTS } from './acts';

const PROPS = ['', 'phone', 'pencil', 'pen', 'miniLaptop', 'camera', 'megaphone'];
const HEAD_PROPS = ['', 'headphones', 'santaHat', 'partyHat', 'nightcap', 'witchHat', 'greenWhiteGreenHeadband'];

const AndyLab = ({ engineRef, onCalmChange, calmOverride }) => {
  const actNames = Object.keys(ACTS);
  const [act, setAct] = useState(actNames[0]);
  const [loop, setLoop] = useState(false);
  const [handProp, setHandProp] = useState('');
  const [headProp, setHeadProp] = useState('');
  const [dateStr, setDateStr] = useState('');
  const [poseParams, setPoseParams] = useState({ fold: 0, tuck: 0, up: 0, lean: 0, yaw: 0, sit: 0 });

  const playAct = () => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.cue(`lab-${act}`, {
      priority: 55,
      dur: loop ? 20000 : (ACTS[act]?.dur || 2) * 1000,
      act,
      restart: true,
      replaceSame: true,
    });
  };

  const applyPose = (next) => {
    setPoseParams(next);
    if (window.__andy) {
      window.__andy.hold = true;
      window.__andy.pose({ ...next, prop: handProp, headProp });
    }
  };

  const releaseHold = () => {
    if (window.__andy) window.__andy.hold = false;
  };

  const applyEnv = (newHead, newDate) => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.setLabOverrides({ headProp: newHead, dateOverride: newDate || null });
  };

  return (
    <aside className="andy-lab" aria-label="Andy Dev Lab">
      <h4>ANDY DEV LAB</h4>
      <div className="andy-lab-row">
        <select value={act} onChange={(e) => setAct(e.target.value)}>
          {actNames.map((a) => (
            <option key={a} value={a}>{a}</option>
          ))}
        </select>
        <button type="button" onClick={playAct}>Play</button>
      </div>
      <div className="andy-lab-row">
        <label>
          <input type="checkbox" checked={loop} onChange={(e) => setLoop(e.target.checked)} /> Loop
        </label>
        <label>
          <input type="checkbox" checked={calmOverride} onChange={(e) => onCalmChange(e.target.checked)} /> Calm
        </label>
        <button type="button" onClick={releaseHold}>Unhold</button>
      </div>
      <div className="andy-lab-row">
        <span>Hand:</span>
        <select value={handProp} onChange={(e) => { setHandProp(e.target.value); if (window.__andy?.hold) window.__andy.pose({ ...poseParams, prop: e.target.value, headProp }); }}>
          {PROPS.map((p) => <option key={p} value={p}>{p || 'none'}</option>)}
        </select>
      </div>
      <div className="andy-lab-row">
        <span>Head:</span>
        <select value={headProp} onChange={(e) => { setHeadProp(e.target.value); applyEnv(e.target.value, dateStr); }}>
          {HEAD_PROPS.map((p) => <option key={p} value={p}>{p || 'auto'}</option>)}
        </select>
      </div>
      <div className="andy-lab-row">
        <span>Date:</span>
        <input type="text" placeholder="YYYY-MM-DDTHH:MM" value={dateStr} onChange={(e) => { setDateStr(e.target.value); applyEnv(headProp, e.target.value); }} />
      </div>
      {['fold', 'tuck', 'up', 'lean', 'yaw', 'sit'].map((key) => (
        <div key={key} className="andy-lab-row">
          <span style={{ width: 34 }}>{key}</span>
          <input
            type="range"
            min={key === 'lean' ? -15 : key === 'yaw' ? -1 : 0}
            max={key === 'lean' ? 15 : key === 'sit' || key === 'up' || key === 'yaw' ? 1 : 1.5}
            step="0.05"
            value={poseParams[key]}
            onChange={(e) => applyPose({ ...poseParams, [key]: parseFloat(e.target.value) })}
          />
        </div>
      ))}
    </aside>
  );
};

export default AndyLab;
