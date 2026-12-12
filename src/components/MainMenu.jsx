import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ChromeDino } from './Mascots';
import { soundEngine } from '../audio/soundEngine';

export function MainMenu({ onStart }) {
  const [showHowTo, setShowHowTo] = useState(false);
  const [showSound, setShowSound] = useState(false);
  const [musicOn, setMusicOn] = useState(soundEngine.musicEnabled);
  const [sfxOn, setSfxOn] = useState(soundEngine.sfxEnabled);
  const [vol, setVol] = useState(soundEngine.volume);

  return (
    <div className="menu-screen">
      <div className="menu-3d-preview">
        <Canvas camera={{ position: [0, 1.8, 4.2], fov: 45 }}>
          <ambientLight intensity={0.8} />
          <directionalLight position={[4, 6, 4]} intensity={1.2} />
          <group position={[0, -0.8, 0]} rotation={[0, 0.4, 0]}>
            <ChromeDino state="victory" paperBalls={1} />
          </group>
        </Canvas>
      </div>

      <div className="menu-content">
        <div className="badge-pill">THE 9 TO 5 REVENGE</div>
        <h1 className="game-title">OFFICE BREAKOUT</h1>
        <p className="game-tagline">
          "Your boss assigned 50 tasks. You chose violence. (With paper balls.)"
        </p>

        <div className="menu-buttons">
          <button className="primary-btn" onClick={onStart}>
            ▶ PLAY NOW
          </button>
          <button className="secondary-btn" onClick={() => setShowHowTo(true)}>
            🎮 HOW TO PLAY
          </button>
          <button className="secondary-btn" onClick={() => setShowSound(true)}>
            🔊 SOUND SETTINGS
          </button>
        </div>
      </div>

      {showHowTo && (
        <div className="modal-backdrop">
          <div className="info-modal">
            <h2>🎮 CONTROLS & CHAOS GUIDE</h2>
            <ul>
              <li><strong>WASD / Arrows:</strong> Move &nbsp;|&nbsp; <strong>Shift:</strong> Run &nbsp;|&nbsp; <strong>Space:</strong> Dash</li>
              <li><strong>Right-Drag Mouse:</strong> Rotate Camera &nbsp;|&nbsp; <strong>R:</strong> Reset Camera</li>
              <li><strong>E:</strong> Pick up files / Use Printer / Drink Coffee</li>
              <li><strong>F:</strong> Crumple file into Paper Ball &nbsp;|&nbsp; <strong>Q:</strong> Drop files</li>
              <li><strong>Left-Click:</strong> Throw Paper Ball</li>
              <li><strong>V:</strong> Cartoon Slap nearby Boss or Coworker</li>
              <li><strong>T:</strong> Open Roast Battle Menu (Sarcastic, Rude, or Custom!)</li>
            </ul>
            <button className="primary-btn" onClick={() => setShowHowTo(false)}>
              GOT IT!
            </button>
          </div>
        </div>
      )}

      {showSound && (
        <div className="modal-backdrop">
          <div className="info-modal">
            <h2>🔊 SOUND SETTINGS</h2>
            <div className="setting-row">
              <span>Background Music</span>
              <button
                className="toggle-btn"
                onClick={() => {
                  const next = !musicOn;
                  setMusicOn(next);
                  soundEngine.setMusicEnabled(next);
                }}
              >
                {musicOn ? 'ON' : 'OFF'}
              </button>
            </div>
            <div className="setting-row">
              <span>Sound Effects (SFX)</span>
              <button
                className="toggle-btn"
                onClick={() => {
                  const next = !sfxOn;
                  setSfxOn(next);
                  soundEngine.setSfxEnabled(next);
                }}
              >
                {sfxOn ? 'ON' : 'OFF'}
              </button>
            </div>
            <div className="setting-row">
              <span>Master Volume ({Math.round(vol * 100)}%)</span>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={vol}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  setVol(v);
                  soundEngine.setVolume(v);
                }}
              />
            </div>
            <button className="primary-btn" onClick={() => setShowSound(false)}>
              CLOSE
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
