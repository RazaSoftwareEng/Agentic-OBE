import { NextResponse } from 'next/server';
import { getCurrentUser, STAFF_ROLES } from '@/lib/auth';
import { extractPlan, transcribeOutline } from '@/lib/ai';
import { analyzeClo } from '@/lib/ai/nlp';

export const runtime = 'nodejs';
export const maxDuration = 120; // reading photos + Gemini extraction can take a while

const IMAGE_TYPES: Record<string, string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', heic: 'image/heic', heif: 'image/heif' };

const isImage = (f: File) => f.type.startsWith('image/') || !!IMAGE_TYPES[f.name.toLowerCase().split('.').pop() ?? ''];
const imageMime = (f: File) => (f.type.startsWith('image/') ? f.type : IMAGE_TYPES[f.name.toLowerCase().split('.').pop() ?? '']);

async function fileToText(file: File): Promise<string> {
  const name = file.name.toLowerCase();
  const buf = new Uint8Array(await file.arrayBuffer());
  if (name.endsWith('.pdf')) {
    const { extractText, getDocumentProxy } = await import('unpdf');
    const pdf = await getDocumentProxy(buf);
    const { text } = await extractText(pdf, { mergePages: true });
    const plain = (Array.isArray(text) ? text.join('\n') : text).trim();
    // a scanned PDF has no text layer: read the pages with Gemini vision instead
    if (plain.replace(/\s+/g, '').length < 30) return transcribeOutline([{ mimeType: 'application/pdf', data: Buffer.from(buf) }]);
    return plain;
  }
  if (name.endsWith('.docx')) {
    const mammoth = await import('mammoth');
    const { value } = await mammoth.extractRawText({ buffer: Buffer.from(buf) });
    return value;
  }
  if (name.endsWith('.txt') || name.endsWith('.md') || file.type.startsWith('text/')) {
    return new TextDecoder().decode(buf);
  }
  throw new Error('Unsupported file type — upload images (JPG/PNG), a PDF, DOCX or TXT file.');
}

/** All uploaded files -> outline text. Several images are read together as pages of one outline. */
async function filesToText(files: File[]): Promise<string> {
  const images = files.filter(isImage);
  const others = files.filter((f) => !isImage(f));
  const parts: string[] = [];
  if (images.length) {
    parts.push(await transcribeOutline(await Promise.all(images.map(async (f) => ({ mimeType: imageMime(f), data: Buffer.from(await f.arrayBuffer()) })))));
  }
  for (const f of others) parts.push(await fileToText(f));
  return parts.join('\n\n');
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || !STAFF_ROLES.includes(user.role)) return NextResponse.json({ error: 'Not allowed' }, { status: 401 });
  try {
    const fd = await req.formData();
    const files = fd.getAll('file').filter((f): f is File => typeof f === 'object' && (f as File).size > 0).slice(0, 10);
    let text = String(fd.get('text') ?? '');
    if (files.length) {
      if (files.reduce((n, f) => n + f.size, 0) > 10 * 1024 * 1024) throw new Error('Files are larger than 10 MB in total.');
      text = await filesToText(files);
    }
    text = text.trim();
    if (text.length < 30) {
      throw new Error(
        files.length
          ? 'Could not read enough text from the file. If it is a photo or scan, make sure a Gemini key is set (Settings → AI Engine) and the photo is clear.'
          : 'The outline is too short — paste the course contents or upload the outline file.'
      );
    }
    const totalWeeks = Math.min(20, Math.max(8, Number(fd.get('total_weeks')) || 16));
    const hasLab = fd.get('has_lab') === 'true';
    const plan = await extractPlan(text, { totalWeeks, hasLab });
    if (!plan.topics.length) throw new Error('No topics could be found. Make sure the outline lists course contents (one topic per line or comma-separated).');
    const cloChecks = plan.clos.map((c) => analyzeClo(c.description));
    return NextResponse.json({ plan, text, cloChecks });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
