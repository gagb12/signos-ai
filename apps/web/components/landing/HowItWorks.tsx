'use client';

import { motion } from 'framer-motion';
import { Upload, Zap, Download, CheckCircle } from 'lucide-react';

const steps = [
  {
    icon: Upload,
    title: 'Sube tu contenido',
    description: 'Audio, video, texto o señas en tiempo real',
    color: 'from-blue-500 to-cyan-500',
  },
  {
    icon: Zap,
    title: 'IA procesa',
    description: 'Nuestros modelos analizan y traducen instantáneamente',
    color: 'from-purple-500 to-pink-500',
  },
  {
    icon: Download,
    title: 'Obtén resultados',
    description: 'Traducciones precisas en el formato que necesites',
    color: 'from-green-500 to-emerald-500',
  },
  {
    icon: CheckCircle,
    title: 'Comparte',
    description: 'Exporta o integra con tus herramientas favoritas',
    color: 'from-orange-500 to-red-500',
  },
];

export function HowItWorks() {
  return (
    <section className="py-24 bg-white dark:bg-neutral-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-neutral-900 dark:text-white mb-4">
            Cómo funciona
          </h2>
          <p className="text-xl text-neutral-600 dark:text-neutral-400 max-w-3xl mx-auto">
            Proceso simple y rápido en 4 pasos
          </p>
        </motion.div>

        <div className="relative">
          {/* Connection Line */}
          <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-brand-primary-200 via-brand-secondary-200 to-brand-accent-200 dark:from-brand-primary-800 dark:via-brand-secondary-800 dark:to-brand-accent-800 -translate-y-1/2" />

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 relative">
            {steps.map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2, duration: 0.6 }}
                className="relative"
              >
                <div className="text-center">
                  {/* Step Number */}
                  <div className="relative inline-block mb-6">
                    <div
                      className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${step.color} flex items-center justify-center shadow-lg`}
                    >
                      <step.icon className="w-10 h-10 text-white" />
                    </div>
                    <div className="absolute -top-3 -right-3 w-8 h-8 bg-white dark:bg-neutral-950 border-2 border-neutral-200 dark:border-neutral-800 rounded-full flex items-center justify-center font-bold text-brand-primary-600">
                      {index + 1}
                    </div>
                  </div>

                  <h3 className="text-xl font-bold text-neutral-900 dark:text-white mb-3">
                    {step.title}
                  </h3>
                  <p className="text-neutral-600 dark:text-neutral-400">
                    {step.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}