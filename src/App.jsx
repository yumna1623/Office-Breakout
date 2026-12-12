import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GameScene } from './components/GameScene';
import { HUD } from './components/HUD';
import { DialogueModal } from './components/DialogueModal';
import { MainMenu } from './components/MainMenu';
import { EndScreen } from './components/EndScreen';
import { MobileControls } from './components/MobileControls';
import { soundEngine } from './audio/soundEngine';
import {
  GAME_DURATION,
  SCORES,
  BOSS_DIALOGUES,
  BOSS_REACTIONS,
  ACHIEVEMENTS,
} from './data/gameData';
import './App.css';

const INITIAL_STACKS = [
  { id: 'emp-desk', position: [0.6, 0.85, 3], count: 4 },
  { id: 'col-1', position: [6.6, 0.85, -2], count: 4 },
  { id: 'col-2', position: [-4.4, 0.85, 3], count: 4 },
  { id: 'meeting', position: [9, 0.85, 7], count: 5 },
  { id: 'printer-stack', position: [11, 0, -8], count: 4 },
];

export default function App() {
  const [phase, setPhase] = useState('menu'); // menu | playing | ended
  const [isPaused, setIsPaused] = useState(false);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [score, setScore] = useState(0);
  const [sarcasmScore, setSarcasmScore] = useState(0);
  const [combo, setCombo] = useState(1);
  const [bossAnger, setBossAnger] = useState(15);
  const [isRageMode, setIsRageMode] = useState(false);
  const [carriedFiles, setCarriedFiles] = useState(0);
  const [paperBalls, setPaperBalls] = useState(0);
  const [fileStacks, setFileStacks] = useState(INITIAL_STACKS);
  const [coffeeBoost, setCoffeeBoost] = useState(false);
  const [coworkersLaughing, setCoworkersLaughing] = useState(false);

  const [dialogueOpen, setDialogueOpen] = useState(false);
  const [currentBossLine, setCurrentBossLine] = useState(BOSS_DIALOGUES[1]);
  const [playerSpeech, setPlayerSpeech] = useState('');
  const [bossSpeech, setBossSpeech] = useState('');
  const [dashSpeech, setDashSpeech] = useState('');
  const [gopherSpeech, setGopherSpeech] = useState('');

  const [paperBurstTrigger, setPaperBurstTrigger] = useState(0);
  const [paperBurstOrigin, setPaperBurstOrigin] = useState([0, 1, 0]);
  const [resetCamTrigger, setResetCamTrigger] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(soundEngine.sfxEnabled);

  const [achievements, setAchievements] = useState([]);
  const [achievementToast, setAchievementToast] = useState(null);
  const [hrWarning, setHrWarning] = useState('');
  const [objective, setObjective] = useState('Pick up files (E), crumple (F), and cause chaos!');

  const [stats, setStats] = useState({
    ballsThrown: 0,
    hits: 0,
    roasts: 0,
    slaps: 0,
    chaosEvents: 0,
  });

  const [highScore, setHighScore] = useState(() => {
    return parseInt(localStorage.getItem('office_breakout_highscore') || '0', 10);
  });

  const mobileInput = useRef({ x: 0, y: 0 });

  const unlockAchievement = useCallback(
    (ach) => {
      setAchievements((prev) => {
        if (prev.includes(ach.id)) return prev;
        soundEngine.playAchievement();
        setAchievementToast(ach);
        setTimeout(() => setAchievementToast(null), 3500);
        return [...prev, ach.id];
      });
    },
    []
  );

  const addScore = useCallback(
    (pts) => {
      setScore((s) => s + pts * combo);
      setCombo((c) => Math.min(5, c + 1));
    },
    [combo]
  );

  // Combo decay
  useEffect(() => {
    if (combo <= 1) return;
    const t = setTimeout(() => setCombo(1), 5000);
    return () => clearTimeout(t);
  }, [combo, score]);

  // Countdown Timer
  useEffect(() => {
    if (phase !== 'playing' || isPaused) return;
    if (timeLeft <= 0) {
      setPhase('ended');
      soundEngine.stopMusic();
      const finalScore = score;
      if (finalScore > highScore) {
        setHighScore(finalScore);
        localStorage.setItem('office_breakout_highscore', String(finalScore));
      }
      return;
    }
    const timer = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(timer);
  }, [phase, isPaused, timeLeft, score, highScore]);

  // Escape to pause
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && phase === 'playing') {
        if (dialogueOpen) {
          setDialogueOpen(false);
          soundEngine.setDialogueDuck(false);
        } else {
          setIsPaused((p) => !p);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, dialogueOpen]);

  // Boss Rage Mode trigger
  useEffect(() => {
    if (bossAnger >= 100 && !isRageMode && phase === 'playing') {
      setIsRageMode(true);
      soundEngine.setRageMode(true);
      soundEngine.playRageAlert();
      setBossSpeech('THAT IS IT! COME HERE!');
      setTimeout(() => {
        setIsRageMode(false);
        setBossAnger(40);
        soundEngine.setRageMode(false);
        setBossSpeech('');
      }, 10000);
    }
  }, [bossAnger, isRageMode, phase]);

  const startGame = () => {
    soundEngine.init();
    soundEngine.startMusic();
    setPhase('playing');
    setIsPaused(false);
    setTimeLeft(GAME_DURATION);
    setScore(0);
    setSarcasmScore(0);
    setCombo(1);
    setBossAnger(15);
    setIsRageMode(false);
    setCarriedFiles(0);
    setPaperBalls(0);
    setFileStacks(INITIAL_STACKS);
    setAchievements([]);
    setStats({ ballsThrown: 0, hits: 0, roasts: 0, slaps: 0, chaosEvents: 0 });
    setObjective('Pick up files (E), crumple (F), throw at Boss or Roast (T)!');
  };

  const handleAction = useCallback(
    (type, payload) => {
      if (type === 'PICKUP_FILE') {
        if (carriedFiles >= 5) return;
        soundEngine.playPickup();
        setCarriedFiles((c) => Math.min(5, c + 1));
        setFileStacks((prev) =>
          prev.map((s) => (s.id === payload ? { ...s, count: Math.max(0, s.count - 1) } : s))
        );
        addScore(SCORES.COLLECT_FILE);
      } else if (type === 'CRUMPLE_FILE') {
        soundEngine.playCrumple();
        setCarriedFiles((c) => Math.max(0, c - 1));
        setPaperBalls((b) => b + 1);
      } else if (type === 'DROP_FILES') {
        setCarriedFiles(0);
      } else if (type === 'THROW_PAPER') {
        soundEngine.playThrow();
        setPaperBalls((b) => Math.max(0, b - 1));
        setStats((s) => ({ ...s, ballsThrown: s.ballsThrown + 1 }));
      } else if (type === 'HIT_TARGET') {
        soundEngine.playPaperBonk();
        setStats((s) => ({ ...s, hits: s.hits + 1 }));
        if (payload === 'boss') {
          addScore(SCORES.HIT_BOSS);
          setBossAnger((a) => Math.min(100, a + 12));
          setBossSpeech('OW! WHO THREW THAT?!');
          setTimeout(() => setBossSpeech(''), 2000);
        } else {
          addScore(SCORES.HIT_COLLEAGUE);
          if (payload === 'dash') {
            setDashSpeech('HEY! Watch the feathers!');
            setTimeout(() => setDashSpeech(''), 2000);
          } else {
            setGopherSpeech('My buck teeth!');
            setTimeout(() => setGopherSpeech(''), 2000);
          }
        }
      } else if (type === 'SLAP_TARGET') {
        soundEngine.playSlap();
        addScore(SCORES.SLAP);
        setStats((s) => ({ ...s, slaps: s.slaps + 1 }));
        setPlayerSpeech('Performance review.');
        setTimeout(() => setPlayerSpeech(''), 1800);
        if (payload === 'boss') {
          setBossAnger((a) => Math.min(100, a + 20));
          setBossSpeech('EXCUSE ME?! DID YOU JUST SLAP YOUR MANAGER?!');
          setTimeout(() => setBossSpeech(''), 2500);
        } else if (payload === 'dash') {
          setDashSpeech('WHAT WAS THAT FOR?!');
          setTimeout(() => setDashSpeech(''), 2000);
        } else {
          setGopherSpeech('OUCH! HR!!');
          setTimeout(() => setGopherSpeech(''), 2000);
        }
      } else if (type === 'PRINTER_AVALANCHE') {
        soundEngine.playPrinter();
        addScore(SCORES.PRINTER_AVALANCHE);
        setPaperBurstOrigin(payload);
        setPaperBurstTrigger((t) => t + 1);
        setBossAnger((a) => Math.min(100, a + 15));
        setStats((s) => {
          const next = { ...s, chaosEvents: s.chaosEvents + 1 };
          if (next.chaosEvents >= 3) unlockAchievement(ACHIEVEMENTS.HR_NIGHTMARE);
          return next;
        });
      } else if (type === 'DRINK_COFFEE') {
        if (coffeeBoost) return;
        soundEngine.playCoffee();
        setCoffeeBoost(true);
        setPlayerSpeech('☕ CAFFEINE OVERDRIVE!');
        setTimeout(() => setPlayerSpeech(''), 1500);
        setTimeout(() => setCoffeeBoost(false), 5000);
      } else if (type === 'OPEN_DIALOGUE') {
        soundEngine.playBossShout();
        soundEngine.setDialogueDuck(true);
        const line = BOSS_DIALOGUES[Math.floor(Math.random() * BOSS_DIALOGUES.length)];
        setCurrentBossLine(line);
        setDialogueOpen(true);
      }
    },
    [carriedFiles, coffeeBoost, addScore, unlockAchievement]
  );

  const handleSelectResponse = (mode, text) => {
    setDialogueOpen(false);
    soundEngine.setDialogueDuck(false);
    setPlayerSpeech(text);
    setTimeout(() => setPlayerSpeech(''), 3000);

    const newRoasts = stats.roasts + 1;
    setStats((s) => ({ ...s, roasts: newRoasts }));
    if (newRoasts >= 3) unlockAchievement(ACHIEVEMENTS.CORPORATE_MENACE);

    // Special Superhero Dialogue Event
    if (text === 'I thought you hired a team, not a superhero.') {
      soundEngine.playRudeRoast();
      soundEngine.playDeskSlam();
      soundEngine.playCoworkerLaugh();
      addScore(SCORES.SARCASTIC_ROAST + SCORES.COWORKER_LAUGH);
      setSarcasmScore((s) => s + 50);
      setBossSpeech('OH REALLY?! THEN WHY DON\'T I SEE ANY SUPERHERO WORKING HERE?!');
      setPaperBurstOrigin([-11, 1, -9.5]);
      setPaperBurstTrigger((t) => t + 1);
      setBossAnger((a) => Math.min(100, a + 25));
      setCoworkersLaughing(true);
      setDashSpeech('HAHAHA!');
      setGopherSpeech('NO WAY HE SAID THAT!');
      setHrWarning('HR WARNING: Excessive Sarcasm Detected!');
      setFileStacks((prev) =>
        prev.map((s) => (s.id === 'emp-desk' ? { ...s, count: s.count + 3 } : s))
      );
      unlockAchievement(ACHIEVEMENTS.NOT_YOUR_SUPERHERO);
      setTimeout(() => {
        setCoworkersLaughing(false);
        setBossSpeech('');
        setDashSpeech('');
        setGopherSpeech('');
        setHrWarning('');
      }, 3500);
      return;
    }

    if (mode === 'sarcastic') {
      soundEngine.playSarcasticRoast();
      addScore(SCORES.SARCASTIC_ROAST);
      setSarcasmScore((s) => s + 50);
      setBossAnger((a) => Math.min(100, a + 15));
      const react = BOSS_REACTIONS.sarcastic[Math.floor(Math.random() * BOSS_REACTIONS.sarcastic.length)];
      setBossSpeech(react);
    } else if (mode === 'rude') {
      soundEngine.playRudeRoast();
      soundEngine.playDeskSlam();
      addScore(SCORES.RUDE_ROAST);
      setSarcasmScore((s) => s + 30);
      setBossAnger((a) => Math.min(100, a + 25));
      const react = BOSS_REACTIONS.rude[Math.floor(Math.random() * BOSS_REACTIONS.rude.length)];
      setBossSpeech(react);
    } else {
      soundEngine.playSarcasticRoast();
      soundEngine.playCoworkerLaugh();
      addScore(SCORES.CUSTOM_ROAST + SCORES.COWORKER_LAUGH);
      setSarcasmScore((s) => s + 40);
      setBossAnger((a) => Math.min(100, a + 18));
      setCoworkersLaughing(true);
      const react = BOSS_REACTIONS.custom[Math.floor(Math.random() * BOSS_REACTIONS.custom.length)];
      setBossSpeech(react);
      setTimeout(() => setCoworkersLaughing(false), 2500);
    }
    setTimeout(() => setBossSpeech(''), 2800);
  };

  return (
    <div className="app-container">
      {phase === 'menu' && <MainMenu onStart={startGame} />}

      {phase === 'playing' && (
        <>
          <GameScene
            gameState={{
              phase,
              isPaused,
              dialogueOpen,
              carriedFiles,
              paperBalls,
              fileStacks,
              coffeeBoost,
              isRageMode,
              coworkersLaughing,
              playerSpeech,
              bossSpeech,
              dashSpeech,
              gopherSpeech,
              paperBurstTrigger,
              paperBurstOrigin,
            }}
            onAction={handleAction}
            mobileInput={mobileInput.current}
            resetCamTrigger={resetCamTrigger}
          />

          <HUD
            timeLeft={timeLeft}
            score={score}
            sarcasmScore={sarcasmScore}
            bossAnger={bossAnger}
            carriedFiles={carriedFiles}
            paperBalls={paperBalls}
            combo={combo}
            objective={objective}
            isRageMode={isRageMode}
            coffeeBoost={coffeeBoost}
            soundEnabled={soundEnabled}
            onToggleSound={() => {
              const next = !soundEnabled;
              setSoundEnabled(next);
              soundEngine.setSfxEnabled(next);
              soundEngine.setMusicEnabled(next);
            }}
            onPause={() => setIsPaused((p) => !p)}
            onResetCam={() => setResetCamTrigger((c) => c + 1)}
            achievementToast={achievementToast}
            hrWarning={hrWarning}
            onOpenDialogue={() => handleAction('OPEN_DIALOGUE')}
          />

          <MobileControls
            onMove={(x, y) => {
              mobileInput.current = { x, y };
            }}
            onKeyAction={(k) => {
              if (k === 'throw') {
                window.dispatchEvent(new MouseEvent('mousedown', { button: 0 }));
              } else {
                window.dispatchEvent(new KeyboardEvent('keydown', { key: k }));
              }
            }}
          />

          {dialogueOpen && (
            <DialogueModal
              bossLine={currentBossLine}
              onSelectResponse={handleSelectResponse}
              onClose={() => {
                setDialogueOpen(false);
                soundEngine.setDialogueDuck(false);
              }}
            />
          )}

          {isPaused && (
            <div className="modal-backdrop">
              <div className="info-modal">
                <h2>⏸ GAME PAUSED</h2>
                <div className="menu-buttons">
                  <button className="primary-btn" onClick={() => setIsPaused(false)}>
                    RESUME
                  </button>
                  <button
                    className="secondary-btn"
                    onClick={() => {
                      soundEngine.stopMusic();
                      setPhase('menu');
                    }}
                  >
                    MAIN MENU
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {phase === 'ended' && (
        <EndScreen
          stats={{ ...stats, score, sarcasmScore, achievements }}
          highScore={highScore}
          onPlayAgain={startGame}
          onMainMenu={() => setPhase('menu')}
        />
      )}
    </div>
  );
}
