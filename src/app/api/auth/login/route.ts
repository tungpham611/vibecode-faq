import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { verifyPassword, createSession } from '@/lib/auth';
import { fireWebhook } from '@/lib/webhook';

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const phone = typeof body?.phone === 'string' ? body.phone.trim() : '';
  const password = typeof body?.password === 'string' ? body.password : '';

  if (!phone || !password) {
    return NextResponse.json({ error: 'Sai số điện thoại hoặc mật khẩu.' }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { phone } });
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return NextResponse.json({ error: 'Sai số điện thoại hoặc mật khẩu.' }, { status: 401 });
  }

  await createSession(user.id);
  fireWebhook('user.login', { id: user.id, phone: user.phone });

  return NextResponse.json({ user: { id: user.id, name: user.name, phone: user.phone, role: user.role } });
}
