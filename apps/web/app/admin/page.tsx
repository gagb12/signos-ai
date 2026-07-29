import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@signos/auth';
import { prisma } from '@signos/database';
import { AdminDashboard } from '@/components/admin/AdminDashboard';

export default async function AdminPage() {
  const session = await getServerSession(authOptions);

  if (!session || !['ADMIN', 'SUPER_ADMIN'].includes(session.user.role)) {
    redirect('/dashboard');
  }

  // Get stats
  const [
    totalUsers,
    activeUsers,
    totalOrganizations,
    totalSubscriptions,
    totalRevenue,
    usageStats,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { status: 'ACTIVE' } }),
    prisma.organization.count(),
    prisma.subscription.count({ where: { status: 'ACTIVE' } }),
    prisma.invoice.aggregate({
      where: { status: 'PAID' },
      _sum: { total: true },
    }),
    prisma.usageRecord.groupBy({
      by: ['type'],
      _count: true,
      _sum: { units: true },
    }),
  ]);

  return (
    <AdminDashboard
      stats={{
        totalUsers,
        activeUsers,
        totalOrganizations,
        totalSubscriptions,
        totalRevenue: totalRevenue._sum.total || 0,
        usageStats,
      }}
    />
  );
}