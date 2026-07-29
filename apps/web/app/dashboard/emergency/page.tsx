'use client';

import { useState, useEffect } from 'react';
import { Button } from '@signos/ui';
import { AlertTriangle, Phone, MapPin, Send, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

export default function EmergencyPage() {
  const [isEmergency, setIsEmergency] = useState(false);
  const [location, setLocation] = useState<GeolocationPosition | null>(null);
  const [countdown, setCountdown] = useState(0);
  const [emergencyType, setEmergencyType] = useState('');
  const [message, setMessage] = useState('');
  const [contacts, setContacts] = useState<any[]>([]);

  useEffect(() => {
    // Get user location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => setLocation(position),
        (error) => console.error('Error getting location:', error)
      );
    }

    // Load emergency contacts
    loadContacts();
  }, []);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else if (countdown === 0 && isEmergency) {
      triggerEmergency();
    }
  }, [countdown, isEmergency]);

  const loadContacts = async () => {
    try {
      const response = await fetch('/api/emergency/contacts');
      const data = await response.json();
      setContacts(data.contacts || []);
    } catch (error) {
      console.error('Error loading contacts:', error);
    }
  };

  const startEmergencyCountdown = (type: string) => {
    setEmergencyType(type);
    setIsEmergency(true);
    setCountdown(5); // 5 second countdown
    toast.warning('Emergencia activada. Cancelar en 5 segundos...');
  };

  const cancelEmergency = () => {
    setIsEmergency(false);
    setCountdown(0);
    setEmergencyType('');
    toast.info('Emergencia cancelada');
  };

  const triggerEmergency = async () => {
    try {
      const response = await fetch('/api/emergency/trigger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: emergencyType,
          message,
          location: location ? {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          } : null,
        }),
      });

      if (!response.ok) throw new Error('Failed to trigger emergency');

      toast.success('Emergencia enviada a tus contactos');
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error al enviar la emergencia');
    } finally {
      setIsEmergency(false);
      setCountdown(0);
    }
  };

  const emergencyTypes = [
    {
      id: 'medical',
      name: 'Emergencia Médica',
      icon: '🏥',
      color: 'from-red-500 to-rose-500',
    },
    {
      id: 'accident',
      name: 'Accidente',
      icon: '🚑',
      color: 'from-orange-500 to-red-500',
    },
    {
      id: 'danger',
      name: 'Peligro',
      icon: '⚠️',
      color: 'from-yellow-500 to-orange-500',
    },
    {
      id: 'help',
      name: 'Necesito Ayuda',
      icon: '🆘',
      color: 'from-purple-500 to-pink-500',
    },
  ];

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Emergency Active Banner */}
        {isEmergency && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 p-6 bg-semantic-error-DEFAULT rounded-xl text-white"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 1 }}
                >
                  <AlertTriangle className="w-8 h-8" />
                </motion.div>
                <div>
                  <h2 className="text-2xl font-bold">
                    Emergencia Activada
                  </h2>
                  <p className="text-red-100">
                    Enviando alertas en {countdown} segundos...
                  </p>
                </div>
              </div>

              <Button
                variant="glassmorphism"
                onClick={cancelEmergency}
                size="lg"
              >
                CANCELAR
              </Button>
            </div>
          </motion.div>
        )}

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-neutral-900 dark:text-white mb-2">
            Modo Emergencia
          </h1>
          <p className="text-neutral-600 dark:text-neutral-400">
            Activación rápida de alertas de emergencia
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left Column - Emergency Types */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-neutral-900 rounded-xl p-6 border border-neutral-200 dark:border-neutral-800">
              <h2 className="text-xl font-bold text-neutral-900 dark:text-white mb-4">
                Tipo de Emergencia
              </h2>

              <div className="grid grid-cols-2 gap-4">
                {emergencyTypes.map((type) => (
                  <motion.button
                    key={type.id}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => startEmergencyCountdown(type.id)}
                    disabled={isEmergency}
                    className={`p-6 rounded-xl bg-gradient-to-br ${type.color} text-white disabled:opacity-50 shadow-lg hover:shadow-xl transition-shadow`}
                  >
                    <div className="text-4xl mb-3">{type.icon}</div>
                    <div className="font-bold">{type.name}</div>
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Additional Message */}
            <div className="bg-white dark:bg-neutral-900 rounded-xl p-6 border border-neutral-200 dark:border-neutral-800">
              <h2 className="text-xl font-bold text-neutral-900 dark:text-white mb-4">
                Mensaje Adicional (Opcional)
              </h2>

              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe brevemente la situación..."
                rows={4}
                className="w-full p-4 rounded-xl border-2 border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 focus:outline-none focus:ring-2 focus:ring-brand-primary-500 resize-none"
              />
            </div>

            {/* Location */}
            <div className="bg-white dark:bg-neutral-900 rounded-xl p-6 border border-neutral-200 dark:border-neutral-800">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-neutral-900 dark:text-white">
                  Ubicación
                </h2>
                <MapPin className="w-5 h-5 text-brand-primary-500" />
              </div>

              {location ? (
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-neutral-600 dark:text-neutral-400">
                      Latitud:
                    </span>
                    <span className="font-mono text-neutral-900 dark:text-white">
                      {location.coords.latitude.toFixed(6)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-600 dark:text-neutral-400">
                      Longitud:
                    </span>
                    <span className="font-mono text-neutral-900 dark:text-white">
                      {location.coords.longitude.toFixed(6)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-600 dark:text-neutral-400">
                      Precisión:
                    </span>
                    <span className="font-mono text-neutral-900 dark:text-white">
                      ±{location.coords.accuracy.toFixed(0)}m
                    </span>
                  </div>

                  <a
                    href={`https://www.google.com/maps?q=${location.coords.latitude},${location.coords.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block mt-4 text-brand-primary-600 dark:text-brand-primary-400 hover:underline"
                  >
                    Ver en Google Maps →
                  </a>
                </div>
              ) : (
                <p className="text-neutral-600 dark:text-neutral-400 text-sm">
                  Obteniendo ubicación...
                </p>
              )}
            </div>
          </div>

          {/* Right Column - Emergency Contacts */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-neutral-900 rounded-xl p-6 border border-neutral-200 dark:border-neutral-800">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-neutral-900 dark:text-white">
                  Contactos de Emergencia
                </h2>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.location.href = '/dashboard/settings#emergency'}
                >
                  Editar
                </Button>
              </div>

              {contacts.length > 0 ? (
                <div className="space-y-3">
                  {contacts.map((contact, idx) => (
                    <div
                      key={idx}
                      className="p-4 bg-neutral-50 dark:bg-neutral-800 rounded-lg"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-full bg-brand-primary-100 dark:bg-brand-primary-900 flex items-center justify-center flex-shrink-0">
                            <Phone className="w-5 h-5 text-brand-primary-600" />
                          </div>
                          <div>
                            <div className="font-medium text-neutral-900 dark:text-white">
                              {contact.name}
                            </div>
                            <div className="text-sm text-neutral-600 dark:text-neutral-400">
                              {contact.phone}
                            </div>
                            {contact.relation && (
                              <div className="text-xs text-neutral-500 dark:text-neutral-500">
                                {contact.relation}
                              </div>
                            )}
                          </div>
                        </div>
                        {contact.isPrimary && (
                          <span className="px-2 py-1 bg-brand-primary-100 dark:bg-brand-primary-900 text-brand-primary-600 text-xs rounded-full">
                            Principal
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Phone className="w-12 h-12 text-neutral-400 mx-auto mb-3" />
                  <p className="text-neutral-600 dark:text-neutral-400 text-sm mb-4">
                    No hay contactos de emergencia
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.location.href = '/dashboard/settings#emergency'}
                  >
                    Agregar contactos
                  </Button>
                </div>
              )}
            </div>

            {/* Emergency Services */}
            <div className="bg-semantic-error-DEFAULT/10 border-2 border-semantic-error-DEFAULT/30 rounded-xl p-6">
              <h3 className="text-lg font-bold text-semantic-error-DEFAULT mb-4">
                Servicios de Emergencia
              </h3>
              <div className="space-y-3">
                <a
                  href="tel:123"
                  className="flex items-center justify-between p-3 bg-white dark:bg-neutral-900 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
                >
                  <span className="font-medium text-neutral-900 dark:text-white">
                    🚨 Policía
                  </span>
                  <span className="font-bold text-semantic-error-DEFAULT">
                    123
                  </span>
                </a>
                <a
                  href="tel:119"
                  className="flex items-center justify-between p-3 bg-white dark:bg-neutral-900 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
                >
                  <span className="font-medium text-neutral-900 dark:text-white">
                    🚑 Ambulancia
                  </span>
                  <span className="font-bold text-semantic-error-DEFAULT">
                    119
                  </span>
                </a>
                <a
                  href="tel:911"
                  className="flex items-center justify-between p-3 bg-white dark:bg-neutral-900 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
                >
                  <span className="font-medium text-neutral-900 dark:text-white">
                    🆘 Emergencias
                  </span>
                  <span className="font-bold text-semantic-error-DEFAULT">
                    911
                  </span>
                </a>
              </div>
            </div>

            {/* Instructions */}
            <div className="bg-brand-primary-50 dark:bg-brand-primary-950 rounded-xl p-6 border border-brand-primary-200 dark:border-brand-primary-800">
              <h3 className="text-lg font-bold text-brand-primary-900 dark:text-brand-primary-100 mb-3">
                Cómo funciona
              </h3>
              <ol className="space-y-2 text-sm text-brand-primary-800 dark:text-brand-primary-200">
                <li className="flex items-start gap-2">
                  <span className="font-bold">1.</span>
                  <span>Selecciona el tipo de emergencia</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold">2.</span>
                  <span>Se activa un contador de 5 segundos</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold">3.</span>
                  <span>Puedes cancelar durante el contador</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold">4.</span>
                  <span>Se envía SMS y notificación a todos tus contactos</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold">5.</span>
                  <span>Se comparte tu ubicación en tiempo real</span>
                </li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}