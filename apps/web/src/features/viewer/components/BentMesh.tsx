import { useFrame } from '@react-three/fiber';
import type { ReactNode } from 'react';
import { useRef } from 'react';
import type { BufferGeometry, Mesh } from 'three';

import type { RectMm, RelativeRect } from '@bindercraft/geometry';

import { bendGeometry } from '../data/bendGeometry';
import { useFlatGeometry } from '../hooks/useFlatGeometry';
import { useLeafFace } from '../hooks/useLeafFace';
import type { PageTarget } from '../types/viewer';

interface BentMeshProps {
  readonly children: ReactNode;
  readonly crop?: RelativeRect;
  readonly name: string;
  readonly offset: number;
  readonly page?: PageTarget;
  readonly rect: RectMm;
  readonly thickness?: number;
}

interface BentState {
  readonly geometry: BufferGeometry;
  readonly progress: number;
}

export const BentMesh = ({
  children,
  crop,
  name,
  offset,
  page,
  rect,
  thickness,
}: BentMeshProps) => {
  const { faceSize, getProgress, maxBend, side } = useLeafFace();
  const mesh = useRef<Mesh>(null);
  const bent = useRef<BentState>(null);
  const geometry = useFlatGeometry({
    faceHeight: faceSize.height,
    offset,
    rect,
    thickness,
    uv: crop,
  });

  useFrame(() => {
    const progress = getProgress();
    const current = mesh.current?.geometry;
    if (!current) return;
    if (bent.current?.geometry === current && bent.current.progress === progress) return;
    bendGeometry(current, side, faceSize.width, progress, maxBend);
    bent.current = { geometry: current, progress };
  });

  return (
    <mesh geometry={geometry} name={name} ref={mesh} userData={{ page }}>
      {children}
    </mesh>
  );
};
