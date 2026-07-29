'use client';

import { useState } from 'react';
import {
  Users,
  Building2,
  CreditCard,
  Activity,
  TrendingUp,
  DollarSign,
  BarChart3,
  Settings,
} from 'lucide-react';
import { Button } from '@signos/ui';
import Link from 'next/link';

interface AdminDashboardProps {
  stats: {
    totalUsers: number;
    activeUsers: number;
    totalOrganizations: number;
    totalSubscriptions: number;
    totalRevenue: number;
    usageStats: any[];
  };
}

export function AdminDashboard({ stats }: AdminDashboardProps) {
  const cards = [
    {
      title: 'Usuarios Totales',
      value: stats.totalUsers.toLocaleString(),
      change: '+12.5%',
      icon: Users,
      color: 'from-blue-500 to-cyan-500',
      href: '/admin/users',
    },
    {
      title: 'Usuarios Activos',
      value: stats.activeUsers.toLocaleString(),
      subtitle: `${((stats.activeUsers / stats.totalUsers) * 100).toFixed(1)}% del total`,
      icon: Activity,
      color: 'from-green-500 to-emerald-500',
      href: '/admin/users?status=active',
    },
    {
      title: 'Organizaciones',
      value: stats.totalOrganizations.toLocaleString(),
      change: '+8.2%',
      icon: Building2,
      color: 'from-purple-500 to-pink-500',
      href: '/admin/organizations',
    },
    {
      title: 'Suscripciones',
      value: stats.totalSubscriptions.toLocaleString(),
      change: '+15.3%',
      icon: CreditCard,
      color: 'from-orange-500 to-red-500',
      href: '/admin/subscriptions',
    },
    {
      title: 'Revenue Total',
      value: `$${stats.totalRevenue.toLocaleString()}`,
      change: '+23.1%',
      icon: DollarSign,
      color: 'from-emerald-500 to-teal-500',
      href: '/admin/revenue',
    },
    {
      title: 'Uso de IA',
      value: stats.usageStats.reduce((acc, curr) => acc + curr._count, 0).toLocaleString(),
      subtitle: 'Llamadas este mes',
      icon: BarChart3,
      color: 'from-indigo-500 to-purple-500',
      href: '/admin/usage',
    },
  ];

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950">
      {/* Header */}
      <div className="bg-white dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-neutral-900 dark:text-white">
                Panel de Administración
              </h1>
              <p className="text-neutral-600 dark:text-neutral-400 mt-1">
                Gestión completa de la plataforma
              </p>
            </div>
            <Link href="/admin/settings">
              <Button leftIcon={<Settings />}>
                Configuración
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {cards.map((card, idx) => (
            <Link key={idx} href={card.href}>
              <div className="bg-white dark:bg-neutral-900 rounded-xl p-6 border border-neutral-200 dark:border-neutral-800 hover:shadow-lg transition-shadow cursor-pointer">
                <div className="flex items-start justify-between mb-4">
                  <div className={`p-3 rounded-xl bg-gradient-to-br ${card.color}`}>
                    <card.icon className="w-6 h-6 text-white" />
                  </div>
                  {card.change && (
                    <div className="flex items-center gap-1 text-semantic-success-DEFAULT text-sm font-medium">
                      <TrendingUp className="w-4 h-4" />
                      {card.change}
                    </div>
                  )}
                </div>
                <div className="text-3xl font-bold text-neutral-900 dark:text-white mb-1">
                  {card.value}
                </div>
                <div className="text-sm text-neutral-600 dark:text-neutral-400">
                  {card.subtitle || card.title}
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Recent Activity */}
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="bg-white dark:bg-neutral-900 rounded-xl p-6 border border-neutral-200 dark:border-neutral-800">
            <h2 className="text-xl font-bold text-neutral-900 dark:text-white mb-4">
              Actividad Reciente
            </h2>
            {/* Activity log component */}
          </div>

          <div className="bg-white dark:bg-neutral-900 rounded-xl p-6 border border-neutral-200 dark:border-neutral-800">
            <h2 className="text-xl font-bold text-neutral-900 dark:text-white mb-4">
              Uso de API
            </h2>
            {/* API usage chart */}
          </div>
        </div>
      </div>
    </div>
  );
}