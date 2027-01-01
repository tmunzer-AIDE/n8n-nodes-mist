import type { IExecuteFunctions } from 'n8n-workflow';

// Use a Buffer so the host HTTP helper sends the bytes unchanged, including on
// n8n versions whose FormData implementation differs from Node's global one.
export async function multipart(helpers: IExecuteFunctions['helpers'], index: number, field: string, body: unknown) {
  const file = helpers.assertBinaryData(index, field);
  const bytes = await helpers.getBinaryDataBuffer(index, field);
  const boundary = 'mist-' + crypto.randomUUID();
  const filename = (file.fileName || 'upload').replace(/[^a-zA-Z0-9._-]/g, '_');
  const mime = /^[\w.+-]+\/[\w.+-]+$/.test(file.mimeType) ? file.mimeType : 'application/octet-stream';
  const parts: Buffer[] = [];
  for (const [name, value] of Object.entries(body as Record<string, unknown>)) {
    if (!/^\w+$/.test(name) || name === 'file') throw new Error('Invalid multipart field');
    const text = typeof value === 'string' ? value : JSON.stringify(value);
    parts.push(Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="${name}"\r\n\r\n${text}\r\n`));
  }
  parts.push(Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="${filename}"\r\nContent-Type: ${mime}\r\n\r\n`),
    bytes, Buffer.from(`\r\n--${boundary}--\r\n`));
  return { body: Buffer.concat(parts), contentType: `multipart/form-data; boundary=${boundary}` };
}
