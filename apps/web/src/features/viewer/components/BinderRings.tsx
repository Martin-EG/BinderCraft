import { useSceneColors } from '../hooks/useSceneColors';

interface BinderRingsProps {
  readonly height: number;
  readonly spineWidth: number;
}

const RING_POSITIONS = [-0.32, 0, 0.32];
const RING_RADIUS_MM = 1.4;

export const BinderRings = ({ height, spineWidth }: BinderRingsProps) => {
  const colors = useSceneColors();

  return RING_POSITIONS.map((position) => (
    <mesh
      key={position}
      name="ring"
      position={[0, position * height, 0]}
      rotation={[Math.PI / 2, 0, 0]}
    >
      <torusGeometry args={[spineWidth * 0.42, RING_RADIUS_MM, 10, 32, Math.PI]} />
      <meshStandardMaterial color={colors.binder.ring} metalness={0.5} roughness={0.3} />
    </mesh>
  ));
};
