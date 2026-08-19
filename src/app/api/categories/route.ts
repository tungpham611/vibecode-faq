import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdmin, isErrorResponse } from '@/lib/api-auth';
import { fireWebhook } from '@/lib/webhook';
import { slugify } from '@/lib/slugify';

function mapCategory(c: { id: string; name: string; desc: string | null; icon: string; hidden: boolean }) {
  return { id: c.id, name: c.name, desc: c.desc ?? undefined, icon: c.icon, hidden: c.hidden };
}

export async function GET() {
  const categories = await prisma.category.findMany({ orderBy: { id: 'asc' } });
  return NextResponse.json(categories.map(mapCategory));
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (isErrorResponse(auth)) return auth;

  const body = await req.json().catch(() => null);
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const desc = typeof body?.desc === 'string' ? body.desc.trim() : '';
  const icon = typeof body?.icon === 'string' ? body.icon : 'info';

  if (!name) {
    return NextResponse.json({ error: 'Vui lòng nhập tên nhóm câu hỏi.' }, { status: 400 });
  }

  let id = slugify(name);
  let suffix = 2;
  while (await prisma.category.findUnique({ where: { id } })) {
    id = `${slugify(name)}-${suffix}`;
    suffix += 1;
  }

  const category = await prisma.category.create({ data: { id, name, desc: desc || null, icon } });
  fireWebhook('category.created', mapCategory(category));
  return NextResponse.json(mapCategory(category), { status: 201 });
}
