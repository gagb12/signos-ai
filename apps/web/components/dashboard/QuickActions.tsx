'use client';

import { Button } from '@signos/ui';
import {
  Mic,
  Volume2,
  Video,
  FileText,
  Users,
  MessageSquare,
  Upload,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';

const actions = [
  {
    icon: Mic,
    label: 'Voz a Texto',
    href: '/dashboard/speech-to-text',
    color: 'from-blue-500 to-cyan-500',
  },
  {
    icon: Volume2,
    label: 'Texto a Voz',
    href: '/dashboard/text-to-speech',
    color: 'from-purple-500 to-pink-500',
  },
  {
    icon: Video,
    label: 'Señas a Texto',
    href: '/dashboard/sign-to-text',
    color: 'from-green-500 to-emerald-500',
  },
  {
    icon: Users,
    label: 'Avatar 3D',
    href: '/dashboard/text-to-sign',
    color: 'from-orange-500 to-red-500',
  },
  {
    icon: Upload,
    label: 'Subir Video',
    href: '/dashboard/video-translator',
    color: 'from-pink-500 to-rose-500',
  },
  {
    icon: FileText,
    label: 'Documentos',
    href: '/dashboard/documents',
    color: 'from-indigo-500 to-purple-500',
  },
  {
    icon: MessageSquare,
    label: 'Live Meeting',
    href: '/dashboard/live-meeting',
    color: 'from-cyan-500 to-blue-500',
  },
  {
    icon: Sparkles,
    label: 'AI Assistant',
    href: '/dashboard/ai-chat',
    color: 'from-amber-500 to-orange-500',
  },
];

export function QuickActions() {
  return (
    <div className="mt-8">
      <h2 className="text-xl font-bold text-neutral-900 dark:text-white mb-4">
        Acciones rápidas
      </h2>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
        {actions.map((action, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
          >
            <Link href={action.href}>
              <button className="w-full h-full p-6 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:shadow-lg transition-all group">
                <div
                  className={`w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center group-hover:scale-110 transition-transform`}
                >
                  <action.icon className="w-6 h-6 text-white" />
                </div>
                <div className="text-sm font-medium text-neutral-900 dark:text-white text-center">
                  {action.label}
                </div>
              </button>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}