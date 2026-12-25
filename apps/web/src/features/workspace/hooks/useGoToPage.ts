import { useWorkspaceStore } from '../data/workspaceStore';

export const useGoToPage = () => useWorkspaceStore((state) => state.goToPage);
