import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const existingPortfolio = await prisma.portfolioItem.count();
  if (existingPortfolio === 0) {
    await prisma.portfolioItem.createMany({
      data: [
        {
          title: 'Executive Corporate Web Platform',
          category: 'Web Development',
          description: 'Responsive multi-page corporate website with custom service showcase and client inquiry workflow.',
          coverImage: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=80',
          liveUrl: '#',
          isFeatured: true,
        },
        {
          title: 'Luxury Brand Identity & Visual System',
          category: 'Brand Identity',
          description: 'Complete visual identity kit including bespoke monogram, color architecture, and stationery.',
          coverImage: 'https://images.unsplash.com/photo-1634942537034-2531766767d1?auto=format&fit=crop&w=900&q=80',
          liveUrl: '#',
          isFeatured: true,
        },
        {
          title: 'Digital Publishing & Reader Web App',
          category: 'Full-Stack App',
          description: 'Custom full-stack publishing platform featuring role-based dashboards, draft management, and reader views.',
          coverImage: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=900&q=80',
          liveUrl: '#',
          isFeatured: true,
        },
      ],
    });
  }

  const existingPackages = await prisma.servicePackage.count();
  if (existingPackages === 0) {
    await prisma.servicePackage.createMany({
      data: [
        {
          name: 'Brand Launch Kit',
          tag: 'For New Ventures',
          features: [
            'Primary & Secondary Logo Suite',
            'Brand Color & Typography Guide',
            'Social Media Launch Graphics',
            '1-Page Responsive Landing Site',
          ],
          isFeatured: false,
          isComingSoon: false,
          displayOrder: 1,
        },
        {
          name: 'Business Growth Suite',
          tag: 'Most Requested',
          features: [
            'Complete Brand Identity System',
            'Multi-Page Responsive Website',
            'Contact & Service Booking Forms',
            '30 Days Post-Launch Maintenance',
          ],
          isFeatured: true,
          isComingSoon: false,
          displayOrder: 2,
        },
        {
          name: 'Custom Web Application',
          tag: 'Full-Stack Engineering',
          features: [
            'Frontend + Backend Architecture',
            'Custom Dashboards & User Auth',
            'Database & REST API Integration',
            'Dedicated Retainer Support Option',
          ],
          isFeatured: false,
          isComingSoon: false,
          displayOrder: 3,
        },
      ],
    });
  }

  console.log('Starter portfolio and packages seeded.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });