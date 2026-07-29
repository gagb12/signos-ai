'use client';

import { motion } from 'framer-motion';
import { Button } from '@signos/ui';
import { Check, Sparkles, Zap, Crown } from 'lucide-react';
import { useState } from 'react';
import Link from 'next/link';

const plans = [
  {
    name: 'Gratuito',
    price: 0,
    interval: 'mes',
    description: 'Para probar la plataforma',
    icon: Sparkles,
    features: [
      '100 traducciones/mes',
      'Voz a texto',
      'Texto a voz',
      'Soporte por email',
      'Límite de 5 minutos/audio',
    ],
    cta: 'Comenzar gratis',
    popular: false,
    color: 'from-neutral-500 to-neutral-600',
  },
  {
    name: 'Profesional',
    price: 29,
    interval: 'mes',
    description: 'Para usuarios individuales',
    icon: Zap,
    features: [
      '5,000 traducciones/mes',
      'Todas las funciones IA',
      'Avatar 3D ilimitado',
      'Soporte prioritario',
      'API acceso',
      'Sin límites de duración',
      'Exportar en todos los formatos',
    ],
    cta: 'Comenzar prueba',
    popular: true,
    color: 'from-brand-primary-500 to-brand-secondary-500',
  },
  {
    name: 'Empresas',
    price: 299,
    interval: 'mes',
    description: 'Para equipos y organizaciones',
    icon: Crown,
    features: [
      'Traducciones ilimitadas',
      'Todas las funciones Pro',
      'SSO y SAML',
      'Soporte 24/7',
      'API ilimitado',
      'Webhooks',
      'SLA 99.9%',
      'Onboarding dedicado',
      'Cumplimiento HIPAA',
    ],
    cta: 'Contactar ventas',
    popular: false,
    color: 'from-amber-500 to-orange-500',
  },
];

export function Pricing() {
  const [interval, setInterval] = useState<'monthly' | 'yearly'>('monthly');

  return (
    <section className="py-24 bg-neutral-50 dark:bg-neutral-900" id="pricing">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-neutral-900 dark:text-white mb-4">
            Planes simples y transparentes
          </h2>
          <p className="text-xl text-neutral-600 dark:text-neutral-400 max-w-3xl mx-auto mb-8">
            Comienza gratis, escala cuando lo necesites
          </p>

          {/* Interval Toggle */}
          <div className="inline-flex items-center gap-3 p-1 bg-white dark:bg-neutral-800 rounded-xl border border-neutral-200 dark:border-neutral-700">
            <button
              onClick={() => setInterval('monthly')}
              className={`px-6 py-2 rounded-lg font-medium transition-all ${
                interval === 'monthly'
                  ? 'bg-brand-primary-600 text-white'
                  : 'text-neutral-600 dark:text-neutral-400'
              }`}
            >
              Mensual
            </button>
            <button
              onClick={() => setInterval('yearly')}
              className={`px-6 py-2 rounded-lg font-medium transition-all relative ${
                interval === 'yearly'
                  ? 'bg-brand-primary-600 text-white'
                  : 'text-neutral-600 dark:text-neutral-400'
              }`}
            >
              Anual
              <span className="absolute -top-2 -right-2 px-2 py-0.5 bg-brand-accent-500 text-white text-xs rounded-full">
                -20%
              </span>
            </button>
          </div>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8">
          {plans.map((plan, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.6 }}
              className={`relative ${plan.popular ? 'md:-mt-4' : ''}`}
            >
              {plan.popular && (
                <div className="absolute -top-5 left-0 right-0 flex justify-center">
                  <div className="px-4 py-1 bg-gradient-to-r from-brand-primary-600 to-brand-secondary-600 text-white text-sm font-medium rounded-full">
                    Más popular
                  </div>
                </div>
              )}

              <div
                className={`h-full p-8 rounded-2xl bg-white dark:bg-neutral-800 border-2 ${
                  plan.popular
                    ? 'border-brand-primary-500 shadow-xl'
                    : 'border-neutral-200 dark:border-neutral-700'
                } transition-all duration-300 hover:shadow-xl`}
              >
                {/* Icon */}
                <div
                  className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${plan.color} mb-6`}
                >
                  <plan.icon className="w-6 h-6 text-white" />
                </div>

                {/* Plan Name */}
                <h3 className="text-2xl font-bold text-neutral-900 dark:text-white mb-2">
                  {plan.name}
                </h3>
                <p className="text-neutral-600 dark:text-neutral-400 mb-6">
                  {plan.description}
                </p>

                {/* Price */}
                <div className="mb-6">
                  <span className="text-5xl font-bold text-neutral-900 dark:text-white">
                    ${interval === 'yearly' ? plan.price * 12 * 0.8 : plan.price}
                  </span>
                  <span className="text-neutral-600 dark:text-neutral-400 ml-2">
                    /{interval === 'yearly' ? 'año' : 'mes'}
                  </span>
                </div>

                {/* CTA */}
                <Link href="/auth/signup" className="block mb-8">
                  <Button
                    variant={plan.popular ? 'primary' : 'outline'}
                    fullWidth
                    size="lg"
                  >
                    {plan.cta}
                  </Button>
                </Link>

                {/* Features */}
                <ul className="space-y-4">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-brand-accent-500 flex-shrink-0 mt-0.5" />
                      <span className="text-neutral-700 dark:text-neutral-300">
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Enterprise CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-16 text-center"
        >
          <div className="inline-block p-8 rounded-2xl bg-gradient-to-br from-brand-primary-50 to-brand-secondary-50 dark:from-brand-primary-950 dark:to-brand-secondary-950 border border-brand-primary-200 dark:border-brand-primary-800">
            <h3 className="text-2xl font-bold text-neutral-900 dark:text-white mb-2">
              ¿Necesitas un plan personalizado?
            </h3>
            <p className="text-neutral-600 dark:text-neutral-400 mb-6 max-w-2xl">
              Contáctanos para planes enterprise con volúmenes personalizados,
              soporte dedicado y SLAs personalizados.
            </p>
            <Link href="/contact">
              <Button size="lg">Hablar con ventas</Button>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}