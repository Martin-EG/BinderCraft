import { ImageLoadError, joinBytes } from '@bindercraft/images';

// Stops as soon as the limit is passed, because the announced length can be wrong.
export const readBody = async (
  request: Request,
  maxBytes: number,
): Promise<Uint8Array<ArrayBuffer>> => {
  if (Number(request.headers.get('Content-Length')) > maxBytes)
    throw new ImageLoadError('size');
  const parts: Uint8Array<ArrayBuffer>[] = [];
  let length = 0;
  const reader = request.body?.getReader();
  for (;;) {
    const part = await reader?.read();
    if (!part || part.done) break;
    length += part.value.length;
    if (length > maxBytes) {
      await reader?.cancel();
      throw new ImageLoadError('size');
    }
    parts.push(part.value);
  }
  return joinBytes(parts);
};
