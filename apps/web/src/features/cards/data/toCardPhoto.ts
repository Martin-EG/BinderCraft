export interface PhotoColumns {
  readonly photoAssetId: string | null;
  readonly photoHorizontal: number | null;
  readonly photoVertical: number | null;
  readonly photoZoom: number | null;
}

export const toCardPhoto = ({
  photoAssetId,
  photoHorizontal,
  photoVertical,
  photoZoom,
}: PhotoColumns) =>
  photoAssetId
    ? {
        assetId: photoAssetId,
        framing: {
          zoom: photoZoom,
          horizontal: photoHorizontal,
          vertical: photoVertical,
        },
      }
    : undefined;
