import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdmin, isErrorResponse } from '@/lib/api-auth';
import { fireWebhook } from '@/lib/webhook';

function mapCategory(c: { id: string; name: string; desc: string | null; icon: string; hidden: boolean }) {
  return { id: c.id, name: c.name, desc: c.desc ?? undefined, icon: c.icon, hidden: c.hidden };
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdmin();
  if (isErrorResponse(auth)) return auth;

  const existing = await prisma.category.findUnique({ where: { id: params.id } });
  if (!existing) return NextResponse.json({ error: 'Không tìm thấy nhóm câu hỏi.' }, { status: 404 });

  const body = await req.json().catch(() => null);
  const data: { name?: string; desc?: string | null; icon?: string } = {};

  if (body?.name !== undefined) {
    const name = String(body.name).trim();
    if (!name) return NextResponse.json({ error: 'Vui lòng nhập tên nhóm câu hỏi.' }, { status: 400 });
    data.name = name;
  }
  if (body?.desc !== undefined) {
    const desc = String(body.desc).trim();
    data.desc = desc || null;
  }
  if (body?.icon !== undefined) {
    data.icon = String(body.icon);
  }

  const category = await prisma.category.update({ where: { id: params.id }, data });
  fireWebhook('category.updated', mapCategory(category));
  return NextResponse.json(mapCategory(category));
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdmin();
  if (isErrorResponse(auth)) return auth;

  const existing = await prisma.category.findUnique({ where: { id: params.id } });
  if (!existing) return NextResponse.json({ error: 'Không tìm thấy nhóm câu hỏi.' }, { status: 404 });

  const faqCount = await prisma.faq.count({ where: { categoryId: params.id } });
  if (faqCount > 0) {
    return NextResponse.json({ error: 'Không thể xoá: nhóm này vẫn còn câu hỏi.' }, { status: 400 });
  }

  await prisma.category.delete({ where: { id: params.id } });
  fireWebhook('category.deleted', { id: existing.id, name: existing.name });
  return NextResponse.json({ ok: true });
}
