import { authRepository } from '../data/authRepository';
import { useAuthAction } from './useAuthAction';

export const useRequestReset = () => useAuthAction(authRepository.requestReset);
