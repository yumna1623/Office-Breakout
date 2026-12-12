import React from 'react';
import { Volume2, VolumeX, Pause, RotateCcw, Flame, Zap, FileText, CircleDot } from 'lucide-react';

export function HUD({
  timeLeft,
  score,
  sarcasmScore,
  bossAnger,
  carriedFiles,
  paperBalls,
  combo,
  objective,
  isRageMode,
  coffeeBoost,
  soundEnabled,
  onToggleSound,
  onPause,
  onResetCam,
  achievementToast,
  hrWarning,
  onOpenDialogue,
}) {
  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;
  const timeStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  return (
    <div className="hud-overlay">
      {/* Top Bar */}
      <div className="hud-top">
        <div className="hud-card timer-card">
          <span className="hud-label">TIME LEFT</span>
          <span className={`hud-value ${timeLeft <= 20 ? 'danger-text' : ''}`}>{timeStr}</span>
        </div>

        <div className="hud-card">
          <span className="hud-label">CHAOS SCORE</span>
          <span className="hud-value">{score}</span>
          {combo > 1 && <span className="combo-badge">x{combo} COMBO!</span>}
        </div>

        <div className="hud-card">
          <span className="hud-label">SARCASM</span>
          <span className="hud-value purple-text">{sarcasmScore}</span>
        </div>

        <div className="hud-card anger-card">
          <div className="anger-header">
            <span className="hud-label">
              <Flame size={14} style={{ display: 'inline', marginRight: 4 }} />
              BOSS ANGER
            </span>
            <span className="hud-label">{Math.min(100, Math.round(bossAnger))}%</span>
          </div>
          <div className="anger-bar-bg">
            <div
              className={`anger-bar-fill ${isRageMode ? 'rage-pulse' : ''}`}
              style={{ width: `${Math.min(100, bossAnger)}%` }}
            />
          </div>
        </div>

        <div className="hud-actions">
          <button className="icon-btn" onClick={onResetCam} title="Reset Camera (R)">
            <RotateCcw size={18} />
          </button>
          <button className="icon-btn" onClick={onToggleSound} title="Toggle Sound">
            {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
          <button className="icon-btn" onClick={onPause} title="Pause (Esc)">
            <Pause size={18} />
          </button>
        </div>
      </div>

      {/* Rage / HR / Achievement Banners */}
      {isRageMode && (
        <div className="rage-banner">
          🚨 BOSS RAGE MODE! RUN FOR YOUR LIFE! 🚨
        </div>
      )}

      {hrWarning && (
        <div className="hr-banner">
          ⚠️ {hrWarning}
        </div>
      )}

      {achievementToast && (
        <div className="achievement-toast">
          🏆 ACHIEVEMENT UNLOCKED: <strong>{achievementToast.title}</strong> — {achievementToast.desc}
        </div>
      )}

      {/* Bottom Bar */}
      <div className="hud-bottom">
        <div className="hud-card inventory-card">
          <div className="inv-item">
            <FileText size={18} color="#facc15" />
            <span>Files: <strong>{carriedFiles}/5</strong> (E: Pick, F: Crumple, Q: Drop)</span>
          </div>
          <div className="inv-item">
            <CircleDot size={18} color="#38bdf8" />
            <span>Paper Balls: <strong>{paperBalls}</strong> (Left-Click: Throw)</span>
          </div>
          {coffeeBoost && (
            <div className="inv-item boost-active">
              <Zap size={16} /> SPEED BOOST ACTIVE!
            </div>
          )}
        </div>

        <div className="hud-card objective-card">
          <span className="hud-label">OBJECTIVE</span>
          <span className="objective-text">{objective}</span>
          <button className="roast-quick-btn" onClick={onOpenDialogue}>
            💬 Roast Boss (T)
          </button>
        </div>
      </div>
    </div>
  );
}
