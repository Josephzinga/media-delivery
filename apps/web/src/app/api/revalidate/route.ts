import { revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';

/**
 * Webhook appelé par l'API Nest à chaque publication/dépublivation :
 * POST { "secret": REVALIDATE_SECRET, "tag": "tenders" }
 * Les tags utilisés : settings, services, realisations, tenders, articles, pages, team, gallery, documents
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (body?.secret !== process.env.REVALIDATE_SECRET) {
      return NextResponse.json({ message: 'Secret invalide' }, { status: 401 });
    }
    const tag = String(body?.tag ?? '');
    if (!tag) {
      return NextResponse.json({ message: 'Tag manquant' }, { status: 400 });
    }
    revalidateTag(tag, { expire: 0 });
    return NextResponse.json({ revalidated: true, tag });
  } catch {
    return NextResponse.json({ message: 'Requête invalide' }, { status: 400 });
  }
}
