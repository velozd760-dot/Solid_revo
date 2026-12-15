import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { stations } from './maquetteStations';

const TURN = 2 * Math.PI;
const SEGMENTS = 64;
const BEVEL = { depth: .045, bevelEnabled: true, bevelThickness: .008, bevelSize: .008, bevelSegments: 2 };

function glassRim(shader) {
  shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', [
    'float rim = pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 2.5);',
    'diffuseColor.a *= 0.65 + 1.45 * rim;',
    'outgoingLight += vec3(0.34, 0.42, 0.49) * rim;',
    '#include <opaque_fragment>',
  ].join('\n'));
}
const profiles = [
  Array.from({ length: 41 }, (_, i) => {
    const angle = i * Math.PI / 40;
    return [Math.sin(angle), 1 - Math.cos(angle)];
  }),
  [[0, 0], [1, 0], [0, 2]],
  [[0, 0], [1, 0], [1, 2], [0, 2]],
];

function texture(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d'));
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

function createTextures() {
  const face = texture(512, 256, ctx => {
    ctx.fillStyle = '#dbad77';
    ctx.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 150; i++) {
      const y = i * 256 / 150;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(150, y + 5 * Math.sin(i), 375, y + 10 * Math.cos(i * .4), 512, y + 2);
      ctx.strokeStyle = i % 3 ? '#74432228' : '#fff2be80';
      ctx.stroke();
    }
  });
  const edge = texture(256, 80, ctx => {
    const colors = ['#a66c43', '#d7a97a', '#f0cb97', '#bd8856', '#e0b178'];
    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(0, i * 8, 256, 8);
    }
  });
  const diagram = texture(1200, 195, ctx => {
    ctx.strokeStyle = ctx.fillStyle = '#51321f';
    ctx.lineWidth = 4;
    ctx.font = 'bold 25px sans-serif';
    ctx.textAlign = 'center';
    [[135, 'Pilas AA 3×'], [420, 'Entrada USB-C 5 V'], [680, 'Interruptor'], [1000, 'Motores DC ×2']]
      .forEach(([x, label]) => ctx.fillText(label, x, 161));
    ctx.beginPath();
    ctx.moveTo(140, 75); ctx.lineTo(420, 75); ctx.lineTo(420, 100);
    ctx.moveTo(420, 75); ctx.lineTo(625, 75); ctx.lineTo(710, 49);
    ctx.moveTo(730, 75); ctx.lineTo(930, 75);
    ctx.moveTo(1056, 75); ctx.lineTo(1114, 75); ctx.lineTo(1114, 118); ctx.lineTo(100, 118); ctx.lineTo(100, 75);
    ctx.stroke();
    for (let i = 0; i < 6; i++) ctx.fillRect(88+i*13, i % 2 ? 64 : 48, 5, i % 2 ? 24 : 56);
    ctx.strokeRect(395, 90, 50, 19);
    [958, 1028].forEach(x => {ctx.beginPath(); ctx.arc(x, 75, 27, 0, TURN);ctx.stroke();ctx.fillText('M',x,84);});
  });
  const labels = stations.map(station => texture(512, 108, ctx => {
    ctx.fillStyle = '#fff9eb';
    ctx.fillRect(0, 0, 512, 108);
    ctx.strokeStyle = '#50371f';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, 506, 102);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#422c20';
    ctx.font = 'bold 48px sans-serif';
    ctx.fillText(station.name.toUpperCase(), 256, 48);
    ctx.font = '27px sans-serif';
    ctx.fillText('(Sólido de Revolución)', 256, 88);
  }));
  const rocker = texture(256, 128, ctx => {
    ctx.fillStyle = '#151b25'; ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.font = 'bold 34px sans-serif';
    ctx.fillText('ON',65,79); ctx.fillText('OFF',190,79);
  });
  return [face, edge, diagram, ...labels, rocker];
}

function Board({ size, position, maps }) {
  return <mesh castShadow receiveShadow position={position}>
    <boxGeometry args={size}/>
    {[1, 1, 0, 0, 1, 1].map((index, side) => <meshStandardMaterial key={side} attach={'material-' + side} map={maps[index]} roughness={.82}/>)}
  </mesh>;
}

function Block({ position, size, color, metalness = 0 }) {
  return <mesh castShadow receiveShadow position={position}><boxGeometry args={size}/><meshStandardMaterial color={color} metalness={metalness}/></mesh>;
}

function Motor({ x }) {
  const direction = x < 0 ? 1 : -1;
  const leads = useMemo(() => [-1, 1].map(side => new THREE.CatmullRomCurve3([
    new THREE.Vector3(.8, side*.09, .1), new THREE.Vector3(1.12, side*.1, .24),
    new THREE.Vector3(1.65, -.33, .6 + side*.11), new THREE.Vector3(2.25, -.37, 1.22 + side*.12),
    new THREE.Vector3(2.75, -.39, 1.7 + side*.11),
    new THREE.Vector3(2.8, -.5, 1.88 + side*.11),
  ])), []);
  return <group position={[x, .79, 1.35]} scale-x={direction}>
    {leads.map((path, i) => <mesh key={i} castShadow>
      <tubeGeometry args={[path, 24, .026, 8, false]}/>
      <meshStandardMaterial color={i ? '#aa171c' : '#1c2027'}/>
    </mesh>)}
    <Block position={[.37,-.28,0]} size={[.24,.56,.5]} color="#797878" metalness={.56}/>
    <Block position={[.37,-.54,0]} size={[.53,.06,.77]} color="#a0a6aa" metalness={.65}/>
    <Block position={[-.29, 0, 0]} size={[.88, .50, .57]} color="#e9af15"/>
    <Block position={[.45, 0, 0]} size={[.65, .43, .45]} color="#b7c3cd" metalness={.45}/>
    <Block position={[.80, 0, 0]} size={[.09, .45, .47]} color="#404756"/>
    <mesh position={[-.38, 0, .32]} rotation={[Math.PI/2, 0, 0]}>
      <cylinderGeometry args={[.11, .11, .16, 20]}/><meshStandardMaterial color="#f4ead5"/>
    </mesh>
  </group>;
}

function Print({ map, size, position, flat = false }) {
  return <mesh position={position} rotation-x={flat ? -Math.PI / 2 : 0}>
    <planeGeometry args={size}/><meshBasicMaterial map={map} transparent toneMapped={false}/>
  </mesh>;
}

function Model({ index, maps, rotor, ghost, dimensions }) {
  const station = stations[index];
  const points = profiles[index];
  const scale = [dimensions.radius / 4, dimensions.height / 8, dimensions.radius / 4];
  const shape = useMemo(() => {
    const outline = new THREE.Shape();
    outline.moveTo(0, 0);
    points.forEach(([radius, y]) => outline.lineTo(radius, y));
    outline.lineTo(0, 0);
    return outline;
  }, [points]);
  const lathe = useMemo(() => points.map(([r, y]) => new THREE.Vector2(r, y)), [points]);
  return (
    <group position-x={station.x}>
      <group position={[0, 1.79, .81]} rotation-y={Math.PI / 2}>
        <group ref={rotor}>
          <mesh castShadow receiveShadow position-y={-.06}>
            <cylinderGeometry args={[.72, .72, .12, 48]}/><meshStandardMaterial map={maps[0]}/>
          </mesh>
          <mesh castShadow receiveShadow scale={scale} rotation-y={-Math.PI / 2}>
            <extrudeGeometry args={[shape, BEVEL]}/>
            <meshStandardMaterial map={maps[0]} color="#e8be91" roughness={.9}/>
          </mesh>
        </group>
        <mesh ref={ghost} scale={scale}>
          <latheGeometry args={[lathe, SEGMENTS]}/>
          <meshPhysicalMaterial onBeforeCompile={glassRim} color={station.color} transparent roughness={.13} clearcoat={.8} depthWrite={false} side={THREE.DoubleSide}/>
        </mesh>
        <mesh position-y={scale[1]} scale-y={scale[1]}>
          <cylinderGeometry args={[.024, .024, 2.2, 12]}/><meshStandardMaterial color="#485465" metalness={.5}/>
        </mesh>
      </group>
      <group position={[0, 4.88, -1.31]}>
        {index === 0 && <mesh castShadow receiveShadow position-y={.237}>
          <cylinderGeometry args={[.55,.58,.48,48]}/><meshStandardMaterial map={maps[0]}/>
        </mesh>}
        <mesh castShadow receiveShadow position-y={index === 0 ? .48 : 0} scale={scale}>
          <latheGeometry args={[lathe, SEGMENTS]}/>
          <meshPhysicalMaterial color={station.color} roughness={.36} clearcoat={.32} bumpMap={maps[0]} bumpScale={.012}/>
        </mesh>
      </group>
    </group>
  );
}

export default function RevolutionMaquette({ running, onToggle, cameraView, dimensions, rpm, reducedMotion }) {
  const maps = useMemo(() => createTextures(), []);
  useEffect(() => () => maps.forEach(map => map.dispose()), [maps]);
  const rotors = useRef([]);
  const ghosts = useRef([]);
  const controls = useRef(null);
  const drive = useRef({ speed: 0, angle: 0, sweep: 0, powered: false, firstFrame: true });
  const { camera, invalidate, size } = useThree();
  const destination = useRef(null);
  const initialized = useRef(false);
  useEffect(() => {
    const station = stations[cameraView.preset];
    const aspect = size.width / size.height;
    const target = new THREE.Vector3(station?.x ?? 0, station ? 4.23 : 2.76, station ? 0 : .85);
    const distance = station ? Math.max(11.4, 6.5 / aspect) : Math.max(17.8, 21.5 / aspect);
    const offset = new THREE.Vector3(station ? .26 : .13, station ? .21 : .33, 1);
    const position = offset.normalize().multiplyScalar(distance).add(target);
    if (reducedMotion || !initialized.current) {
      camera.position.copy(position);
      controls.current.target.copy(target);
      controls.current.update();
      destination.current = null;
      initialized.current = true;
    } else {
      destination.current = { position, target };
    }
    invalidate();
  }, [camera, cameraView, size.width, size.height, reducedMotion, invalidate]);
  useEffect(() => {
    drive.current.firstFrame = true;
    invalidate();
  }, [running, reducedMotion, invalidate]);
  useFrame((_, elapsed) => {
    const goal = destination.current;
    if (goal) {
      const blend = 1 - Math.exp(-9 * Math.min(elapsed, .05));
      camera.position.lerp(goal.position, blend);
      controls.current.target.lerp(goal.target, blend);
      if (camera.position.distanceTo(goal.position) < .003) {
        camera.position.copy(goal.position);
        controls.current.target.copy(goal.target);
        destination.current = null;
      }
      controls.current.update();
      invalidate();
    }
    const state = drive.current;
    const dt = state.firstFrame ? 0 : Math.min(.05, elapsed);
    state.firstFrame = false;
    if (running && !state.powered && state.speed === 0) {
      state.sweep = 0;
      state.origin = state.angle;
    }
    state.powered = running;
    const targetSpeed = running && !reducedMotion ? rpm * TURN / 60 : 0;
    const change = (targetSpeed > 0 ? targetSpeed / 1.4 : 4 * TURN) * dt;
    state.speed = reducedMotion ? 0 : THREE.MathUtils.clamp(targetSpeed, state.speed - change, state.speed + change);
    state.angle = (state.angle + state.speed * dt) % TURN;
    state.sweep = Math.min(TURN, state.sweep + state.speed * dt);
    rotors.current.forEach((rotor, index) => {
      if (!rotor) return;
      rotor.rotation.y = state.angle;
      const mesh = ghosts.current[index];
      const steps = reducedMotion && running ? SEGMENTS : Math.floor(SEGMENTS * state.sweep / TURN);
      mesh.rotation.y = state.origin ?? 0;
      mesh.visible = steps > 0 && (running || state.speed > 0);
      // LatheGeometry orders its triangles by angular segment.
      mesh.geometry.setDrawRange(0, steps * (profiles[index].length - 1) * 6);
      const intensity = reducedMotion ? rpm / 240 : state.speed / (4 * TURN);
      mesh.material.opacity = (.19 + .32 * intensity) * (running ? 1 : Math.min(1, intensity * 5));
    });
    if (!reducedMotion && (running || state.speed > 0)) invalidate();
  });
  return (
    <>
      <color attach="background" args={['#f8fafc']}/>
      <hemisphereLight intensity={1.55} groundColor="#baa48e"/>
      <directionalLight castShadow position={[-6, 12, 7]} intensity={2.45} color="#fff3dc" shadow-radius={4}
        shadow-mapSize={[1024, 1024]} shadow-normalBias={.018} shadow-bias={-.00025}
        shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={9} shadow-camera-bottom={-9}/>
      <mesh receiveShadow rotation-x={-Math.PI/2} position-y={-.005}>
        <planeGeometry args={[50, 50]}/><shadowMaterial transparent opacity={.19}/>
      </mesh>
      <directionalLight position={[4, 4, -4]} intensity={1.2}/>
      <OrbitControls ref={controls} onStart={() => { destination.current = null; }} enableDamping dampingFactor={.13}
        minDistance={4} maxDistance={38} maxPolarAngle={Math.PI * .49}/>
      <Board size={[11.4, .22, 8.1]} position={[0, .11, 1.48]} maps={maps}/>
      <Board size={[11.4, .18, 2.45]} position={[0, .31, 4.29]} maps={maps}/>
      <Board size={[11.05, .20, 4.7]} position={[0, 1.57, 0]} maps={maps}/>
      <Board size={[11.05, .30, 2.6]} position={[0, 4.73, -1.15]} maps={maps}/>
      {[-5.1, 5.1].map(x => <group key={x}>
        <Board size={[.42, 1.25, 4.5]} position={[x, .845, 0]} maps={maps}/>
        <Board size={[.38, 2.91, .52]} position={[x, 3.125, -1.7]} maps={maps}/>
      </group>)}
      <Board size={[10.62, .98, .18]} position={[0,.71,-1.77]} maps={maps}/>
      <Motor x={-3.35}/><Motor x={3.35}/>
      <Print map={maps[2]} size={[7.8,1.99]} position={[0,.405,4.23]} flat/>
      <Block position={[-4.68,.51,5.28]} size={[.68,.22,.45]} color="#1b2430"/>
      <Block position={[-4.68,.51,5.513]} size={[.48,.103,.022]} color="#07090f"/>
      <Block position={[-4.68,.51,5.527]} size={[.34,.032,.016]} color="#657181"/>
      <group position={[4.72,.58,5.15]} onClick={event => { event.stopPropagation(); onToggle(); }}>
        <Block position={[0,-.086,0]} size={[1,.18,.64]} color="#101826"/>
        <group rotation-z={running ? .16 : -.16}>
          <Block position={[0,0,0]} size={[.86,.17,.51]} color="#222a35"/>
          <Print map={maps[6]} size={[.84,.50]} position={[0,.087,0]} flat/>
        </group>
      </group>
      {stations.map((station, index) => <group key={station.name}>
        <Print map={maps[index+3]} size={[2.54,.535]} position={[station.x,4.81,.155]}/>
        <Model dimensions={dimensions[index]} index={index} maps={maps} rotor={node => { rotors.current[index] = node; }}
          ghost={node => { ghosts.current[index] = node; }}/>
      </group>)}
    </>
  );
}
