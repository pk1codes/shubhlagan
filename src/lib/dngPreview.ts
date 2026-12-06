/**
 * Zero-dependency, memory-safe DNG (TIFF/EP) embedded JPEG preview extractor.
 * Reads only the TIFF IFD metadata slices and the selected embedded JPEG range
 * via File.slice(), avoiding loading huge 40–80 MB RAW sensor buffers into RAM.
 */

const TAG_IMAGE_WIDTH = 256;
const TAG_IMAGE_LENGTH = 257;
const TAG_COMPRESSION = 259;
const TAG_STRIP_OFFSETS = 273;
const TAG_STRIP_BYTE_COUNTS = 279;
const TAG_SUB_IFDS = 330;
const TAG_JPEG_INTERCHANGE_FORMAT = 513;
const TAG_JPEG_INTERCHANGE_FORMAT_LENGTH = 514;

const TIFF_TYPE_SIZES: Record<number, number> = {
  1: 1, // BYTE
  2: 1, // ASCII
  3: 2, // SHORT
  4: 4, // LONG
  5: 8, // RATIONAL
  6: 1, // SBYTE
  7: 1, // UNDEFINED
  8: 2, // SSHORT
  9: 4, // SLONG
  10: 8, // SRATIONAL
  11: 4, // FLOAT
  12: 8, // DOUBLE
  13: 4, // IFD
};

interface JpegCandidate {
  offset: number;
  length: number;
  width: number;
  height: number;
}

async function readSlice(file: File, offset: number, length: number): Promise<DataView> {
  if (offset < 0 || length <= 0 || offset >= file.size) {
    return new DataView(new ArrayBuffer(0));
  }
  const safeEnd = Math.min(file.size, offset + length);
  const buffer = await file.slice(offset, safeEnd).arrayBuffer();
  return new DataView(buffer);
}

function readTagValue(
  view: DataView,
  entryOffset: number,
  type: number,
  littleEndian: boolean
): number {
  if (type === 3) return view.getUint16(entryOffset + 8, littleEndian);
  if (type === 4 || type === 13) return view.getUint32(entryOffset + 8, littleEndian);
  return view.getUint32(entryOffset + 8, littleEndian);
}

async function readUint32Array(
  file: File,
  ifdView: DataView,
  entryOffset: number,
  type: number,
  count: number,
  littleEndian: boolean
): Promise<number[]> {
  if (count <= 0 || count > 1024) return [];
  const typeSize = TIFF_TYPE_SIZES[type] || 4;
  const totalBytes = count * typeSize;

  if (totalBytes <= 4) {
    if (count === 1) {
      return [readTagValue(ifdView, entryOffset, type, littleEndian)];
    }
    if (type === 3 && count === 2) {
      return [
        ifdView.getUint16(entryOffset + 8, littleEndian),
        ifdView.getUint16(entryOffset + 10, littleEndian),
      ];
    }
    return [];
  }

  const valueOffset = ifdView.getUint32(entryOffset + 8, littleEndian);
  const dataView = await readSlice(file, valueOffset, totalBytes);
  const values: number[] = [];
  for (let i = 0; i < count; i++) {
    const pos = i * typeSize;
    if (pos + typeSize > dataView.byteLength) break;
    if (type === 3) {
      values.push(dataView.getUint16(pos, littleEndian));
    } else if (type === 4 || type === 13) {
      values.push(dataView.getUint32(pos, littleEndian));
    }
  }
  return values;
}

async function isJpegAtOffset(file: File, offset: number): Promise<boolean> {
  if (offset < 0 || offset + 4 > file.size) return false;
  const header = await readSlice(file, offset, 3);
  if (header.byteLength < 3) return false;
  return header.getUint8(0) === 0xff && header.getUint8(1) === 0xd8 && header.getUint8(2) === 0xff;
}

export async function extractDngPreviewBlob(file: File): Promise<Blob | null> {
  if (file.size < 16) return null;

  const header = await readSlice(file, 0, 8);
  if (header.byteLength < 8) return null;

  const b0 = header.getUint8(0);
  const b1 = header.getUint8(1);
  let littleEndian: boolean;
  if (b0 === 0x49 && b1 === 0x49) {
    littleEndian = true; // II
  } else if (b0 === 0x4d && b1 === 0x4d) {
    littleEndian = false; // MM
  } else {
    return null; // Not a TIFF/DNG container
  }

  const magic = header.getUint16(2, littleEndian);
  if (magic !== 42) return null;

  const firstIfdOffset = header.getUint32(4, littleEndian);
  if (!firstIfdOffset || firstIfdOffset >= file.size) return null;

  const queue: number[] = [firstIfdOffset];
  const visited = new Set<number>();
  const candidates: JpegCandidate[] = [];

  while (queue.length > 0 && visited.size < 24) {
    const ifdOffset = queue.shift()!;
    if (!ifdOffset || visited.has(ifdOffset) || ifdOffset + 2 > file.size) continue;
    visited.add(ifdOffset);

    const countView = await readSlice(file, ifdOffset, 2);
    if (countView.byteLength < 2) continue;
    const entryCount = countView.getUint16(0, littleEndian);
    if (entryCount === 0 || entryCount > 256) continue;

    const entriesBytes = entryCount * 12 + 4;
    const ifdView = await readSlice(file, ifdOffset + 2, entriesBytes);
    if (ifdView.byteLength < entryCount * 12) continue;

    let width = 0;
    let height = 0;
    let compression = 0;
    let jpegOffset = 0;
    let jpegLength = 0;
    let stripOffsets: number[] = [];
    let stripCounts: number[] = [];

    for (let i = 0; i < entryCount; i++) {
      const entryPos = i * 12;
      const tag = ifdView.getUint16(entryPos, littleEndian);
      const type = ifdView.getUint16(entryPos + 2, littleEndian);
      const count = ifdView.getUint32(entryPos + 4, littleEndian);

      if (tag === TAG_IMAGE_WIDTH) {
        width = readTagValue(ifdView, entryPos, type, littleEndian);
      } else if (tag === TAG_IMAGE_LENGTH) {
        height = readTagValue(ifdView, entryPos, type, littleEndian);
      } else if (tag === TAG_COMPRESSION) {
        compression = readTagValue(ifdView, entryPos, type, littleEndian);
      } else if (tag === TAG_JPEG_INTERCHANGE_FORMAT) {
        jpegOffset = readTagValue(ifdView, entryPos, type, littleEndian);
      } else if (tag === TAG_JPEG_INTERCHANGE_FORMAT_LENGTH) {
        jpegLength = readTagValue(ifdView, entryPos, type, littleEndian);
      } else if (tag === TAG_STRIP_OFFSETS) {
        stripOffsets = await readUint32Array(file, ifdView, entryPos, type, count, littleEndian);
      } else if (tag === TAG_STRIP_BYTE_COUNTS) {
        stripCounts = await readUint32Array(file, ifdView, entryPos, type, count, littleEndian);
      } else if (tag === TAG_SUB_IFDS) {
        const subOffsets = await readUint32Array(file, ifdView, entryPos, type, count, littleEndian);
        for (const sub of subOffsets) {
          if (sub > 0 && sub < file.size && !visited.has(sub)) {
            queue.push(sub);
          }
        }
      }
    }

    if (ifdView.byteLength >= entryCount * 12 + 4) {
      const nextIfdOffset = ifdView.getUint32(entryCount * 12, littleEndian);
      if (nextIfdOffset > 0 && nextIfdOffset < file.size && !visited.has(nextIfdOffset)) {
        queue.push(nextIfdOffset);
      }
    }

    // Candidate 1: JPEGInterchangeFormat + Length (common in IFD1 / preview tags)
    if (jpegOffset > 0 && jpegLength > 1024 && jpegOffset + jpegLength <= file.size) {
      if (await isJpegAtOffset(file, jpegOffset)) {
        candidates.push({ offset: jpegOffset, length: jpegLength, width, height });
      }
    }

    // Candidate 2: JPEG-compressed strip (Compression 6 or 7, single contiguous JPEG stream)
    if (
      (compression === 6 || compression === 7) &&
      stripOffsets.length === 1 &&
      stripCounts.length === 1 &&
      stripCounts[0] > 1024 &&
      stripOffsets[0] + stripCounts[0] <= file.size
    ) {
      if (await isJpegAtOffset(file, stripOffsets[0])) {
        candidates.push({
          offset: stripOffsets[0],
          length: stripCounts[0],
          width,
          height,
        });
      }
    }
  }

  if (candidates.length === 0) return null;

  // Pick the highest-resolution / largest embedded JPEG preview (within 20 MB safety bound)
  const usable = candidates.filter((c) => c.length <= 20 * 1024 * 1024);
  const pool = usable.length > 0 ? usable : candidates;
  pool.sort((a, b) => {
    const areaDiff = b.width * b.height - a.width * a.height;
    if (areaDiff !== 0) return areaDiff;
    return b.length - a.length;
  });

  const best = pool[0];
  const slice = file.slice(best.offset, best.offset + best.length, 'image/jpeg');
  return new Blob([await slice.arrayBuffer()], { type: 'image/jpeg' });
}
