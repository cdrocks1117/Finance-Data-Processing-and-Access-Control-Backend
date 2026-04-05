import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clean existing data
  await prisma.financialRecord.deleteMany();
  await prisma.user.deleteMany();

  // Create users
  const adminPassword = await bcrypt.hash('Admin@1234', 12);
  const analystPassword = await bcrypt.hash('Analyst@1234', 12);
  const viewerPassword = await bcrypt.hash('Viewer@1234', 12);

  const admin = await prisma.user.create({
    data: {
      name: 'Admin User',
      email: 'admin@finance.com',
      password: adminPassword,
      role: 'ADMIN',
      status: 'ACTIVE',
    },
  });

  const analyst = await prisma.user.create({
    data: {
      name: 'Analyst User',
      email: 'analyst@finance.com',
      password: analystPassword,
      role: 'ANALYST',
      status: 'ACTIVE',
    },
  });

  await prisma.user.create({
    data: {
      name: 'Viewer User',
      email: 'viewer@finance.com',
      password: viewerPassword,
      role: 'VIEWER',
      status: 'ACTIVE',
    },
  });

  console.log(`✅ Created 3 users: admin, analyst, viewer`);

  // Seed financial records across multiple categories and months
  const categories = ['Salary', 'Freelance', 'Rent', 'Groceries', 'Utilities', 'Entertainment', 'Healthcare', 'Travel'];
  const records = [
    // Income records
    { amount: 85000, type: 'INCOME' as const, category: 'Salary', date: new Date('2024-01-05'), notes: 'Monthly salary - January', createdById: admin.id },
    { amount: 15000, type: 'INCOME' as const, category: 'Freelance', date: new Date('2024-01-15'), notes: 'Web design project', createdById: admin.id },
    { amount: 85000, type: 'INCOME' as const, category: 'Salary', date: new Date('2024-02-05'), notes: 'Monthly salary - February', createdById: admin.id },
    { amount: 8500,  type: 'INCOME' as const, category: 'Freelance', date: new Date('2024-02-20'), notes: 'Consulting fee', createdById: admin.id },
    { amount: 85000, type: 'INCOME' as const, category: 'Salary', date: new Date('2024-03-05'), notes: 'Monthly salary - March', createdById: admin.id },
    { amount: 20000, type: 'INCOME' as const, category: 'Freelance', date: new Date('2024-03-12'), notes: 'Mobile app project', createdById: analyst.id },
    { amount: 85000, type: 'INCOME' as const, category: 'Salary', date: new Date('2024-04-05'), notes: 'Monthly salary - April', createdById: admin.id },
    { amount: 85000, type: 'INCOME' as const, category: 'Salary', date: new Date('2024-05-05'), notes: 'Monthly salary - May', createdById: admin.id },
    { amount: 12000, type: 'INCOME' as const, category: 'Freelance', date: new Date('2024-05-22'), notes: 'API integration project', createdById: analyst.id },

    // Expense records
    { amount: 25000, type: 'EXPENSE' as const, category: 'Rent', date: new Date('2024-01-01'), notes: 'Monthly rent - January', createdById: admin.id },
    { amount: 8200,  type: 'EXPENSE' as const, category: 'Groceries', date: new Date('2024-01-10'), notes: 'Monthly groceries', createdById: admin.id },
    { amount: 3500,  type: 'EXPENSE' as const, category: 'Utilities', date: new Date('2024-01-18'), notes: 'Electricity and internet', createdById: admin.id },
    { amount: 2100,  type: 'EXPENSE' as const, category: 'Entertainment', date: new Date('2024-01-25'), notes: 'Movies and dining', createdById: admin.id },
    { amount: 25000, type: 'EXPENSE' as const, category: 'Rent', date: new Date('2024-02-01'), notes: 'Monthly rent - February', createdById: admin.id },
    { amount: 7800,  type: 'EXPENSE' as const, category: 'Groceries', date: new Date('2024-02-12'), notes: 'Monthly groceries', createdById: admin.id },
    { amount: 15000, type: 'EXPENSE' as const, category: 'Healthcare', date: new Date('2024-02-18'), notes: 'Medical checkup and medicines', createdById: admin.id },
    { amount: 25000, type: 'EXPENSE' as const, category: 'Rent', date: new Date('2024-03-01'), notes: 'Monthly rent - March', createdById: admin.id },
    { amount: 8500,  type: 'EXPENSE' as const, category: 'Groceries', date: new Date('2024-03-08'), notes: 'Monthly groceries', createdById: admin.id },
    { amount: 35000, type: 'EXPENSE' as const, category: 'Travel', date: new Date('2024-03-20'), notes: 'Holiday trip', createdById: analyst.id },
    { amount: 25000, type: 'EXPENSE' as const, category: 'Rent', date: new Date('2024-04-01'), notes: 'Monthly rent - April', createdById: admin.id },
    { amount: 9000,  type: 'EXPENSE' as const, category: 'Groceries', date: new Date('2024-04-10'), notes: 'Monthly groceries', createdById: admin.id },
    { amount: 4200,  type: 'EXPENSE' as const, category: 'Utilities', date: new Date('2024-04-20'), notes: 'Electricity, internet, water', createdById: admin.id },
    { amount: 25000, type: 'EXPENSE' as const, category: 'Rent', date: new Date('2024-05-01'), notes: 'Monthly rent - May', createdById: admin.id },
    { amount: 8100,  type: 'EXPENSE' as const, category: 'Groceries', date: new Date('2024-05-09'), notes: 'Monthly groceries', createdById: admin.id },
    { amount: 6500,  type: 'EXPENSE' as const, category: 'Entertainment', date: new Date('2024-05-18'), notes: 'Concert tickets and dining', createdById: analyst.id },
  ];

  await prisma.financialRecord.createMany({ data: records });
  console.log(`✅ Created ${records.length} financial records`);

  console.log('\n🎉 Seed complete! Login credentials:');
  console.log('─────────────────────────────────────────');
  console.log('  Admin:   admin@finance.com   / Admin@1234');
  console.log('  Analyst: analyst@finance.com / Analyst@1234');
  console.log('  Viewer:  viewer@finance.com  / Viewer@1234');
  console.log('─────────────────────────────────────────');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
