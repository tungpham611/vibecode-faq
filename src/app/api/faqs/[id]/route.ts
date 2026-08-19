import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdmin, isErrorResponse } from '@/lib/api-auth';
import { formatDate } from '@/lib/format';
import { fireWebhook } from '@/lib/webhook';

function mapFaq(f: { id: number; categoryId: string; question: string; answer: string; pinned: boolean; updatedAt: Date }) {
  return {
    id: f.id,
    category: f.categoryId,
    question: f.question,
    answer: f.answer,
    pinned: f.pinned,
    updated: formatDate(f.updatedAt),
  };
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdmin();
  if (isErrorResponse(auth)) return auth;

  const id = Number(params.id);
  const existing = await prisma.faq.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: 'Không tìm thấy câu hỏi.' }, { status: 404 });

  const body = await req.json().catch(() => null);
  const data: { question?: string; answer?: string; categoryId?: string; pinned?: boolean } = {};

  if (body?.question !== undefined) {
    const question = String(body.question).trim();
    if (!question) return NextResponse.json({ error: 'Vui lòng nhập đầy đủ câu hỏi và câu trả lời.' }, { status: 400 });
    data.question = question;
  }
  if (body?.answer !== undefined) {
    const answer = String(body.answer).trim();
    if (!answer) return NextResponse.json({ error: 'Vui lòng nhập đầy đủ câu hỏi và câu trả lời.' }, { status: 400 });
    data.answer = answer;
  }
  if (body?.category !== undefined) {
    const cat = await prisma.category.findUnique({ where: { id: String(body.category) } });
    if (!cat) return NextResponse.json({ error: 'Danh mục không tồn tại.' }, { status: 400 });
    data.categoryId = String(body.category);
  }
  if (body?.pinned !== undefined) {
    data.pinned = !!body.pinned;
  }

  const faq = await prisma.faq.update({ where: { id }, data });
  fireWebhook('faq.updated', mapFaq(faq));
  return NextResponse.json(mapFaq(faq));
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdmin();
  if (isErrorResponse(auth)) return auth;

  const id = Number(params.id);
  const existing = await prisma.faq.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: 'Không tìm thấy câu hỏi.' }, { status: 404 });

  await prisma.faq.delete({ where: { id } });
  fireWebhook('faq.deleted', { id: existing.id, question: existing.question });
  return NextResponse.json({ ok: true });
}
