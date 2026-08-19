import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAdmin, isErrorResponse } from '@/lib/api-auth';
import { hashPassword } from '@/lib/auth';
import { fireWebhook } from '@/lib/webhook';

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdmin();
  if (isErrorResponse(auth)) return auth;

  const id = Number(params.id);
  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: 'Không tìm thấy user.' }, { status: 404 });

  const body = await req.json().catch(() => null);
  const data: { role?: string; passwordHash?: string } = {};

  if (body?.role !== undefined) {
    if (id === auth.id) {
      return NextResponse.json({ error: 'Không thể tự đổi vai trò của chính mình.' }, { status: 400 });
    }
    data.role = body.role === 'admin' ? 'admin' : 'user';
  }
  if (body?.password !== undefined) {
    const password = String(body.password);
    if (password.length < 6) {
      return NextResponse.json({ error: 'Mật khẩu mới phải có ít nhất 6 ký tự.' }, { status: 400 });
    }
    data.passwordHash = await hashPassword(password);
  }

  const user = await prisma.user.update({ where: { id }, data });
  if (data.role) {
    fireWebhook('user.role_changed', { id: user.id, phone: user.phone, role: user.role });
  }
  return NextResponse.json({ id: user.id, name: user.name, phone: user.phone, role: user.role });
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdmin();
  if (isErrorResponse(auth)) return auth;

  const id = Number(params.id);
  if (id === auth.id) {
    return NextResponse.json({ error: 'Không thể tự xoá chính mình.' }, { status: 400 });
  }
  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: 'Không tìm thấy user.' }, { status: 404 });

  await prisma.user.delete({ where: { id } });
  fireWebhook('user.deleted', { id: existing.id, phone: existing.phone });
  return NextResponse.json({ ok: true });
}
