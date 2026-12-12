import React from 'react';
import { getRanking, ACHIEVEMENTS } from '../data/gameData';

export function EndScreen({ stats, highScore, onPlayAgain, onMainMenu }) {
  const ranking = getRanking(stats.score);

  return (
    <div className="end-screen">
      <div className="end-card">
        <div className="badge-pill">SHIFT OVER!</div>
        <h1 className="end-title">{ranking}</h1>
        <p className="end-subtitle">High Score: {highScore}</p>

        <div className="stats-grid">
          <div className="stat-box">
            <span className="stat-label">Chaos Score</span>
            <span className="stat-num">{stats.score}</span>
          </div>
          <div className="stat-box">
            <span className="stat-label">Sarcasm Score</span>
            <span className="stat-num">{stats.sarcasmScore}</span>
          </div>
          <div className="stat-box">
            <span className="stat-label">Balls Thrown</span>
            <span className="stat-num">{stats.ballsThrown}</span>
          </div>
          <div className="stat-box">
            <span className="stat-label">Direct Hits</span>
            <span className="stat-num">{stats.hits}</span>
          </div>
          <div className="stat-box">
            <span className="stat-label">Boss Roasts</span>
            <span className="stat-num">{stats.roasts}</span>
          </div>
          <div className="stat-box">
            <span className="stat-label">Cartoon Slaps</span>
            <span className="stat-num">{stats.slaps}</span>
          </div>
        </div>

        {stats.achievements.length > 0 && (
          <div className="achievements-section">
            <h3>🏆 Unlocked Achievements</h3>
            <div className="ach-list">
              {stats.achievements.map((id) => {
                const a = ACHIEVEMENTS[id];
                return a ? (
                  <span key={id} className="ach-badge">
                    {a.title}
                  </span>
                ) : null;
              })}
            </div>
          </div>
        )}

        <div className="end-actions">
          <button className="primary-btn" onClick={onPlayAgain}>
            🔄 PLAY AGAIN
          </button>
          <button className="secondary-btn" onClick={onMainMenu}>
            🏠 MAIN MENU
          </button>
        </div>
      </div>
    </div>
  );
}
