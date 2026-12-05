/**
 * Minimal POSIX ustar writer. Submissions are streamed into the sandbox on stdin
 * as a tar archive, so the runner never bind-mounts host directories into a container.
 */
const BLOCK = 512;

function writeString(buf: Buffer, offset: number, length: number, value: string) {
  buf.write(value, offset, Math.min(Buffer.byteLength(value), length), 'utf8');
}
function writeOctal(buf: Buffer, offset: number, length: number, value: number) {
  writeString(buf, offset, length, value.toString(8).padStart(length - 1, '0') + '\0');
}

export function createTar(files: Record<string, string>, mtime = Math.floor(Date.now() / 1000)): Buffer {
  const parts: Buffer[] = [];
  for (const [name, contents] of Object.entries(files)) {
    if (!/^[A-Za-z0-9_.-]{1,100}$/.test(name) || name.startsWith('.')) throw new Error(`unsafe archive filename: ${name}`);
    const data = Buffer.from(contents, 'utf8');
    const header = Buffer.alloc(BLOCK, 0);
    writeString(header, 0, 100, name);
    writeOctal(header, 100, 8, 0o644);
    writeOctal(header, 108, 8, 0);
    writeOctal(header, 116, 8, 0);
    writeOctal(header, 124, 12, data.length);
    writeOctal(header, 136, 12, mtime);
    header.fill(0x20, 148, 156); // checksum placeholder (spaces)
    header[156] = 0x30; // '0' regular file
    writeString(header, 257, 6, 'ustar\0');
    writeString(header, 263, 2, '00');
    let sum = 0;
    for (const byte of header) sum += byte;
    writeString(header, 148, 8, sum.toString(8).padStart(6, '0') + '\0 ');
    parts.push(header, data);
    const pad = (BLOCK - (data.length % BLOCK)) % BLOCK;
    if (pad) parts.push(Buffer.alloc(pad, 0));
  }
  parts.push(Buffer.alloc(BLOCK * 2, 0));
  return Buffer.concat(parts);
}
