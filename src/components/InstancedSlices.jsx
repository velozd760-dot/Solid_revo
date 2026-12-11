import { memo, useLayoutEffect, useMemo, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';

// Cada esquina codifica los extremos del rectángulo y la fracción angular.
// Los radios firmados conservan la orientación al cruzar el eje en un giro parcial.
function makeTemplate(segments, capacity) {
  const geometry = new THREE.InstancedBufferGeometry();
  const positions = [];
  const indices = [];
  const edges = [
    [[0, 0], [1, 0]], [[0, 1], [1, 1]],
    [[0, 0], [0, 1]], [[1, 0], [1, 1]],
  ];
  for (const edge of edges) {
    const start = positions.length / 3;
    for (const [x, y] of edge) {
      for (let j = 0; j <= segments; j++) positions.push(x, y, j / segments);
    }
    for (let j = 0; j < segments; j++) {
      const a = start + j;
      const b = a + segments + 1;
      indices.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.setAttribute('rectangle', new THREE.InstancedBufferAttribute(
    new Float32Array(capacity * 4), 4
  ).setUsage(THREE.DynamicDrawUsage));
  geometry.instanceCount = 0;
  return geometry;
}

const vertexShader = `
attribute vec4 rectangle;
uniform float sweep, offset, vertical;
void main() {
  float x = mix(rectangle.x, rectangle.y, position.x);
  float y = mix(rectangle.z, rectangle.w, position.y);
  float r = mix(y, x, vertical) - offset;
  float t = sweep * position.z;
  float c = offset + r * cos(t);
  vec3 p = vec3(mix(x, c, vertical), mix(c, y, vertical), r * sin(t));
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
}`;
const fragmentShader = `
uniform vec3 tint;
void main() {
  gl_FragColor = vec4(tint, 0.55);
  #include <colorspace_fragment>
}`;

export default memo(function InstancedSlices({ slices, axis, axisOffset, angleRad,
  selectedIndex, wireframe, thetaSegments }) {
  const invalidate = useThree(state => state.invalidate);
  const materialRef = useRef(null);
  const capacity = slices.length > 120 ? 500 : 120;
  const geometry = useMemo(() => makeTemplate(thetaSegments, capacity), [thetaSegments, capacity]);
  const uniforms = useMemo(() => ({
    sweep: { value: 0 }, offset: { value: 0 }, vertical: { value: 0 },
    tint: { value: new THREE.Color('#60a5fa') },
  }), []);
  useLayoutEffect(() => () => geometry.dispose(), [geometry]);
  useLayoutEffect(() => {
    const attribute = geometry.getAttribute('rectangle');
    let count = 0;
    for (const slice of slices) {
      if (!slice.valid || slice.index === selectedIndex) continue;
      // Separación visual dentro del subintervalo, sin cambiar el volumen de la suma.
      const inset = (slice.x1 - slice.x0) * 0.03;
      attribute.setXYZW(count++, slice.x0 + inset, slice.x1 - inset, slice.lo, slice.hi);
    }
    geometry.instanceCount = count;
    attribute.clearUpdateRanges();
    if (count) attribute.addUpdateRange(0, count * 4);
    attribute.needsUpdate = true;
    invalidate();
  }, [geometry, slices, selectedIndex, invalidate]);
  useLayoutEffect(() => {
    const material = materialRef.current;
    material.uniforms.sweep.value = Math.max(0.001, angleRad);
    material.uniforms.offset.value = axisOffset;
    material.uniforms.vertical.value = Number(axis === 'y');
    invalidate();
  }, [axis, axisOffset, angleRad, invalidate]);
  return <mesh geometry={geometry} renderOrder={1} frustumCulled={false}>
    <shaderMaterial ref={materialRef} uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader}
      side={THREE.DoubleSide} transparent forceSinglePass depthWrite={false} wireframe={wireframe} />
  </mesh>;
});
