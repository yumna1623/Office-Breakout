import React from 'react';

export function MobileControls({ onMove, onKeyAction }) {
  return (
    <div className="mobile-controls">
      <div className="dpad">
        <button
          className="dpad-btn up"
          onTouchStart={() => onMove(0, -1)}
          onTouchEnd={() => onMove(0, 0)}
        >
          ▲
        </button>
        <div className="dpad-mid">
          <button
            className="dpad-btn"
            onTouchStart={() => onMove(-1, 0)}
            onTouchEnd={() => onMove(0, 0)}
          >
            ◀
          </button>
          <button
            className="dpad-btn"
            onTouchStart={() => onMove(1, 0)}
            onTouchEnd={() => onMove(0, 0)}
          >
            ▶
          </button>
        </div>
        <button
          className="dpad-btn down"
          onTouchStart={() => onMove(0, 1)}
          onTouchEnd={() => onMove(0, 0)}
        >
          ▼
        </button>
      </div>

      <div className="mobile-actions">
        <button className="m-btn" onClick={() => onKeyAction('e')}>Pick (E)</button>
        <button className="m-btn" onClick={() => onKeyAction('f')}>Crumple (F)</button>
        <button className="m-btn throw" onClick={() => onKeyAction('throw')}>Throw</button>
        <button className="m-btn slap" onClick={() => onKeyAction('v')}>Slap (V)</button>
        <button className="m-btn roast" onClick={() => onKeyAction('t')}>Roast (T)</button>
      </div>
    </div>
  );
}
