/** Sizes packed into favicon.ico — same set realfavicongenerator ships. */
export const ICO_SIZES = [48, 32, 16];

export type IcoEntry = {
  size: number;
  /** size*size*4 RGBA rows, top to bottom. */
  rgba: Uint8Array;
};

/**
 * Windows icon container written by hand, matching the reference pack: every
 * image is an uncompressed 32 bpp BMP (BGRA, bottom-up) plus a 1-bit AND mask.
 * That is what Windows Explorer, Edge and every current browser accept.
 */
export function encodeIco(entries: IcoEntry[]): Blob {
  const directorySize = 6 + 16 * entries.length;
  const directory = new Uint8Array(directorySize);
  const dir = new DataView(directory.buffer);
  dir.setUint16(0, 0, true); // reserved
  dir.setUint16(2, 1, true); // type: icon
  dir.setUint16(4, entries.length, true);

  const parts: Uint8Array<ArrayBuffer>[] = [];
  let offset = directorySize;

  entries.forEach((entry, index) => {
    const base = 6 + index * 16;
    const data = encodeBmpEntry(entry);
    dir.setUint8(base, entry.size >= 256 ? 0 : entry.size);
    dir.setUint8(base + 1, entry.size >= 256 ? 0 : entry.size);
    dir.setUint8(base + 2, 0); // palette colours
    dir.setUint8(base + 3, 0); // reserved
    dir.setUint16(base + 4, 1, true); // colour planes
    dir.setUint16(base + 6, 32, true); // bits per pixel
    dir.setUint32(base + 8, data.byteLength, true);
    dir.setUint32(base + 12, offset, true);
    parts.push(data);
    offset += data.byteLength;
  });

  return new Blob([directory, ...parts], { type: "image/x-icon" });
}

function encodeBmpEntry(entry: IcoEntry): Uint8Array<ArrayBuffer> {
  const size = entry.size;
  const rgba = entry.rgba;
  const xorStride = size * 4;
  const andStride = Math.ceil(size / 32) * 4;
  const headerSize = 40;
  const bytes = new Uint8Array(
    headerSize + xorStride * size + andStride * size,
  );
  const view = new DataView(bytes.buffer);

  view.setInt32(0, headerSize, true); // BITMAPINFOHEADER size
  view.setInt32(4, size, true); // width
  view.setInt32(8, size * 2, true); // height: XOR image + AND mask
  view.setUint16(12, 1, true); // planes
  view.setUint16(14, 32, true); // bpp
  view.setInt32(16, 0, true); // BI_RGB
  view.setInt32(20, xorStride * size + andStride * size, true);
  view.setInt32(24, 0, true);
  view.setInt32(28, 0, true);
  view.setInt32(32, 0, true);
  view.setInt32(36, 0, true);

  // XOR image: BGRA, bottom-up rows.
  for (let y = 0; y < size; y += 1) {
    const srcRow = (size - 1 - y) * size;
    const dstRow = headerSize + y * xorStride;
    for (let x = 0; x < size; x += 1) {
      const s = (srcRow + x) * 4;
      const d = dstRow + x * 4;
      bytes[d] = rgba[s + 2];
      bytes[d + 1] = rgba[s + 1];
      bytes[d + 2] = rgba[s];
      bytes[d + 3] = rgba[s + 3];
    }
  }

  // AND mask: bit set = fully transparent pixel.
  const maskBase = headerSize + xorStride * size;
  for (let y = 0; y < size; y += 1) {
    const srcRow = (size - 1 - y) * size;
    const rowBase = maskBase + y * andStride;
    for (let x = 0; x < size; x += 1) {
      if (rgba[(srcRow + x) * 4 + 3] < 128) {
        bytes[rowBase + (x >> 3)] |= 0x80 >> (x & 7);
      }
    }
  }

  return bytes;
}
