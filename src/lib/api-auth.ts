import { NextResponse } from 'next/server';
import { getSessionUser, type SessionUser } from './auth';

// Server-side permission gate for mutating routes. UI-level role checks are
// a convenience only — this is what actually stops a non-admin from writing
// via a direct API call.
export async function requireAdmin(): Promise<SessionUser | NextResponse> {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Vui lòng đăng nhập.' }, { status: 401 });
  }
  if (user.role !== 'admin') {
    return NextResponse.json({ error: 'Không có quyền thực hiện thao tác này.' }, { status: 403 });
  }
  return user;
}

export function isErrorResponse(value: unknown): value is NextResponse {
  return value instanceof NextResponse;
}
