import { prisma } from '@signos/database';
import { TrendingUp, TrendingDown, Activity, Zap, Clock, DollarSign } from 'lucide-react';

interface StatsCardsProps {
  userId: string;
}

async function getStats(userId: string) {
  const now = new Date();
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  // Total usage this month
  const currentUsage = await prisma.usageRecord.count({
    where: {
      userId,
      createdAt: { gte: currentMonth },
    },
  });

  // Last month usage
  const lastMonthUsage = await prisma.usageRecord.count({
    where: {
      userId,
      createdAt: { gte: lastMonth, lt: currentMonth },
    },
  });

  // Total conversations
  const totalConversations = await prisma.conversation.count({
    where: { userId },
  });

  // Active conversations
  const activeConversations = await prisma.conversation.count({
    where: { userId, isActive: true },
  });

  // Total tokens used this month
  const tokensUsed = await prisma.usageRecord.aggregate({
    where: {
      userId,
      createdAt: { gte: currentMonth },
    },
    _sum: { tokens: true },
  });

  // Average response time (simulated)
  const avgResponseTime = 87; // ms

  const usageChange = lastMonthUsage
    ? ((currentUsage - lastMonthUsage) / lastMonthUsage) * 100
    : 0;

  return {
    currentUsage,
    usageChange,
    totalConversations,
    activeConversations,
    tokensUsed: tokensUsed._sum.tokens || 0,
    avgResponseTime,
  };
}

export async function StatsCards({ userId }: StatsCardsProps) {
  const stats = await getStats(userId);

  const cards = [
    {
      title: 'Uso este mes',
      value: stats.currentUsage.toLocaleString(),
      change: stats.usageChange,
      icon: Activity,
      color: 'from-blue-500 to-cyan-500',
    },
    {
      title: 'Conversaciones',
      value: stats.totalConversations.toLocaleString(),
      subtitle: `${stats.activeConversations} activas`,
      icon: Zap,
      color: 'from-purple-500 to-pink-500',
    },
    {
      title: 'Tokens usados',
      value: (stats.tokensUsed / 1000).toFixed(1) + 'K',
      icon: DollarSign,
      color: 'from-green-500 to-emerald-500',
    },
    {
      title: 'Tiempo respuesta',
      value: stats.avgResponseTime + 'ms',
      subtitle: 'Promedio',
      icon: Clock,
      color: 'from-orange-500 to-red-500',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card, index) => (
        <div
          key={index}
          className="bg-white dark:bg-neutral-900 rounded-xl p-6 border border-neutral-200 dark:border-neutral-800 hover:shadow-lg transition-shadow"
        >
          <div className="flex items-start justify-between mb-4">
            <div className={`p-3 rounded-xl bg-gradient-to-br ${card.color}`}>
              <card.icon className="w-6 h-6 text-white" />
            </div>

            {card.change !== undefined && (
              <div
                className={`flex items-center gap-1 text-sm font-medium ${
                  card.change >= 0
                    ? 'text-semantic-success-DEFAULT'
                    : 'text-semantic-error-DEFAULT'
                }`}
              >
                {card.change >= 0 ? (
                  <TrendingUp className="w-4 h-4" />
                ) : (
                  <TrendingDown className="w-4 h-4" />
                )}
                {Math.abs(card.change).toFixed(1)}%
              </div>
            )}
          </div>

          <div>
            <div className="text-3xl font-bold text-neutral-900 dark:text-white mb-1">
              {card.value}
            </div>
            <div className="text-sm text-neutral-600 dark:text-neutral-400">
              {card.subtitle || card.title}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}