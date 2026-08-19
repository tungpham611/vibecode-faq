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

export async function GET() {
  const faqs = await prisma.faq.findMany({ orderBy: { id: 'desc' } });
  return NextResponse.json(faqs.map(mapFaq));
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (isErrorResponse(auth)) return auth;

  const body = await req.json().catch(() => null);
  const question = typeof body?.question === 'string' ? body.question.trim() : '';
  const answer = typeof body?.answer === 'string' ? body.answer.trim() : '';
  const category = typeof body?.category === 'string' ? body.category : '';
  const pinned = !!body?.pinned;

  if (!question || !answer) {
    return NextResponse.json({ error: 'Vui lòng nhập đầy đủ câu hỏi và câu trả lời.' }, { status: 400 });
  }
  const cat = await prisma.category.findUnique({ where: { id: category } });
  if (!cat) {
    return NextResponse.json({ error: 'Danh mục không tồn tại.' }, { status: 400 });
  }

  const faq = await prisma.faq.create({ data: { question, answer, categoryId: category, pinned } });
  fireWebhook('faq.created', mapFaq(faq));
  return NextResponse.json(mapFaq(faq), { status: 201 });
}
