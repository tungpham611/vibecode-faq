import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdmin, isErrorResponse } from '@/lib/api-auth';
import { hashPassword } from '@/lib/auth';
import { fireWebhook } from '@/lib/webhook';

export async function GET() {
  const auth = await requireAdmin();
  if (isErrorResponse(auth)) return auth;

  const users = await prisma.user.findMany({ orderBy: { id: 'asc' }, select: { id: true, name: true, phone: true, role: true } });
  return NextResponse.json(users);
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (isErrorResponse(auth)) return auth;

  const body = await req.json().catch(() => null);
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const phone = typeof body?.phone === 'string' ? body.phone.trim() : '';
  const password = typeof body?.password === 'string' ? body.password : '';
  const role = body?.role === 'admin' ? 'admin' : 'user';

  if (!name || !phone || !password) {
    return NextResponse.json({ error: 'Vui lòng nhập đầy đủ thông tin.' }, { status: 400 });
  }
  if (await prisma.user.findUnique({ where: { phone } })) {
    return NextResponse.json({ error: 'Số điện thoại này đã được đăng ký.' }, { status: 409 });
  }

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({ data: { name, phone, passwordHash, role } });
  fireWebhook('user.created', { id: user.id, name: user.name, phone: user.phone, role: user.role });

  return NextResponse.json({ id: user.id, name: user.name, phone: user.phone, role: user.role }, { status: 201 });
}
