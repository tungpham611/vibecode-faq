import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { DEFAULT_CATEGORIES } from '../src/lib/categories';
import { seedFaqs } from '../src/lib/seed';

const prisma = new PrismaClient();

async function main() {
  for (const cat of DEFAULT_CATEGORIES) {
    await prisma.category.upsert({
      where: { id: cat.id },
      update: {},
      create: { id: cat.id, name: cat.name, desc: cat.desc, icon: cat.icon, hidden: !!cat.hidden },
    });
  }
  console.log(`Seeded ${DEFAULT_CATEGORIES.length} categories.`);

  const faqCount = await prisma.faq.count();
  if (faqCount === 0) {
    const faqs = seedFaqs();
    for (const f of faqs) {
      await prisma.faq.create({
        data: { categoryId: f.category, question: f.question, answer: f.answer, pinned: f.pinned },
      });
    }
    console.log(`Seeded ${faqs.length} FAQs.`);
  } else {
    console.log('FAQs already exist, skipping FAQ seed.');
  }

  const adminPhone = 'admin';
  const existingAdmin = await prisma.user.findUnique({ where: { phone: adminPhone } });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash('admin123', 10);
    await prisma.user.create({
      data: { name: 'Quản trị viên', phone: adminPhone, passwordHash, role: 'admin' },
    });
    console.log('Seeded default admin user (phone: admin / password: admin123 — change this before going live).');
  } else {
    console.log('Admin user already exists, skipping.');
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
