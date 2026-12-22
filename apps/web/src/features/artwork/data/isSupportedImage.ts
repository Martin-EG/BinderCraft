const decodeAscii = (bytes: Uint8Array): string => String.fromCharCode(...bytes);

export const isSupportedImage = (header: Uint8Array): boolean => {
  const isJpeg = header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff;
  const isPng = header[0] === 0x89 && decodeAscii(header.subarray(1, 4)) === 'PNG';
  const isWebp =
    decodeAscii(header.subarray(0, 4)) === 'RIFF' &&
    decodeAscii(header.subarray(8, 12)) === 'WEBP';
  return isJpeg || isPng || isWebp;
};
