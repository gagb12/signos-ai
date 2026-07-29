import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@signos/auth';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { StatsCards } from '@/components/dashboard/StatsCards';
import { QuickActions } from '@/components/dashboard/QuickActions';
import { RecentActivity } from '@/components/dashboard/RecentActivity';
import { UsageChart } from '@/components/dashboard/UsageChart';
import { AIFunctions } from '@/components/dashboard/AIFunctions';

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect('/auth/signin');
  }

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950">
      <DashboardHeader user={session.user} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-neutral-900 dark:text-white mb-2">
            Bienvenido, {session.user.name}
          </h1>
          <p className="text-neutral-600 dark:text-neutral-400">
            Aquí está tu resumen de actividad
          </p>
        </div>

        {/* Stats Cards */}
        <StatsCards userId={session.user.id} />

        {/* Quick Actions */}
        <QuickActions />

        {/* Grid Layout */}
        <div className="grid lg:grid-cols-3 gap-8 mt-8">
          {/* Left Column - 2/3 */}
          <div className="lg:col-span-2 space-y-8">
            <UsageChart userId={session.user.id} />
            <AIFunctions />
          </div>

          {/* Right Column - 1/3 */}
          <div className="space-y-8">
            <RecentActivity userId={session.user.id} />
          </div>
        </div>
      </main>
    </div>
  );
}