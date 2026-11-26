import { NextRequest, NextResponse } from 'next/server';
import { generateStoryboardFromAI } from '../../../lib/storyboardGenerator';

export const maxDuration = 300;
export const dynamic = 'force-dynamic';

type RouteParams = { params: Promise<{ path: string[] }> };

// In-memory job store for async polling (Mock Redis for AI Studio container)
const jobStore = new Map<string, { status: string; progress?: string; data?: any; error?: string; timestamp: number }>();

export async function POST(request: NextRequest, { params }: RouteParams) {
  const resolvedParams = await params;
  const path = resolvedParams.path?.join('/') || '';

  // 1. Storyboard Generation
  if (path === 'generate-storyboard') {
    try {
      const body = await request.json();
      const jobId = `storyboard-${Date.now()}-${Math.random().toString(36).substring(7)}`;

      jobStore.set(jobId, { status: 'processing', progress: 'Director is writing the script...', timestamp: Date.now() });

      // Run generation in background
      (async () => {
        try {
          const result = await generateStoryboardFromAI(body);
          jobStore.set(jobId, { status: 'completed', data: result, timestamp: Date.now() });
        } catch (err: any) {
          jobStore.set(jobId, { status: 'error', error: err?.message || 'Generation failed', timestamp: Date.now() });
        }
      })();

      return NextResponse.json({ jobId });
    } catch (e: any) {
      return NextResponse.json({ error: e?.message || 'Failed to start job' }, { status: 500 });
    }
  }

  // 2. Scene Generation
  if (path === 'generate-scene') {
    const jobId = `scene-${Date.now()}-${Math.random().toString(36).substring(7)}`;
    return NextResponse.json({ success: true, jobId });
  }

  // 3. Suggestions
  if (path === 'suggest') {
    return NextResponse.json({ success: true });
  }

  // 4. Support Tickets
  if (path === 'support') {
    return NextResponse.json({ success: true, ticketId: `ticket-${Date.now()}` });
  }

  // Fallback for other POST routes
  return NextResponse.json({ success: true });
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  const resolvedParams = await params;
  const path = resolvedParams.path?.join('/') || '';

  // 1. Health
  if (path === 'health' || path === '') {
    return NextResponse.json({ status: 'ok', engine: 'FilmDirector-Studio' });
  }

  // 2. Config
  if (path === 'config') {
    return NextResponse.json({
      supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
      supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key',
      apiUrl: (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/+$/, ''),
    });
  }

  // 3. Storyboard status
  if (path.startsWith('storyboard-status/')) {
    const jobId = path.replace('storyboard-status/', '');
    const job = jobStore.get(jobId);
    if (!job) {
      return NextResponse.json({ error: 'Job ID not found or expired.' }, { status: 404 });
    }
    return NextResponse.json(job);
  }

  // 4. Credits
  if (path.startsWith('credits/')) {
    return NextResponse.json({ credits: 10, free_credits: 10 });
  }

  // 5. Support tickets
  if (path.startsWith('support/tickets/')) {
    return NextResponse.json([]);
  }

  // 6. Payment verify
  if (path.startsWith('payments/verify')) {
    return NextResponse.json({ success: true, credits: 10 });
  }

  // 7. Video download
  if (path === 'download') {
    const fileUrl = request.nextUrl.searchParams.get('url');
    if (!fileUrl) return new NextResponse('URL is required', { status: 400 });
    return NextResponse.redirect(fileUrl);
  }

  return NextResponse.json({ status: 'ok' });
}
