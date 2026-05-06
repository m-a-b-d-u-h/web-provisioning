import { NextRequest, NextResponse } from 'next/server';
import { parse } from 'csv-parse/sync';
import { runProvisioning, ProvisioningOptions, CsvRow } from '@/lib/huawei-provisioner';

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  
  const host = formData.get('host') as string;
  const user = formData.get('user') as string;
  const pass = formData.get('pass') as string;
  const slot = formData.get('slot') as string;
  const pon = formData.get('pon') as string;
  const file = formData.get('file') as File;

  if (!host || !user || !pass || !slot || !pon || !file) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  const csvContent = await file.text();
  const rows = parse(csvContent, {
    delimiter: ';',
    skip_empty_lines: true,
  }) as string[][];

  const data: CsvRow[] = rows.map(row => ({
    cod: row[0],
    nome: row[1],
    serial: row[2],
  }));

  const options: ProvisioningOptions = { host, user, pass, slot, pon };

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      for await (const log of runProvisioning(options, data)) {
        controller.enqueue(encoder.encode(log + '\n'));
      }
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
}
