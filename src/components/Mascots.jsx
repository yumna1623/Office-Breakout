import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';

function SpeechBubble({ text, color = '#ffffff', textColor = '#111827' }) {
  if (!text) return null;
  return (
    <Html position={[0, 2.7, 0]} center distanceFactor={10} zIndexRange={[100, 0]}>
      <div
        style={{
          background: color,
          color: textColor,
          padding: '8px 14px',
          borderRadius: '14px',
          fontWeight: 800,
          fontSize: '13px',
          maxWidth: '220px',
          textAlign: 'center',
          boxShadow: '0 6px 20px rgba(0,0,0,0.35)',
          border: '2px solid #111827',
          whiteSpace: 'pre-wrap',
          pointerEvents: 'none',
          fontFamily: 'system-ui, -apple-system, sans-serif',
        }}
      >
        {text}
      </div>
    </Html>
  );
}

export function ChromeDino({
  state = 'idle',
  carriedFiles = 0,
  paperBalls = 0,
  speech = '',
}) {
  const rootRef = useRef();
  const headRef = useRef();
  const leftLegRef = useRef();
  const rightLegRef = useRef();
  const leftArmRef = useRef();
  const rightArmRef = useRef();
  const tailRef = useRef();

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (!rootRef.current) return;

    const isMoving = state === 'walk' || state === 'run';
    const speed = state === 'run' ? 14 : 8;
    const amp = state === 'run' ? 0.65 : 0.4;

    // Legs
    if (leftLegRef.current && rightLegRef.current) {
      if (isMoving) {
        leftLegRef.current.rotation.x = Math.sin(t * speed) * amp;
        rightLegRef.current.rotation.x = -Math.sin(t * speed) * amp;
      } else {
        leftLegRef.current.rotation.x = 0;
        rightLegRef.current.rotation.x = 0;
      }
    }

    // Tail
    if (tailRef.current) {
      tailRef.current.rotation.y = Math.sin(t * (isMoving ? 10 : 3)) * 0.2;
    }

    // Body bob
    rootRef.current.position.y = isMoving
      ? Math.abs(Math.sin(t * speed)) * 0.12
      : Math.sin(t * 2.5) * 0.03;

    // Head
    if (headRef.current) {
      if (state === 'talk' || state === 'angry') {
        headRef.current.rotation.x = Math.sin(t * 14) * 0.12;
      } else if (state === 'pickup') {
        headRef.current.rotation.x = 0.5;
      } else if (state === 'shocked') {
        headRef.current.rotation.x = -0.25;
      } else {
        headRef.current.rotation.x = Math.sin(t * 2) * 0.04;
      }
    }

    // Arms
    if (leftArmRef.current && rightArmRef.current) {
      if (state === 'slap') {
        rightArmRef.current.rotation.x = -1.4;
        rightArmRef.current.rotation.y = Math.sin(t * 25) * 1.2;
      } else if (state === 'throw') {
        rightArmRef.current.rotation.x = -1.8;
        rightArmRef.current.rotation.y = 0;
      } else if (state === 'crumple') {
        leftArmRef.current.rotation.x = -1.0;
        rightArmRef.current.rotation.x = -1.0;
        leftArmRef.current.rotation.z = Math.sin(t * 20) * 0.25;
        rightArmRef.current.rotation.z = -Math.sin(t * 20) * 0.25;
      } else if (carriedFiles > 0) {
        leftArmRef.current.rotation.x = -0.9;
        rightArmRef.current.rotation.x = -0.9;
        leftArmRef.current.rotation.z = 0;
        rightArmRef.current.rotation.z = 0;
      } else if (state === 'victory') {
        leftArmRef.current.rotation.x = -2.4;
        rightArmRef.current.rotation.x = -2.4;
      } else {
        leftArmRef.current.rotation.x = isMoving ? -Math.sin(t * speed) * 0.4 : -0.2;
        rightArmRef.current.rotation.x = isMoving ? Math.sin(t * speed) * 0.4 : -0.2;
        leftArmRef.current.rotation.z = 0;
        rightArmRef.current.rotation.z = 0;
      }
    }
  });

  const dinoGreen = '#4ade80';
  const dinoDark = '#166534';

  return (
    <group>
      <SpeechBubble text={speech} color="#fef08a" />
      <group ref={rootRef}>
        {/* Torso */}
        <mesh position={[0, 0.95, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.75, 0.85, 0.55]} />
          <meshStandardMaterial color={dinoGreen} roughness={0.6} />
        </mesh>

        {/* Belly */}
        <mesh position={[0, 0.9, 0.25]} castShadow>
          <boxGeometry args={[0.52, 0.65, 0.1]} />
          <meshStandardMaterial color="#bbf7d0" roughness={0.7} />
        </mesh>

        {/* Tie (Employee!) */}
        <mesh position={[0, 0.95, 0.31]} castShadow>
          <boxGeometry args={[0.12, 0.42, 0.04]} />
          <meshStandardMaterial color="#ef4444" />
        </mesh>

        {/* Tail */}
        <group ref={tailRef} position={[0, 0.75, -0.35]}>
          <mesh position={[0, 0, -0.28]} rotation={[0.3, 0, 0]} castShadow>
            <boxGeometry args={[0.35, 0.35, 0.65]} />
            <meshStandardMaterial color={dinoGreen} />
          </mesh>
        </group>

        {/* Head */}
        <group ref={headRef} position={[0, 1.62, 0.12]}>
          <mesh castShadow>
            <boxGeometry args={[0.68, 0.56, 0.78]} />
            <meshStandardMaterial color={dinoGreen} />
          </mesh>
          {/* Snout */}
          <mesh position={[0, -0.05, 0.42]} castShadow>
            <boxGeometry args={[0.56, 0.36, 0.3]} />
            <meshStandardMaterial color={dinoGreen} />
          </mesh>
          {/* Eyes */}
          <mesh position={[-0.22, 0.12, 0.4]}>
            <boxGeometry args={[0.14, 0.14, 0.06]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
          <mesh position={[0.22, 0.12, 0.4]}>
            <boxGeometry args={[0.14, 0.14, 0.06]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
          <mesh position={[-0.22, 0.12, 0.44]}>
            <boxGeometry args={[0.07, 0.07, 0.04]} />
            <meshStandardMaterial color="#111827" />
          </mesh>
          <mesh position={[0.22, 0.12, 0.44]}>
            <boxGeometry args={[0.07, 0.07, 0.04]} />
            <meshStandardMaterial color="#111827" />
          </mesh>
          {/* Spikes */}
          <mesh position={[0, 0.32, -0.1]} castShadow>
            <boxGeometry args={[0.12, 0.14, 0.16]} />
            <meshStandardMaterial color={dinoDark} />
          </mesh>
        </group>

        {/* Left Arm */}
        <group ref={leftArmRef} position={[-0.46, 1.15, 0.1]}>
          <mesh position={[0, -0.18, 0.12]} castShadow>
            <boxGeometry args={[0.16, 0.42, 0.16]} />
            <meshStandardMaterial color={dinoGreen} />
          </mesh>
        </group>

        {/* Right Arm */}
        <group ref={rightArmRef} position={[0.46, 1.15, 0.1]}>
          <mesh position={[0, -0.18, 0.12]} castShadow>
            <boxGeometry args={[0.16, 0.42, 0.16]} />
            <meshStandardMaterial color={dinoGreen} />
          </mesh>
          {paperBalls > 0 && (
            <mesh position={[0, -0.35, 0.24]} castShadow>
              <dodecahedronGeometry args={[0.13, 0]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.9} />
            </mesh>
          )}
        </group>

        {/* Carried Files Stack */}
        {carriedFiles > 0 && (
          <group position={[0, 1.05, 0.52]}>
            {Array.from({ length: Math.min(carriedFiles, 5) }).map((_, i) => (
              <mesh key={i} position={[0, i * 0.07, 0]} castShadow>
                <boxGeometry args={[0.44, 0.05, 0.32]} />
                <meshStandardMaterial color={i % 2 === 0 ? '#f8fafc' : '#fde047'} />
              </mesh>
            ))}
          </group>
        )}

        {/* Legs */}
        <group ref={leftLegRef} position={[-0.22, 0.48, 0]}>
          <mesh position={[0, -0.24, 0]} castShadow>
            <boxGeometry args={[0.24, 0.48, 0.28]} />
            <meshStandardMaterial color={dinoDark} />
          </mesh>
        </group>
        <group ref={rightLegRef} position={[0.22, 0.48, 0]}>
          <mesh position={[0, -0.24, 0]} castShadow>
            <boxGeometry args={[0.24, 0.48, 0.28]} />
            <meshStandardMaterial color={dinoDark} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

export function AndroidBot({ state = 'idle', isRage = false, speech = '' }) {
  const rootRef = useRef();
  const leftArmRef = useRef();
  const rightArmRef = useRef();
  const leftLegRef = useRef();
  const rightLegRef = useRef();

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (!rootRef.current) return;

    const isMoving = state === 'walk' || state === 'chase';
    const speed = state === 'chase' ? 13 : 6;

    if (leftLegRef.current && rightLegRef.current) {
      leftLegRef.current.rotation.x = isMoving ? Math.sin(t * speed) * 0.5 : 0;
      rightLegRef.current.rotation.x = isMoving ? -Math.sin(t * speed) * 0.5 : 0;
    }

    if (leftArmRef.current && rightArmRef.current) {
      if (state === 'angry' || isRage) {
        leftArmRef.current.rotation.x = -2.2 + Math.sin(t * 16) * 0.3;
        rightArmRef.current.rotation.x = -2.2 - Math.sin(t * 16) * 0.3;
      } else if (state === 'slap_hit' || state === 'hit') {
        leftArmRef.current.rotation.x = -0.8;
        rightArmRef.current.rotation.x = -0.8;
      } else {
        leftArmRef.current.rotation.x = isMoving ? -Math.sin(t * speed) * 0.4 : 0;
        rightArmRef.current.rotation.x = isMoving ? Math.sin(t * speed) * 0.4 : 0;
      }
    }

    if (state === 'hit' || state === 'slap_hit') {
      rootRef.current.rotation.x = -0.28;
      rootRef.current.rotation.z = Math.sin(t * 30) * 0.15;
    } else {
      rootRef.current.rotation.x = 0;
      rootRef.current.rotation.z = 0;
      rootRef.current.position.y = isMoving
        ? Math.abs(Math.sin(t * speed)) * 0.1
        : Math.sin(t * 2) * 0.03;
    }
  });

  const bodyColor = isRage || state === 'angry' ? '#ef4444' : '#a3e635';

  return (
    <group>
      <SpeechBubble
        text={speech}
        color={isRage ? '#fee2e2' : '#ffffff'}
        textColor={isRage ? '#991b1b' : '#111827'}
      />
      <group ref={rootRef}>
        {/* Body Cylinder */}
        <mesh position={[0, 1.0, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.48, 0.48, 0.95, 16]} />
          <meshStandardMaterial color={bodyColor} roughness={0.4} />
        </mesh>

        {/* Boss Tie */}
        <mesh position={[0, 1.02, 0.48]} castShadow>
          <boxGeometry args={[0.14, 0.5, 0.05]} />
          <meshStandardMaterial color="#1d4ed8" />
        </mesh>

        {/* Dome Head */}
        <mesh position={[0, 1.56, 0]} castShadow>
          <sphereGeometry args={[0.48, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={bodyColor} roughness={0.4} />
        </mesh>

        {/* Antennae */}
        <mesh position={[-0.22, 2.02, 0]} rotation={[0, 0, 0.35]} castShadow>
          <cylinderGeometry args={[0.03, 0.03, 0.28, 8]} />
          <meshStandardMaterial color={bodyColor} />
        </mesh>
        <mesh position={[0.22, 2.02, 0]} rotation={[0, 0, -0.35]} castShadow>
          <cylinderGeometry args={[0.03, 0.03, 0.28, 8]} />
          <meshStandardMaterial color={bodyColor} />
        </mesh>

        {/* Eyes */}
        <mesh position={[-0.18, 1.72, 0.4]}>
          <sphereGeometry args={[0.06, 8, 8]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0.18, 1.72, 0.4]}>
          <sphereGeometry args={[0.06, 8, 8]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>

        {/* Arms */}
        <group ref={leftArmRef} position={[-0.6, 1.25, 0]}>
          <mesh position={[0, -0.25, 0]} castShadow>
            <cylinderGeometry args={[0.11, 0.11, 0.6, 10]} />
            <meshStandardMaterial color={bodyColor} />
          </mesh>
        </group>
        <group ref={rightArmRef} position={[0.6, 1.25, 0]}>
          <mesh position={[0, -0.25, 0]} castShadow>
            <cylinderGeometry args={[0.11, 0.11, 0.6, 10]} />
            <meshStandardMaterial color={bodyColor} />
          </mesh>
        </group>

        {/* Legs */}
        <group ref={leftLegRef} position={[-0.2, 0.5, 0]}>
          <mesh position={[0, -0.25, 0]} castShadow>
            <cylinderGeometry args={[0.12, 0.12, 0.5, 10]} />
            <meshStandardMaterial color={bodyColor} />
          </mesh>
        </group>
        <group ref={rightLegRef} position={[0.2, 0.5, 0]}>
          <mesh position={[0, -0.25, 0]} castShadow>
            <cylinderGeometry args={[0.12, 0.12, 0.5, 10]} />
            <meshStandardMaterial color={bodyColor} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

export function FlutterDash({ state = 'idle', speech = '' }) {
  const rootRef = useRef();
  const leftWingRef = useRef();
  const rightWingRef = useRef();

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (!rootRef.current) return;

    if (state === 'laugh') {
      rootRef.current.position.y = Math.abs(Math.sin(t * 14)) * 0.2;
      rootRef.current.rotation.z = Math.sin(t * 14) * 0.12;
    } else if (state === 'hit' || state === 'slap_hit') {
      rootRef.current.rotation.x = -0.35;
    } else {
      rootRef.current.position.y = Math.sin(t * 2.5) * 0.04;
      rootRef.current.rotation.x = 0;
      rootRef.current.rotation.z = 0;
    }

    if (leftWingRef.current && rightWingRef.current) {
      const flap = state === 'laugh' || state === 'shocked' ? Math.sin(t * 18) * 0.6 : Math.sin(t * 3) * 0.15;
      leftWingRef.current.rotation.z = flap;
      rightWingRef.current.rotation.z = -flap;
    }
  });

  return (
    <group>
      <SpeechBubble text={speech} color="#e0f2fe" />
      <group ref={rootRef}>
        {/* Plump Bird Body */}
        <mesh position={[0, 0.85, 0]} castShadow>
          <sphereGeometry args={[0.52, 16, 14]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.5} />
        </mesh>
        {/* Belly */}
        <mesh position={[0, 0.78, 0.32]} castShadow>
          <sphereGeometry args={[0.34, 12, 12]} />
          <meshStandardMaterial color="#e0f2fe" />
        </mesh>
        {/* Crest */}
        <mesh position={[0, 1.42, 0]} castShadow>
          <coneGeometry args={[0.12, 0.28, 8]} />
          <meshStandardMaterial color="#0284c7" />
        </mesh>
        {/* Beak */}
        <mesh position={[0, 0.9, 0.54]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <coneGeometry args={[0.12, 0.24, 8]} />
          <meshStandardMaterial color="#fbbf24" />
        </mesh>
        {/* Eyes */}
        <mesh position={[-0.18, 1.02, 0.42]}>
          <sphereGeometry args={[0.08, 8, 8]} />
          <meshStandardMaterial color="#111827" />
        </mesh>
        <mesh position={[0.18, 1.02, 0.42]}>
          <sphereGeometry args={[0.08, 8, 8]} />
          <meshStandardMaterial color="#111827" />
        </mesh>
        {/* Wings */}
        <group ref={leftWingRef} position={[-0.5, 0.9, 0]}>
          <mesh position={[-0.12, -0.05, 0]} castShadow>
            <boxGeometry args={[0.24, 0.36, 0.28]} />
            <meshStandardMaterial color="#0284c7" />
          </mesh>
        </group>
        <group ref={rightWingRef} position={[0.5, 0.9, 0]}>
          <mesh position={[0.12, -0.05, 0]} castShadow>
            <boxGeometry args={[0.24, 0.36, 0.28]} />
            <meshStandardMaterial color="#0284c7" />
          </mesh>
        </group>
        {/* Feet */}
        <mesh position={[-0.18, 0.25, 0.05]} castShadow>
          <boxGeometry args={[0.14, 0.3, 0.2]} />
          <meshStandardMaterial color="#f59e0b" />
        </mesh>
        <mesh position={[0.18, 0.25, 0.05]} castShadow>
          <boxGeometry args={[0.14, 0.3, 0.2]} />
          <meshStandardMaterial color="#f59e0b" />
        </mesh>
      </group>
    </group>
  );
}

export function GoGopher({ state = 'idle', speech = '' }) {
  const rootRef = useRef();

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (!rootRef.current) return;

    if (state === 'laugh') {
      rootRef.current.position.y = Math.abs(Math.sin(t * 14)) * 0.2;
    } else if (state === 'walk') {
      rootRef.current.position.y = Math.abs(Math.sin(t * 8)) * 0.08;
    } else if (state === 'hit' || state === 'slap_hit') {
      rootRef.current.rotation.x = -0.35;
    } else {
      rootRef.current.position.y = Math.sin(t * 2.2) * 0.03;
      rootRef.current.rotation.x = 0;
    }
  });

  return (
    <group>
      <SpeechBubble text={speech} color="#cffafe" />
      <group ref={rootRef}>
        {/* Body */}
        <mesh position={[0, 0.8, 0]} castShadow>
          <capsuleGeometry args={[0.42, 0.55, 8, 14]} />
          <meshStandardMaterial color="#22d3ee" roughness={0.5} />
        </mesh>
        {/* Ears */}
        <mesh position={[-0.32, 1.38, 0]} castShadow>
          <sphereGeometry args={[0.14, 10, 10]} />
          <meshStandardMaterial color="#0891b2" />
        </mesh>
        <mesh position={[0.32, 1.38, 0]} castShadow>
          <sphereGeometry args={[0.14, 10, 10]} />
          <meshStandardMaterial color="#0891b2" />
        </mesh>
        {/* Eyes */}
        <mesh position={[-0.16, 1.14, 0.38]}>
          <sphereGeometry args={[0.1, 10, 10]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0.16, 1.14, 0.38]}>
          <sphereGeometry args={[0.1, 10, 10]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        <mesh position={[-0.16, 1.14, 0.46]}>
          <sphereGeometry args={[0.04, 8, 8]} />
          <meshStandardMaterial color="#111827" />
        </mesh>
        <mesh position={[0.16, 1.14, 0.46]}>
          <sphereGeometry args={[0.04, 8, 8]} />
          <meshStandardMaterial color="#111827" />
        </mesh>
        {/* Nose */}
        <mesh position={[0, 1.0, 0.44]}>
          <sphereGeometry args={[0.08, 8, 8]} />
          <meshStandardMaterial color="#fb7185" />
        </mesh>
        {/* Buck Teeth */}
        <mesh position={[-0.05, 0.88, 0.43]}>
          <boxGeometry args={[0.08, 0.12, 0.04]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0.05, 0.88, 0.43]}>
          <boxGeometry args={[0.08, 0.12, 0.04]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
      </group>
    </group>
  );
}
