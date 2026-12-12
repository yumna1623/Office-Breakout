import React, { useState } from 'react';
import { SARCASTIC_COMEBACKS, RUDE_COMEBACKS } from '../data/gameData';
import { soundEngine } from '../audio/soundEngine';

export function DialogueModal({ bossLine, onSelectResponse, onClose }) {
  const [tab, setTab] = useState('sarcastic');
  const [customText, setCustomText] = useState('');

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    const trimmed = customText.trim();
    if (!trimmed) return;
    soundEngine.playSend();
    onSelectResponse('custom', trimmed);
  };

  return (
    <div className="modal-backdrop">
      <div className="dialogue-modal">
        <div className="boss-quote-box">
          <span className="boss-tag">🤖 ANDROID BOSS SAYS:</span>
          <p className="boss-quote">"{bossLine}"</p>
        </div>

        <div className="dialogue-tabs">
          <button
            className={`tab-btn ${tab === 'sarcastic' ? 'active' : ''}`}
            onClick={() => setTab('sarcastic')}
          >
            😏 Mode A: Sarcastic (+50)
          </button>
          <button
            className={`tab-btn ${tab === 'rude' ? 'active' : ''}`}
            onClick={() => setTab('rude')}
          >
            🔥 Mode B: Rude (+40)
          </button>
          <button
            className={`tab-btn ${tab === 'custom' ? 'active' : ''}`}
            onClick={() => setTab('custom')}
          >
            ✍️ Mode C: Custom (+45)
          </button>
        </div>

        <div className="dialogue-content">
          {tab === 'sarcastic' && (
            <div className="comeback-list">
              {SARCASTIC_COMEBACKS.map((line, i) => (
                <button
                  key={i}
                  className="comeback-btn sarcastic"
                  onClick={() => onSelectResponse('sarcastic', line)}
                >
                  "{line}"
                </button>
              ))}
            </div>
          )}

          {tab === 'rude' && (
            <div className="comeback-list">
              {RUDE_COMEBACKS.map((line, i) => (
                <button
                  key={i}
                  className="comeback-btn rude"
                  onClick={() => onSelectResponse('rude', line)}
                >
                  "{line}"
                </button>
              ))}
            </div>
          )}

          {tab === 'custom' && (
            <form className="custom-form" onSubmit={handleCustomSubmit}>
              <textarea
                maxLength={120}
                value={customText}
                onChange={(e) => {
                  setCustomText(e.target.value);
                  soundEngine.playKeyType();
                }}
                placeholder="Type your own savage corporate comeback..."
                rows={3}
                autoFocus
              />
              <div className="custom-footer">
                <span className="char-count">{customText.length}/120</span>
                <div className="custom-actions">
                  <button type="button" className="cancel-btn" onClick={onClose}>
                    Cancel
                  </button>
                  <button type="submit" className="send-btn" disabled={!customText.trim()}>
                    Send Comeback 🚀
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>

        {tab !== 'custom' && (
          <div className="modal-footer">
            <button className="cancel-btn" onClick={onClose}>
              Walk Away (Esc)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
