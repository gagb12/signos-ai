'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const faqs = [
  {
    question: '¿Cómo funciona la traducción de lengua de señas?',
    answer:
      'Utilizamos modelos de IA avanzados que analizan video en tiempo real para detectar movimientos de manos, expresiones faciales y lenguaje corporal. Nuestro sistema traduce estos movimientos a texto o voz con una precisión del 99.9%.',
  },
  {
    question: '¿Qué idiomas y lenguas de señas soportan?',
    answer:
      'Actualmente soportamos Español, Inglés, Portugués, LSC (Lengua de Señas Colombiana), LSM (Lengua de Señas Mexicana) y LIBRAS (Lengua de Señas Brasileña). Estamos trabajando para agregar más idiomas.',
  },
  {
    question: '¿Es seguro subir contenido sensible?',
    answer:
      'Absolutamente. Todos los datos están encriptados end-to-end, cumplimos con GDPR, HIPAA y otras regulaciones internacionales. Nunca almacenamos tu contenido sin tu consentimiento explícito.',
  },
  {
    question: '¿Puedo usar SignOS AI en videollamadas?',
    answer:
      'Sí, ofrecemos integraciones con Zoom, Microsoft Teams, Google Meet y otras plataformas. Puedes activar subtítulos en tiempo real o traducción a lengua de señas durante tus reuniones.',
  },
  {
    question: '¿Qué tan precisa es la IA?',
    answer:
      'Nuestros modelos tienen una precisión promedio del 99.9% en condiciones óptimas. La precisión puede variar según la calidad del audio/video, iluminación y claridad de las señas.',
  },
  {
    question: '¿Ofrecen API para desarrolladores?',
    answer:
      'Sí, tenemos una API REST completa con SDKs en JavaScript, Python, Go y más. Puedes integrar nuestras funcionalidades en tus propias aplicaciones.',
  },
  {
    question: '¿Cuál es el tiempo de procesamiento?',
    answer:
      'La traducción en tiempo real tiene una latencia promedio de menos de 100ms. Para videos pregrabados, el procesamiento depende de la duración, pero generalmente es 2x más rápido que el tiempo real.',
  },
  {
    question: '¿Tienen soporte para empresas?',
    answer:
      'Sí, ofrecemos planes enterprise con soporte 24/7, onboarding dedicado, SLAs personalizados y cumplimiento de normativas específicas de tu industria.',
  },
];

function FAQItem({
  question,
  answer,
  index,
}: {
  question: string;
  answer: string;
  index: number;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      className="border-b border-neutral-200 dark:border-neutral-800"
    >
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full py-6 flex items-center justify-between text-left group"
      >
        <span className="text-lg font-semibold text-neutral-900 dark:text-white group-hover:text-brand-primary-600 dark:group-hover:text-brand-primary-400 transition-colors">
          {question}
        </span>
        <ChevronDown
          className={`w-5 h-5 text-neutral-500 transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      <motion.div
        initial={false}
        animate={{ height: isOpen ? 'auto' : 0, opacity: isOpen ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        className="overflow-hidden"
      >
        <p className="pb-6 text-neutral-600 dark:text-neutral-400 leading-relaxed">
          {answer}
        </p>
      </motion.div>
    </motion.div>
  );
}

export function FAQ() {
  return (
    <section className="py-24 bg-white dark:bg-neutral-950" id="faq">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-neutral-900 dark:text-white mb-4">
            Preguntas frecuentes
          </h2>
          <p className="text-xl text-neutral-600 dark:text-neutral-400">
            Todo lo que necesitas saber sobre SignOS AI
          </p>
        </motion.div>

        <div className="space-y-0">
          {faqs.map((faq, index) => (
            <FAQItem key={index} {...faq} index={index} />
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-12 text-center p-8 rounded-2xl bg-neutral-50 dark:bg-neutral-900"
        >
          <h3 className="text-xl font-bold text-neutral-900 dark:text-white mb-2">
            ¿No encuentras tu respuesta?
          </h3>
          <p className="text-neutral-600 dark:text-neutral-400 mb-4">
            Nuestro equipo está listo para ayudarte
          </p>
          <a
            href="/contact"
            className="text-brand-primary-600 dark:text-brand-primary-400 font-semibold hover:underline"
          >
            Contáctanos →
          </a>
        </motion.div>
      </div>
    </section>
  );
}