import { PrismaClient, Role, VerificationStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const CATEGORY_NAMES = [
  'Electrician',
  'Plumber',
  'Carpenter',
  'AC Mechanic',
  'Painter',
  'House Cleaner',
  'CCTV Installer',
  'Appliance Repair',
];

function slugify(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

async function main() {
  console.log('Seeding categories...');
  const categories = await Promise.all(
    CATEGORY_NAMES.map((name) =>
      prisma.serviceCategory.upsert({
        where: { slug: slugify(name) },
        update: {},
        create: { name, slug: slugify(name) },
      }),
    ),
  );

  const electrician = categories.find((c) => c.name === 'Electrician')!;
  const plumber = categories.find((c) => c.name === 'Plumber')!;

  console.log('Seeding a demo customer...');
  const customerPassword = await bcrypt.hash('Password123!', 12);
  await prisma.user.upsert({
    where: { phone: '+919000000001' },
    update: {},
    create: {
      phone: '+919000000001',
      email: 'customer.demo@example.com',
      fullName: 'Demo Customer',
      passwordHash: customerPassword,
      role: Role.CUSTOMER,
      isPhoneVerified: true,
    },
  });

  console.log('Seeding demo workers around Chennai...');
  const workerSeeds = [
    {
      phone: '+919000000002',
      fullName: 'Ravi Kumar',
      category: electrician,
      lat: 13.0827,
      lng: 80.2707, // Chennai central
      rate: 350,
    },
    {
      phone: '+919000000003',
      fullName: 'Suresh Babu',
      category: plumber,
      lat: 13.0604,
      lng: 80.2496, // T. Nagar
      rate: 300,
    },
  ];

  const workerPassword = await bcrypt.hash('Password123!', 12);
  for (const w of workerSeeds) {
    const user = await prisma.user.upsert({
      where: { phone: w.phone },
      update: {},
      create: {
        phone: w.phone,
        fullName: w.fullName,
        passwordHash: workerPassword,
        role: Role.WORKER,
        isPhoneVerified: true,
      },
    });

    await prisma.workerProfile.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        categoryId: w.category.id,
        skills: [w.category.name],
        bio: `Experienced ${w.category.name.toLowerCase()} serving the Chennai area.`,
        yearsExperience: 6,
        languages: ['Tamil', 'English'],
        hourlyRate: w.rate,
        calloutFee: 100,
        serviceRadiusKm: 10,
        baseLatitude: w.lat,
        baseLongitude: w.lng,
        isAvailable: true,
        verificationStatus: VerificationStatus.VERIFIED,
        ratingAvg: 4.6,
        ratingCount: 12,
        completedJobs: 34,
      },
    });
  }

  console.log('Seed complete.');
  console.log('Demo login: phone +919000000001, password Password123! (customer)');
  console.log('Demo login: phone +919000000002, password Password123! (worker, electrician)');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
