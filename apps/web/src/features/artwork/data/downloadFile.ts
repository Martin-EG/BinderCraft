import type { DownloadFile } from '../types/artwork';

export const downloadFile = ({ bytes, mimeType, name }: DownloadFile): void => {
  const url = URL.createObjectURL(new Blob([bytes], { type: mimeType }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url));
};
