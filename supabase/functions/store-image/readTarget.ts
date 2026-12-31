import type { ImageRole } from '@bindercraft/images';

interface UploadTarget {
  readonly assetId: string;
  readonly role: ImageRole;
}

const ASSET_ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

export const readTarget = (address: string): UploadTarget | null => {
  const { searchParams } = new URL(address);
  const assetId = searchParams.get('asset') ?? '';
  const role = searchParams.get('role');
  if (!ASSET_ID.test(assetId)) return null;
  return role === 'original' || role === 'preview' ? { assetId, role } : null;
};
