import { NextResponse } from 'next/server';
import { getCommunityBurnStats, recordCommunityBurn } from '@/lib/burn/communityStore';

export const dynamic = 'force-dynamic';

export async function GET() {
  const stats = getCommunityBurnStats();
  return NextResponse.json({
    ok: true,
    communityBurned: stats.communityBurned,
    forgePurchases: stats.forgePurchases,
    fetchedAt: new Date().toISOString(),
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { amount?: number };
    const amount = Math.floor(Number(body.amount ?? 0));
    if (amount <= 0) {
      const stats = getCommunityBurnStats();
      return NextResponse.json({
        ok: true,
        communityBurned: stats.communityBurned,
        forgePurchases: stats.forgePurchases,
      });
    }

    const stats = recordCommunityBurn(amount);
    return NextResponse.json({
      ok: true,
      communityBurned: stats.communityBurned,
      forgePurchases: stats.forgePurchases,
    });
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid burn report.' }, { status: 400 });
  }
}