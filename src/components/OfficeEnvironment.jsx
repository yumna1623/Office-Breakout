import React from 'react';

function Desk({ position, rotation = [0, 0, 0], color = '#d97706', hasMonitor = true }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Tabletop */}
      <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 0.1, 1.1]} />
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>
      {/* Legs */}
      {[
        [-0.95, 0.39, -0.45],
        [0.95, 0.39, -0.45],
        [-0.95, 0.39, 0.45],
        [0.95, 0.39, 0.45],
      ].map((pos, idx) => (
        <mesh key={idx} position={pos} castShadow>
          <boxGeometry args={[0.1, 0.78, 0.1]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
      ))}
      {hasMonitor && (
        <group position={[0, 0.83, -0.25]}>
          <mesh position={[0, 0.28, 0]} castShadow>
            <boxGeometry args={[0.85, 0.52, 0.06]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          <mesh position={[0, 0.28, 0.035]}>
            <planeGeometry args={[0.78, 0.45]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.35} />
          </mesh>
          <mesh position={[0, 0.04, 0]}>
            <boxGeometry args={[0.15, 0.12, 0.15]} />
            <meshStandardMaterial color="#475569" />
          </mesh>
          {/* Keyboard */}
          <mesh position={[0, 0.02, 0.35]}>
            <boxGeometry args={[0.5, 0.03, 0.18]} />
            <meshStandardMaterial color="#cbd5e1" />
          </mesh>
        </group>
      )}
    </group>
  );
}

function Chair({ position, rotation = [0, 0, 0], color = '#2563eb' }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.45, 0]} castShadow>
        <boxGeometry args={[0.55, 0.08, 0.55]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0, 0.78, -0.24]} castShadow>
        <boxGeometry args={[0.52, 0.62, 0.08]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0, 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.06, 0.44, 8]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
    </group>
  );
}

export function OfficeEnvironment({ fileStacks, coffeeActive }) {
  return (
    <group>
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[32, 26]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.85} />
      </mesh>

      {/* Walls */}
      {/* Back Wall */}
      <mesh position={[0, 2.5, -13]} receiveShadow>
        <boxGeometry args={[32, 5, 0.4]} />
        <meshStandardMaterial color="#f1f5f9" />
      </mesh>
      {/* Windows on Back Wall */}
      {[-8, 0, 8].map((x, i) => (
        <mesh key={i} position={[x, 2.8, -12.78]}>
          <planeGeometry args={[4.5, 2.2]} />
          <meshStandardMaterial color="#7dd3fc" emissive="#38bdf8" emissiveIntensity={0.4} />
        </mesh>
      ))}
      {/* Front Wall */}
      <mesh position={[0, 2.5, 13]} receiveShadow>
        <boxGeometry args={[32, 5, 0.4]} />
        <meshStandardMaterial color="#cbd5e1" />
      </mesh>
      {/* Left Wall */}
      <mesh position={[-16, 2.5, 0]} receiveShadow>
        <boxGeometry args={[0.4, 5, 26]} />
        <meshStandardMaterial color="#e2e8f0" />
      </mesh>
      {/* Right Wall */}
      <mesh position={[16, 2.5, 0]} receiveShadow>
        <boxGeometry args={[0.4, 5, 26]} />
        <meshStandardMaterial color="#e2e8f0" />
      </mesh>

      {/* Boss Cabin Partition */}
      <mesh position={[-10, 1.5, -6]} castShadow receiveShadow>
        <boxGeometry args={[10, 3, 0.2]} />
        <meshStandardMaterial color="#94a3b8" transparent opacity={0.5} />
      </mesh>
      {/* Boss Desk */}
      <Desk position={[-11, 0, -9.5]} color="#78350f" />
      <Chair position={[-11, 0, -10.6]} color="#dc2626" />

      {/* Employee Desk (Player) */}
      <Desk position={[0, 0, 3]} color="#f59e0b" />
      <Chair position={[0, 0, 4.1]} color="#16a34a" />

      {/* Colleague Desks */}
      <Desk position={[6, 0, -2]} color="#0284c7" />
      <Chair position={[6, 0, -0.9]} color="#0ea5e9" />

      <Desk position={[-5, 0, 3]} color="#0891b2" />
      <Chair position={[-5, 0, 4.1]} color="#06b6d4" />

      {/* Meeting Room Table */}
      <group position={[9, 0, 7]}>
        <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.5, 0.12, 2.2]} />
          <meshStandardMaterial color="#b45309" />
        </mesh>
        <Chair position={[-1.5, 0, -1.4]} />
        <Chair position={[1.5, 0, -1.4]} />
        <Chair position={[-1.5, 0, 1.4]} rotation={[0, Math.PI, 0]} />
        <Chair position={[1.5, 0, 1.4]} rotation={[0, Math.PI, 0]} />
      </group>

      {/* Printer Corner */}
      <group position={[12, 0, -9]}>
        <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.6, 1.2, 1.2]} />
          <meshStandardMaterial color="#475569" />
        </mesh>
        <mesh position={[0, 1.25, 0]} castShadow>
          <boxGeometry args={[1.2, 0.15, 0.9]} />
          <meshStandardMaterial color="#f8fafc" />
        </mesh>
      </group>

      {/* Coffee Station */}
      <group position={[-13, 0, 9]}>
        <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.8, 1.1, 1.1]} />
          <meshStandardMaterial color="#7c2d12" />
        </mesh>
        <mesh position={[-0.3, 1.35, 0]} castShadow>
          <boxGeometry args={[0.5, 0.55, 0.5]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        {!coffeeActive && (
          <mesh position={[0.4, 1.2, 0.1]} castShadow>
            <cylinderGeometry args={[0.12, 0.1, 0.22, 10]} />
            <meshStandardMaterial color="#facc15" emissive="#eab308" emissiveIntensity={0.4} />
          </mesh>
        )}
      </group>

      {/* File Cabinets & Trash Bins */}
      {[-14.5, -13.2].map((x, i) => (
        <mesh key={i} position={[x, 0.9, -11.5]} castShadow>
          <boxGeometry args={[0.9, 1.8, 0.9]} />
          <meshStandardMaterial color="#64748b" />
        </mesh>
      ))}
      {[
        [1.5, 3],
        [7.5, -2],
        [-3.5, 3],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.3, z]} castShadow>
          <cylinderGeometry args={[0.25, 0.2, 0.6, 10]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
      ))}

      {/* Interactive File Stacks */}
      {fileStacks.map((stack) =>
        stack.count > 0 ? (
          <group key={stack.id} position={stack.position}>
            {Array.from({ length: stack.count }).map((_, i) => (
              <mesh key={i} position={[0, 0.08 + i * 0.07, 0]} castShadow>
                <boxGeometry args={[0.5, 0.06, 0.38]} />
                <meshStandardMaterial color={i % 2 === 0 ? '#ffffff' : '#fef08a'} />
              </mesh>
            ))}
          </group>
        ) : null
      )}
    </group>
  );
}
