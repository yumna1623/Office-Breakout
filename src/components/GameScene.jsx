import React, { useRef, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { ChromeDino, AndroidBot, FlutterDash, GoGopher } from './Mascots';
import { OfficeEnvironment } from './OfficeEnvironment';
import { soundEngine } from '../audio/soundEngine';

function PaperBall({ ball }) {
  return (
    <mesh position={ball.pos} castShadow>
      <dodecahedronGeometry args={[0.16, 0]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.9} />
    </mesh>
  );
}

function FlyingPaper({ p }) {
  return (
    <mesh position={p.pos} rotation={p.rot}>
      <planeGeometry args={[0.35, 0.45]} />
      <meshStandardMaterial color="#ffffff" side={THREE.DoubleSide} />
    </mesh>
  );
}

function SlapStars({ pos }) {
  if (!pos) return null;
  return (
    <group position={[pos[0], pos[1] + 2.2, pos[2]]}>
      {[0, 1, 2].map((i) => {
        const angle = (i * Math.PI * 2) / 3;
        return (
          <mesh key={i} position={[Math.cos(angle) * 0.45, 0, Math.sin(angle) * 0.45]}>
            <octahedronGeometry args={[0.14, 0]} />
            <meshStandardMaterial color="#facc15" emissive="#eab308" emissiveIntensity={0.8} />
          </mesh>
        );
      })}
    </group>
  );
}

function World({
  gameState,
  onAction,
  mobileInput,
  resetCamTrigger,
}) {
  const { camera } = useThree();
  const keys = useRef({});
  const playerPos = useRef(new THREE.Vector3(0, 0, 6));
  const playerRot = useRef(0);
  const camYaw = useRef(0);
  const camPitch = useRef(0.35);
  const shakeRef = useRef(0);

  const [playerAnim, setPlayerAnim] = useState('idle');
  const [bossPos, setBossPos] = useState([-9, 0, -4]);
  const [bossRot, setBossRot] = useState(0);
  const [bossAnim, setBossAnim] = useState('idle');

  const [dashAnim, setDashAnim] = useState('idle');
  const [gopherPos, setGopherPos] = useState([-5, 0, 1]);
  const [gopherAnim, setGopherAnim] = useState('idle');

  const [balls, setBalls] = useState([]);
  const [flyingPapers, setFlyingPapers] = useState([]);
  const [slapStarPos, setSlapStarPos] = useState(null);

  const dashCooldown = useRef(0);
  const slapCooldown = useRef(0);
  const footstepTimer = useRef(0);
  const bossPosRef = useRef(new THREE.Vector3(-9, 0, -4));
  const gopherPosRef = useRef(new THREE.Vector3(-5, 0, 1));
  const dashPosRef = useRef(new THREE.Vector3(6, 0, -0.5));

  // Sync external flying paper triggers (e.g. desk slam / printer)
  useEffect(() => {
    if (gameState.paperBurstTrigger > 0) {
      const origin = gameState.paperBurstOrigin || [0, 1.5, 0];
      const newPapers = Array.from({ length: 14 }).map((_, i) => ({
        id: Date.now() + i,
        pos: [origin[0], origin[1] + 1, origin[2]],
        vel: [
          (Math.random() - 0.5) * 8,
          4 + Math.random() * 5,
          (Math.random() - 0.5) * 8,
        ],
        rot: [Math.random() * 3, Math.random() * 3, Math.random() * 3],
        life: 2.5,
      }));
      setFlyingPapers((prev) => [...prev, ...newPapers]);
      shakeRef.current = 0.35;
    }
  }, [gameState.paperBurstTrigger, gameState.paperBurstOrigin]);

  // Reset camera
  useEffect(() => {
    if (resetCamTrigger > 0) {
      camYaw.current = 0;
      camPitch.current = 0.35;
    }
  }, [resetCamTrigger]);

  // Keyboard & Mouse Listeners
  useEffect(() => {
    const onKeyDown = (e) => {
      const k = e.key.toLowerCase();
      keys.current[k] = true;
      if (gameState.isPaused || gameState.dialogueOpen || gameState.phase !== 'playing') return;

      if (k === 'e') handleInteract();
      if (k === 'f') handleCrumple();
      if (k === 'q') handleDrop();
      if (k === 'v') handleSlap();
      if (k === 't') onAction('OPEN_DIALOGUE');
      if (k === 'r') {
        camYaw.current = 0;
        camPitch.current = 0.35;
      }
      if (e.code === 'Space' && dashCooldown.current <= 0) {
        dashCooldown.current = 1.2;
        const forward = new THREE.Vector3(
          -Math.sin(playerRot.current),
          0,
          -Math.cos(playerRot.current)
        );
        playerPos.current.addScaledVector(forward, 2.4);
        soundEngine.playDash();
      }
    };

    const onKeyUp = (e) => {
      keys.current[e.key.toLowerCase()] = false;
    };

    const onMouseMove = (e) => {
      if (gameState.isPaused || gameState.dialogueOpen || gameState.phase !== 'playing') return;
      if (e.buttons === 2 || document.pointerLockElement) {
        camYaw.current -= e.movementX * 0.005;
        camPitch.current = Math.max(0.15, Math.min(0.85, camPitch.current + e.movementY * 0.005));
      }
    };

    const onMouseDown = (e) => {
      if (gameState.isPaused || gameState.dialogueOpen || gameState.phase !== 'playing') return;
      if (e.button === 0 && e.target.tagName === 'CANVAS') {
        handleThrow();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mousedown', onMouseDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
    };
  });

  const handleInteract = () => {
    const p = playerPos.current;
    // Check file stacks
    for (const stack of gameState.fileStacks) {
      if (stack.count > 0) {
        const dist = p.distanceTo(new THREE.Vector3(...stack.position));
        if (dist < 2.3) {
          setPlayerAnim('pickup');
          setTimeout(() => setPlayerAnim('idle'), 300);
          onAction('PICKUP_FILE', stack.id);
          return;
        }
      }
    }
    // Check Printer
    if (p.distanceTo(new THREE.Vector3(12, 0, -9)) < 2.8) {
      onAction('PRINTER_AVALANCHE', [12, 1.2, -9]);
      return;
    }
    // Check Coffee
    if (p.distanceTo(new THREE.Vector3(-13, 0, 9)) < 2.8) {
      onAction('DRINK_COFFEE');
      return;
    }
    // Check Boss or Colleagues for Dialogue
    if (p.distanceTo(bossPosRef.current) < 3.2) {
      onAction('OPEN_DIALOGUE');
      return;
    }
  };

  const handleCrumple = () => {
    if (gameState.carriedFiles > 0) {
      setPlayerAnim('crumple');
      setTimeout(() => setPlayerAnim('idle'), 350);
      onAction('CRUMPLE_FILE');
    }
  };

  const handleDrop = () => {
    if (gameState.carriedFiles > 0) {
      onAction('DROP_FILES');
    }
  };

  const handleThrow = () => {
    if (gameState.paperBalls <= 0) return;
    setPlayerAnim('throw');
    setTimeout(() => setPlayerAnim('idle'), 280);
    onAction('THROW_PAPER');

    const dir = new THREE.Vector3(
      -Math.sin(camYaw.current),
      0.22,
      -Math.cos(camYaw.current)
    ).normalize();

    const startPos = playerPos.current.clone().add(new THREE.Vector3(0, 1.4, 0));
    setBalls((prev) => [
      ...prev,
      {
        id: Date.now() + Math.random(),
        pos: [startPos.x, startPos.y, startPos.z],
        vel: [dir.x * 18, dir.y * 12 + 3, dir.z * 18],
      },
    ]);
  };

  const handleSlap = () => {
    if (slapCooldown.current > 0) return;
    slapCooldown.current = 0.8;
    setPlayerAnim('slap');
    setTimeout(() => setPlayerAnim('idle'), 320);

    const p = playerPos.current;
    if (p.distanceTo(bossPosRef.current) < 2.8) {
      setBossAnim('slap_hit');
      setSlapStarPos([bossPosRef.current.x, bossPosRef.current.y, bossPosRef.current.z]);
      setTimeout(() => {
        setBossAnim('idle');
        setSlapStarPos(null);
      }, 900);
      shakeRef.current = 0.3;
      onAction('SLAP_TARGET', 'boss');
      return;
    }
    if (p.distanceTo(dashPosRef.current) < 2.8) {
      setDashAnim('slap_hit');
      setSlapStarPos([dashPosRef.current.x, dashPosRef.current.y, dashPosRef.current.z]);
      setTimeout(() => {
        setDashAnim('idle');
        setSlapStarPos(null);
      }, 900);
      shakeRef.current = 0.25;
      onAction('SLAP_TARGET', 'dash');
      return;
    }
    if (p.distanceTo(gopherPosRef.current) < 2.8) {
      setGopherAnim('slap_hit');
      setSlapStarPos([gopherPosRef.current.x, gopherPosRef.current.y, gopherPosRef.current.z]);
      setTimeout(() => {
        setGopherAnim('idle');
        setSlapStarPos(null);
      }, 900);
      shakeRef.current = 0.25;
      onAction('SLAP_TARGET', 'gopher');
      return;
    }
    soundEngine.playSlap();
  };

  useFrame((state, delta) => {
    if (gameState.isPaused || gameState.phase !== 'playing') return;

    const dt = Math.min(delta, 0.05);
    if (dashCooldown.current > 0) dashCooldown.current -= dt;
    if (slapCooldown.current > 0) slapCooldown.current -= dt;

    // 1. Player Movement
    if (!gameState.dialogueOpen) {
      let moveX = mobileInput.x || 0;
      let moveZ = mobileInput.y || 0;
      if (keys.current['w'] || keys.current['arrowup']) moveZ -= 1;
      if (keys.current['s'] || keys.current['arrowdown']) moveZ += 1;
      if (keys.current['a'] || keys.current['arrowleft']) moveX -= 1;
      if (keys.current['d'] || keys.current['arrowright']) moveX += 1;

      const isMoving = Math.abs(moveX) > 0.05 || Math.abs(moveZ) > 0.05;
      const isRunning = keys.current['shift'] || gameState.coffeeBoost;

      if (isMoving) {
        const speed = (isRunning ? 8.5 : 5.2) * (gameState.coffeeBoost ? 1.45 : 1);
        const inputVec = new THREE.Vector3(moveX, 0, moveZ).normalize();
        inputVec.applyAxisAngle(new THREE.Vector3(0, 1, 0), camYaw.current);

        const nextPos = playerPos.current.clone().addScaledVector(inputVec, speed * dt);
        // Office wall boundaries
        nextPos.x = Math.max(-14.8, Math.min(14.8, nextPos.x));
        nextPos.z = Math.max(-11.8, Math.min(11.8, nextPos.z));
        playerPos.current.copy(nextPos);
        playerRot.current = Math.atan2(-inputVec.x, -inputVec.z);

        if (playerAnim === 'idle' || playerAnim === 'walk' || playerAnim === 'run') {
          setPlayerAnim(isRunning ? 'run' : 'walk');
        }

        footstepTimer.current -= dt;
        if (footstepTimer.current <= 0) {
          soundEngine.playFootstep(isRunning);
          footstepTimer.current = isRunning ? 0.22 : 0.36;
        }
      } else if (playerAnim === 'walk' || playerAnim === 'run') {
        setPlayerAnim('idle');
      }
    }

    // 2. Boss AI
    const t = state.clock.getElapsedTime();
    if (gameState.isRageMode) {
      const toPlayer = playerPos.current.clone().sub(bossPosRef.current);
      if (toPlayer.length() > 1.5) {
        toPlayer.normalize();
        bossPosRef.current.addScaledVector(toPlayer, 5.2 * dt);
        setBossRot(Math.atan2(toPlayer.x, toPlayer.z));
        setBossAnim('chase');
      }
    } else {
      const targetX = -7 + Math.sin(t * 0.45) * 4.5;
      const targetZ = -4 + Math.cos(t * 0.35) * 3.0;
      const target = new THREE.Vector3(targetX, 0, targetZ);
      const diff = target.sub(bossPosRef.current);
      if (diff.length() > 0.2) {
        diff.normalize();
        bossPosRef.current.addScaledVector(diff, 2.2 * dt);
        setBossRot(Math.atan2(diff.x, diff.z));
        if (bossAnim !== 'slap_hit' && bossAnim !== 'hit') setBossAnim('walk');
      }
    }
    setBossPos([bossPosRef.current.x, bossPosRef.current.y, bossPosRef.current.z]);

    // Gopher subtle patrol
    gopherPosRef.current.x = -5 + Math.sin(t * 0.6) * 1.5;
    setGopherPos([gopherPosRef.current.x, 0, gopherPosRef.current.z]);

    // 3. Paper Ball Physics
    if (balls.length > 0) {
      setBalls((prev) =>
        prev
          .map((b) => {
            const nx = b.pos[0] + b.vel[0] * dt;
            const ny = b.pos[1] + b.vel[1] * dt;
            const nz = b.pos[2] + b.vel[2] * dt;
            const nvy = b.vel[1] - 18 * dt;
            const bVec = new THREE.Vector3(nx, ny, nz);

            // Hit Boss
            if (bVec.distanceTo(bossPosRef.current.clone().add(new THREE.Vector3(0, 1, 0))) < 1.0) {
              setBossAnim('hit');
              setTimeout(() => setBossAnim('idle'), 700);
              shakeRef.current = 0.2;
              onAction('HIT_TARGET', 'boss');
              return null;
            }
            // Hit Dash
            if (bVec.distanceTo(dashPosRef.current.clone().add(new THREE.Vector3(0, 0.9, 0))) < 0.9) {
              setDashAnim('hit');
              setTimeout(() => setDashAnim('idle'), 700);
              onAction('HIT_TARGET', 'dash');
              return null;
            }
            // Hit Gopher
            if (bVec.distanceTo(gopherPosRef.current.clone().add(new THREE.Vector3(0, 0.9, 0))) < 0.9) {
              setGopherAnim('hit');
              setTimeout(() => setGopherAnim('idle'), 700);
              onAction('HIT_TARGET', 'gopher');
              return null;
            }

            if (ny < 0.1 || Math.abs(nx) > 15.5 || Math.abs(nz) > 12.5) return null;
            return { ...b, pos: [nx, ny, nz], vel: [b.vel[0], nvy, b.vel[2]] };
          })
          .filter(Boolean)
      );
    }

    // 4. Flying Paper Particles
    if (flyingPapers.length > 0) {
      setFlyingPapers((prev) =>
        prev
          .map((p) => {
            if (p.life <= 0) return null;
            return {
              ...p,
              pos: [
                p.pos[0] + p.vel[0] * dt,
                Math.max(0.05, p.pos[1] + p.vel[1] * dt),
                p.pos[2] + p.vel[2] * dt,
              ],
              vel: [p.vel[0] * 0.98, p.vel[1] - 9.8 * dt, p.vel[2] * 0.98],
              rot: [p.rot[0] + 2 * dt, p.rot[1] + 3 * dt, p.rot[2] + 1.5 * dt],
              life: p.life - dt,
            };
          })
          .filter(Boolean)
      );
    }

    // 5. Third-Person Camera Follow with wall clamping
    const camDist = 6.5;
    const targetCamX = playerPos.current.x + Math.sin(camYaw.current) * camDist * Math.cos(camPitch.current);
    const targetCamY = playerPos.current.y + 2.0 + Math.sin(camPitch.current) * camDist;
    const targetCamZ = playerPos.current.z + Math.cos(camYaw.current) * camDist * Math.cos(camPitch.current);

    const clampedX = Math.max(-15.2, Math.min(15.2, targetCamX));
    const clampedZ = Math.max(-12.2, Math.min(12.2, targetCamZ));

    if (shakeRef.current > 0) {
      shakeRef.current = Math.max(0, shakeRef.current - dt * 1.5);
    }
    const shakeX = (Math.random() - 0.5) * shakeRef.current;
    const shakeY = (Math.random() - 0.5) * shakeRef.current;

    camera.position.lerp(new THREE.Vector3(clampedX + shakeX, targetCamY + shakeY, clampedZ), 0.15);
    camera.lookAt(playerPos.current.x, playerPos.current.y + 1.2, playerPos.current.z);
  });

  return (
    <>
      <ambientLight intensity={0.65} />
      <directionalLight
        position={[10, 18, 10]}
        intensity={1.2}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />

      <OfficeEnvironment fileStacks={gameState.fileStacks} coffeeActive={gameState.coffeeBoost} />

      {/* Playable Chrome Dino */}
      <group
        position={[playerPos.current.x, playerPos.current.y, playerPos.current.z]}
        rotation={[0, playerRot.current + Math.PI, 0]}
      >
        <ChromeDino
          state={playerAnim}
          carriedFiles={gameState.carriedFiles}
          paperBalls={gameState.paperBalls}
          speech={gameState.playerSpeech}
        />
      </group>

      {/* Boss Android Bot */}
      <group position={bossPos} rotation={[0, bossRot, 0]}>
        <AndroidBot
          state={bossAnim}
          isRage={gameState.isRageMode}
          speech={gameState.bossSpeech}
        />
      </group>

      {/* Colleague Flutter Dash */}
      <group position={[6, 0, -0.5]} rotation={[0, -Math.PI / 2, 0]}>
        <FlutterDash
          state={gameState.coworkersLaughing ? 'laugh' : dashAnim}
          speech={gameState.dashSpeech}
        />
      </group>

      {/* Colleague Go Gopher */}
      <group position={gopherPos} rotation={[0, Math.PI / 3, 0]}>
        <GoGopher
          state={gameState.coworkersLaughing ? 'laugh' : gopherAnim}
          speech={gameState.gopherSpeech}
        />
      </group>

      {balls.map((b) => (
        <PaperBall key={b.id} ball={b} />
      ))}

      {flyingPapers.map((p) => (
        <FlyingPaper key={p.id} p={p} />
      ))}

      <SlapStars pos={slapStarPos} />
    </>
  );
}

export function GameScene(props) {
  return (
    <div style={{ width: '100%', height: '100%' }} onContextMenu={(e) => e.preventDefault()}>
      <Canvas shadows camera={{ position: [0, 5, 12], fov: 55 }}>
        <color attach="background" args={['#bae6fd']} />
        <World {...props} />
      </Canvas>
    </div>
  );
}
