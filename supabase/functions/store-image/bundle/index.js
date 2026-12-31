// functions/store-image/createServices.ts
import { createClient, isAuthApiError } from "npm:@supabase/supabase-js@2.121.0";

// functions/store-image/readKey.ts
var readKey = (settings, name, legacyName) => {
  const keys = JSON.parse(settings[name] || "{}");
  const key = keys.default ?? settings[legacyName];
  if (!key) throw new Error(`Missing ${name}`);
  return key;
};

// functions/store-image/createServices.ts
var BUCKET = "artwork";
var SERVER_ERROR = 500;
var options = { auth: { autoRefreshToken: false, persistSession: false } };
var createServices = (settings) => {
  const url = settings.SUPABASE_URL ?? "";
  const secretKey = readKey(
    settings,
    "SUPABASE_SECRET_KEYS",
    "SUPABASE_SERVICE_ROLE_KEY"
  );
  const publicKey = readKey(settings, "SUPABASE_PUBLISHABLE_KEYS", "SUPABASE_ANON_KEY");
  const service = createClient(url, secretKey, options);
  return {
    getUserId: async (token) => {
      const { data, error } = await service.auth.getUser(token);
      if (!error) return data.user.id;
      if (isAuthApiError(error) && error.status < SERVER_ERROR) return null;
      throw error;
    },
    hasSpace: async (token) => {
      const headers = { Authorization: `Bearer ${token}` };
      const account = createClient(url, publicKey, { ...options, global: { headers } });
      const { data, error } = await account.rpc("get_account_usage");
      if (error) throw error;
      return data.storageBytes.used < data.storageBytes.limit;
    },
    store: async (path, { bytes, type }) => {
      const { error } = await service.storage.from(BUCKET).upload(path, bytes, { contentType: type });
      if (error) throw error;
    }
  };
};

// ../packages/images/src/format/readAscii.ts
var readAscii = (bytes, start, end) => String.fromCharCode(...bytes.subarray(start, end));

// ../packages/images/src/format/getImageFormat.ts
var getImageFormat = (header) => {
  if (header[0] === 255 && header[1] === 216 && header[2] === 255) return "jpeg";
  if (header[0] === 137 && readAscii(header, 1, 4) === "PNG") return "png";
  const isWebp = readAscii(header, 0, 4) === "RIFF" && readAscii(header, 8, 12) === "WEBP";
  return isWebp ? "webp" : null;
};

// ../packages/images/src/format/joinBytes.ts
var joinBytes = (parts) => {
  const joined = new Uint8Array(parts.reduce((total, { length }) => total + length, 0));
  let offset = 0;
  for (const part of parts) {
    joined.set(part, offset);
    offset += part.length;
  }
  return joined;
};

// ../packages/images/src/validation/ImageLoadError.ts
var ImageLoadError = class extends Error {
  constructor(code) {
    super(code);
    this.code = code;
  }
  code;
  name = "ImageLoadError";
};

// ../packages/images/src/format/checkPartCount.ts
var MAX_PARTS = 1e5;
var checkPartCount = (parts) => {
  if (parts.length > MAX_PARTS) throw new ImageLoadError("damaged");
};

// ../packages/images/src/format/listJpegSegments.ts
var START_LENGTH = 2;
var MARKER_START = 255;
var STUFFED_BYTE = 0;
var END_OF_IMAGE = 217;
var START_OF_SCAN = 218;
var isRestart = (marker) => marker >= 208 && marker <= 215;
var findScanEnd = (bytes, start) => {
  let position = bytes.indexOf(MARKER_START, start);
  while (position !== -1) {
    const next = bytes[position + 1];
    if (next === void 0) return bytes.length;
    if (next !== STUFFED_BYTE && next !== MARKER_START && !isRestart(next))
      return position;
    position = bytes.indexOf(MARKER_START, position + (next === MARKER_START ? 1 : 2));
  }
  return bytes.length;
};
var listJpegSegments = (bytes) => {
  const segments = [];
  let offset = START_LENGTH;
  while (offset < bytes.length) {
    const start = bytes.indexOf(MARKER_START, offset);
    const marker = bytes[start + 1];
    if (start === -1 || marker === void 0) break;
    if (marker === END_OF_IMAGE) {
      segments.push({ marker, start, end: start + 2 });
      break;
    }
    if (marker === MARKER_START || marker === STUFFED_BYTE || isRestart(marker)) {
      offset = start + 1;
      continue;
    }
    const length = (bytes[start + 2] ?? 0) * 256 + (bytes[start + 3] ?? 0);
    const headerEnd = Math.min(start + 2 + Math.max(length, 2), bytes.length);
    const end = marker === START_OF_SCAN ? findScanEnd(bytes, headerEnd) : headerEnd;
    segments.push({ marker, start, end });
    checkPartCount(segments);
    offset = end;
  }
  return segments;
};

// ../packages/images/src/metadata/createOrientationExif.ts
var SHORT_TYPE = 3;
var createOrientationExif = (orientation) => {
  const exif = new Uint8Array(26);
  const view = new DataView(exif.buffer);
  exif.set([77, 77, 0, 42]);
  view.setUint32(4, 8);
  view.setUint16(8, 1);
  view.setUint16(10, 274);
  view.setUint16(12, SHORT_TYPE);
  view.setUint32(14, 1);
  view.setUint16(18, orientation);
  return exif;
};

// ../packages/images/src/metadata/readOrientation.ts
var ORIENTATION_TAG = 274;
var ENTRY_LENGTH = 12;
var UPRIGHT = 1;
var LAST_ORIENTATION = 8;
var readOrientation = (exif) => {
  const view = new DataView(exif.buffer, exif.byteOffset, exif.byteLength);
  const isLittleEndian = exif[0] === 73;
  const hasRoom = (offset, length) => offset + length <= exif.length;
  if (!hasRoom(0, 8)) return UPRIGHT;
  const directory = view.getUint32(4, isLittleEndian);
  if (!hasRoom(directory, 2)) return UPRIGHT;
  const count = view.getUint16(directory, isLittleEndian);
  for (let index = 0; index < count; index += 1) {
    const entry = directory + 2 + index * ENTRY_LENGTH;
    if (!hasRoom(entry, ENTRY_LENGTH)) return UPRIGHT;
    if (view.getUint16(entry, isLittleEndian) !== ORIENTATION_TAG) continue;
    const orientation = view.getUint16(entry + 8, isLittleEndian);
    const isValid = orientation >= UPRIGHT && orientation <= LAST_ORIENTATION;
    return isValid ? orientation : UPRIGHT;
  }
  return UPRIGHT;
};

// ../packages/images/src/metadata/removeJpegMetadata.ts
var START_LENGTH2 = 2;
var SEGMENT_HEADER_LENGTH = 4;
var COMMENT = 254;
var EXIF_MARKER = 225;
var EXIF_LABEL = "Exif\0\0";
var KEPT_LABELS = {
  224: "JFIF\0",
  226: "ICC_PROFILE\0",
  238: "Adobe"
};
var hasLabel = (segment, label) => readAscii(segment, SEGMENT_HEADER_LENGTH, SEGMENT_HEADER_LENGTH + label.length) === label;
var isPicture = (marker, segment) => {
  const isApplication = marker >= 224 && marker <= 239;
  if (!isApplication) return marker !== COMMENT;
  const label = KEPT_LABELS[marker];
  return label !== void 0 && hasLabel(segment, label);
};
var createExifSegment = (orientation) => {
  const exif = createOrientationExif(orientation);
  const labelEnd = SEGMENT_HEADER_LENGTH + EXIF_LABEL.length;
  const segment = new Uint8Array(labelEnd + exif.length);
  segment.set([255, EXIF_MARKER, 0, segment.length - 2]);
  segment.set(new TextEncoder().encode(EXIF_LABEL), SEGMENT_HEADER_LENGTH);
  segment.set(exif, labelEnd);
  return segment;
};
var removeJpegMetadata = (bytes) => {
  const segments = listJpegSegments(bytes).map(({ end, marker, start }) => ({
    marker,
    content: bytes.subarray(start, end)
  }));
  const exif = segments.find(
    ({ content, marker }) => marker === EXIF_MARKER && hasLabel(content, EXIF_LABEL)
  );
  const orientation = exif ? readOrientation(exif.content.subarray(SEGMENT_HEADER_LENGTH + EXIF_LABEL.length)) : 1;
  return [
    bytes.subarray(0, START_LENGTH2),
    ...orientation === 1 ? [] : [createExifSegment(orientation)],
    ...segments.filter(({ content, marker }) => isPicture(marker, content)).map(({ content }) => content)
  ];
};

// ../packages/print/src/png/getCrc32.ts
var POLYNOMIAL = 3988292384;
var getCrc32 = (bytes) => {
  let checksum = 4294967295;
  for (const byte of bytes) {
    checksum ^= byte;
    for (let bit = 0; bit < 8; bit += 1) {
      checksum = checksum >>> 1 ^ (checksum & 1 ? POLYNOMIAL : 0);
    }
  }
  return (checksum ^ 4294967295) >>> 0;
};

// ../packages/images/src/format/listPngChunks.ts
var SIGNATURE_LENGTH = 8;
var HEADER_LENGTH = 8;
var CHECKSUM_LENGTH = 4;
var listPngChunks = (bytes) => {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const chunks = [];
  let offset = SIGNATURE_LENGTH;
  while (offset + HEADER_LENGTH <= bytes.length) {
    const type = readAscii(bytes, offset + 4, offset + HEADER_LENGTH);
    const end = offset + HEADER_LENGTH + view.getUint32(offset) + CHECKSUM_LENGTH;
    chunks.push({ type, content: bytes.subarray(offset, end) });
    checkPartCount(chunks);
    if (type === "IEND") break;
    offset = end;
  }
  return chunks;
};

// ../packages/images/src/metadata/removePngMetadata.ts
var SIGNATURE_LENGTH2 = 8;
var CHUNK_HEADER_LENGTH = 8;
var CHECKSUM_LENGTH2 = 4;
var PICTURE_CHUNKS = /* @__PURE__ */ new Set([
  "IHDR",
  "PLTE",
  "IDAT",
  "IEND",
  "bKGD",
  "cHRM",
  "cICP",
  "cLLI",
  "gAMA",
  "iCCP",
  "mDCV",
  "pHYs",
  "sBIT",
  "sRGB",
  "tRNS"
]);
var createExifChunk = (orientation) => {
  const exif = createOrientationExif(orientation);
  const contentEnd = CHUNK_HEADER_LENGTH + exif.length;
  const chunk = new Uint8Array(contentEnd + CHECKSUM_LENGTH2);
  const view = new DataView(chunk.buffer);
  view.setUint32(0, exif.length);
  chunk.set(new TextEncoder().encode("eXIf"), 4);
  chunk.set(exif, CHUNK_HEADER_LENGTH);
  view.setUint32(contentEnd, getCrc32(chunk.subarray(4, contentEnd)));
  return chunk;
};
var removePngMetadata = (bytes) => {
  const chunks = listPngChunks(bytes);
  const exif = chunks.findLast(({ type }) => type === "eXIf");
  const orientation = exif ? readOrientation(exif.content.subarray(CHUNK_HEADER_LENGTH, -CHECKSUM_LENGTH2)) : 1;
  const [header, ...rest] = chunks.filter(({ type }) => PICTURE_CHUNKS.has(type)).map(({ content }) => content);
  return [
    bytes.subarray(0, SIGNATURE_LENGTH2),
    ...header ? [header] : [],
    ...orientation === 1 ? [] : [createExifChunk(orientation)],
    ...rest
  ];
};

// ../packages/images/src/format/listWebpChunks.ts
var FILE_HEADER_LENGTH = 12;
var HEADER_LENGTH2 = 8;
var listWebpChunks = (bytes) => {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const chunks = [];
  let offset = FILE_HEADER_LENGTH;
  while (offset + HEADER_LENGTH2 <= bytes.length) {
    const length = view.getUint32(offset + 4, true);
    const end = offset + HEADER_LENGTH2 + length + length % 2;
    chunks.push({
      type: readAscii(bytes, offset, offset + 4),
      content: bytes.subarray(offset, end)
    });
    checkPartCount(chunks);
    offset = end;
  }
  return chunks;
};

// ../packages/images/src/metadata/removeWebpMetadata.ts
var FILE_HEADER_LENGTH2 = 12;
var CHUNK_HEADER_LENGTH2 = 8;
var EXIF_FLAG = 8;
var XMP_FLAG = 4;
var PICTURE_CHUNKS2 = /* @__PURE__ */ new Set(["VP8 ", "VP8L", "VP8X", "ALPH", "ANIM", "ANMF", "ICCP"]);
var createExifChunk2 = (orientation) => {
  const exif = createOrientationExif(orientation);
  const chunk = new Uint8Array(CHUNK_HEADER_LENGTH2 + exif.length);
  chunk.set(new TextEncoder().encode("EXIF"));
  new DataView(chunk.buffer).setUint32(4, exif.length, true);
  chunk.set(exif, CHUNK_HEADER_LENGTH2);
  return chunk;
};
var updateFlags = (chunk, hasExif) => {
  const updated = chunk.slice();
  const flags = (chunk[CHUNK_HEADER_LENGTH2] ?? 0) & ~(EXIF_FLAG | XMP_FLAG);
  updated[CHUNK_HEADER_LENGTH2] = hasExif ? flags | EXIF_FLAG : flags;
  return updated;
};
var removeWebpMetadata = (bytes) => {
  const allChunks = listWebpChunks(bytes);
  const chunks = allChunks.filter(({ type }) => PICTURE_CHUNKS2.has(type));
  const exif = allChunks.findLast(({ type }) => type === "EXIF");
  const orientation = exif ? readOrientation(exif.content.subarray(CHUNK_HEADER_LENGTH2)) : 1;
  const hasExif = orientation !== 1 && chunks.some(({ type }) => type === "VP8X");
  const parts = [
    ...chunks.map(
      ({ content, type }) => type === "VP8X" ? updateFlags(content, hasExif) : content
    ),
    ...hasExif ? [createExifChunk2(orientation)] : []
  ];
  const header = bytes.slice(0, FILE_HEADER_LENGTH2);
  const size = parts.reduce((total, { length }) => total + length, 4);
  new DataView(header.buffer).setUint32(4, size, true);
  return [header, ...parts];
};

// ../packages/images/src/metadata/listCleanParts.ts
var removers = {
  jpeg: removeJpegMetadata,
  png: removePngMetadata,
  webp: removeWebpMetadata
};
var listCleanParts = (bytes, format) => removers[format](bytes);

// ../packages/images/src/validation/imageLimits.ts
var MEGABYTE = 1024 * 1024;
var PREVIEW_EDGE = 1600;
var imageLimits = {
  original: { bytes: 30 * MEGABYTE, edge: Infinity, pixels: 6e7 },
  preview: { bytes: 8 * MEGABYTE, edge: PREVIEW_EDGE, pixels: PREVIEW_EDGE ** 2 }
};

// ../packages/images/src/validation/readJpegSize.ts
var HEIGHT_OFFSET = 5;
var WIDTH_OFFSET = 7;
var START_OF_SCAN2 = 218;
var TABLE_MARKERS = /* @__PURE__ */ new Set([196, 200, 204]);
var isFrame = (marker) => marker >= 192 && marker <= 207 && !TABLE_MARKERS.has(marker);
var readJpegSize = (bytes) => {
  const segments = listJpegSegments(bytes);
  const frames = segments.filter(({ marker }) => isFrame(marker));
  const [frame] = frames;
  const scan = segments.find(({ marker }) => marker === START_OF_SCAN2);
  if (!frame || !scan || frames.length > 1 || scan.start < frame.start) return null;
  if (frame.end - frame.start < WIDTH_OFFSET + 2) return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset + frame.start);
  return { height: view.getUint16(HEIGHT_OFFSET), width: view.getUint16(WIDTH_OFFSET) };
};

// ../packages/images/src/validation/readPngSize.ts
var HEADER_CHUNK_LENGTH = 25;
var readPngSize = (bytes) => {
  const chunks = listPngChunks(bytes);
  const [header] = chunks;
  const hasOneHeader = chunks.filter(({ type }) => type === "IHDR").length === 1;
  const hasPixels = chunks.some(({ type }) => type === "IDAT");
  if (!header || header.type !== "IHDR" || !hasOneHeader || !hasPixels) return null;
  if (header.content.length !== HEADER_CHUNK_LENGTH) return null;
  const view = new DataView(header.content.buffer, header.content.byteOffset);
  return { height: view.getUint32(12), width: view.getUint32(8) };
};

// ../packages/images/src/validation/readWebpFrameSize.ts
var HEADER_LENGTH3 = 8;
var LOSSLESS_SIGNATURE = 47;
var LOSSY_SIGNATURE = [157, 1, 42];
var SIZE_MASK = 16383;
var readWebpFrameSize = ({ content, type }) => {
  const frame = content.subarray(HEADER_LENGTH3);
  if (frame.length < 10) return null;
  const view = new DataView(frame.buffer, frame.byteOffset, frame.byteLength);
  if (type === "VP8L") {
    if (frame[0] !== LOSSLESS_SIGNATURE) return null;
    const packed = view.getUint32(1, true);
    return {
      height: (packed >>> 14 & SIZE_MASK) + 1,
      width: (packed & SIZE_MASK) + 1
    };
  }
  if (LOSSY_SIGNATURE.some((byte, index) => frame[index + 3] !== byte)) return null;
  return {
    height: view.getUint16(8, true) & SIZE_MASK,
    width: view.getUint16(6, true) & SIZE_MASK
  };
};

// ../packages/images/src/validation/readWebpSize.ts
var SETTINGS_LENGTH = 18;
var readUint24 = (bytes, offset) => (bytes[offset] ?? 0) + (bytes[offset + 1] ?? 0) * 256 + (bytes[offset + 2] ?? 0) * 65536;
var readCanvasSize = ({ content }) => content.length < SETTINGS_LENGTH ? null : { height: readUint24(content, 15) + 1, width: readUint24(content, 12) + 1 };
var readWebpSize = (bytes) => {
  const chunks = listWebpChunks(bytes);
  const [first] = chunks;
  const frames = chunks.filter(({ type }) => type === "VP8 " || type === "VP8L");
  const [frame] = frames;
  if (!first || frames.length > 1) return null;
  if (first.type !== "VP8X") return first === frame ? readWebpFrameSize(first) : null;
  const canvas = readCanvasSize(first);
  if (!frame) return chunks.some(({ type }) => type === "ANMF") ? canvas : null;
  const size = readWebpFrameSize(frame);
  const isSameSize = size?.width === canvas?.width && size?.height === canvas?.height;
  return isSameSize ? size : null;
};

// ../packages/images/src/validation/readImageSize.ts
var readers = {
  jpeg: readJpegSize,
  png: readPngSize,
  webp: readWebpSize
};
var readImageSize = (bytes, format) => {
  const size = readers[format](bytes);
  return size && size.width > 0 && size.height > 0 ? size : null;
};

// ../packages/images/src/validation/checkImage.ts
var checkImage = (bytes, role) => {
  const limit = imageLimits[role];
  if (bytes.length > limit.bytes) throw new ImageLoadError("size");
  const format = getImageFormat(bytes);
  const isAllowed = role === "original" || format === "jpeg";
  if (!format || !isAllowed) throw new ImageLoadError("type");
  const cleaned = joinBytes(listCleanParts(bytes, format));
  const size = readImageSize(cleaned, format);
  if (!size) throw new ImageLoadError("damaged");
  const isTooLarge = size.width * size.height > limit.pixels || Math.max(size.width, size.height) > limit.edge;
  if (isTooLarge) throw new ImageLoadError("size");
  return { bytes: cleaned, type: `image/${format}` };
};

// functions/store-image/readBody.ts
var readBody = async (request, maxBytes) => {
  if (Number(request.headers.get("Content-Length")) > maxBytes)
    throw new ImageLoadError("size");
  const parts = [];
  let length = 0;
  const reader = request.body?.getReader();
  for (; ; ) {
    const part = await reader?.read();
    if (!part || part.done) break;
    length += part.value.length;
    if (length > maxBytes) {
      await reader?.cancel();
      throw new ImageLoadError("size");
    }
    parts.push(part.value);
  }
  return joinBytes(parts);
};

// functions/store-image/readTarget.ts
var ASSET_ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
var readTarget = (address) => {
  const { searchParams } = new URL(address);
  const assetId = searchParams.get("asset") ?? "";
  const role = searchParams.get("role");
  if (!ASSET_ID.test(assetId)) return null;
  return role === "original" || role === "preview" ? { assetId, role } : null;
};

// functions/store-image/createStoreImage.ts
var HEADERS = {
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST",
  "Access-Control-Allow-Origin": "*"
};
var FAULT_STATUS = { damaged: 422, size: 413, type: 415 };
var fail = (code, status) => Response.json({ code }, { headers: HEADERS, status });
var createStoreImage = ({ getUserId, hasSpace, store }) => async (request) => {
  if (request.method === "OPTIONS") return new Response(null, { headers: HEADERS });
  if (request.method !== "POST") return fail("method", 405);
  const target = readTarget(request.url);
  if (!target) return fail("target", 400);
  try {
    const token = request.headers.get("Authorization")?.replace(/^Bearer /i, "");
    const userId = token ? await getUserId(token) : null;
    if (!token || !userId) return fail("session", 401);
    if (!await hasSpace(token)) return fail("storage_full", 507);
    const { assetId, role } = target;
    const bytes = await readBody(request, imageLimits[role].bytes);
    await store(`${userId}/${assetId}/${role}`, checkImage(bytes, role));
    return Response.json({ assetId }, { headers: HEADERS, status: 201 });
  } catch (error) {
    if (error instanceof ImageLoadError)
      return fail(error.code, FAULT_STATUS[error.code]);
    return fail("unavailable", 502);
  }
};

// functions/store-image/index.ts
Deno.serve(createStoreImage(createServices(Deno.env.toObject())));
