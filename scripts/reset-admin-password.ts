// Break-glass password reset — run this directly on the server when an
// admin is locked out (no other recovery path exists by design; see README).
//
// Usage:
//   npm run reset-admin-password -- --phone=admin --password=newpassword123
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

function getArg(name: string): string | undefined {
  const prefix = `--${name}=`;
  const arg = process.argv.find((a) => a.startsWith(prefix));
  return arg?.slice(prefix.length);
}

async function main() {
  const phone = getArg('phone');
  const password = getArg('password');

  if (!phone || !password) {
    console.error('Usage: npm run reset-admin-password -- --phone=<sđt> --password=<mật khẩu mới>');
    process.exit(1);
  }
  if (password.length < 6) {
    console.error('Mật khẩu mới phải có ít nhất 6 ký tự.');
    process.exit(1);
  }

  const user = await prisma.user.findUnique({ where: { phone } });
  if (!user) {
    const all = await prisma.user.findMany({ select: { phone: true, role: true } });
    console.error(
      `Không tìm thấy user với SĐT "${phone}". Các user hiện có: ${all.map((u) => `${u.phone} (${u.role})`).join(', ') || '(chưa có user nào)'}`
    );
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.user.update({ where: { phone }, data: { passwordHash } });
  console.log(`Đã đổi mật khẩu cho ${user.name} (${phone}, vai trò: ${user.role}).`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
