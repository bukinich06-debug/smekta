import { NextResponse } from 'next/server';

export const pdfResponse = (buffer: Buffer, filename: string) => {
  const asciiName = filename.replace(/[^\x20-\x7E]/g, '_');
  const utf8Name = encodeURIComponent(filename);

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${asciiName}"; filename*=UTF-8''${utf8Name}`,
      'Cache-Control': 'no-store',
      'Content-Length': String(buffer.length),
    },
  });
};
