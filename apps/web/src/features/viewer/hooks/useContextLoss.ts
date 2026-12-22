import { useThree } from '@react-three/fiber';
import { useEffect } from 'react';

export const useContextLoss = (onLost: () => void): void => {
  const canvas = useThree(({ gl }) => gl.domElement);
  useEffect(() => {
    canvas.addEventListener('webglcontextlost', onLost);
    return () => canvas.removeEventListener('webglcontextlost', onLost);
  }, [canvas, onLost]);
};
