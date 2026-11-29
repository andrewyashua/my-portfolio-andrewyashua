import React from 'react';
import TornPaper from './TornPaper';

const TickerBand = () => {
  return (
    <div className="comic-ticker-container" aria-hidden="true">
      <TornPaper
        seed="ticker-band-torn"
        sides={['top', 'bottom']}
        amplitude={4}
        step={22}
        className="comic-ticker-torn-paper"
      >
        <div className="comic-ticker-inner font-comic">
          ★ CAMPLY ★ RAMPANT ★ WIKISCRIBE ★ VERIFI ★ CAMPLY ★ RAMPANT ★ WIKISCRIBE ★ VERIFI ★
        </div>
      </TornPaper>
    </div>
  );
};

export default TickerBand;
