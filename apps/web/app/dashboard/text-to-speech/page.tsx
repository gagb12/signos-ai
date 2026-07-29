'use client';

import { useState } from 'react';
import { Button, Input } from '@signos/ui';
import { Volume2, Download, Play, Pause, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

const voices = [
  { id: 'alloy', name: 'Alloy', gender: 'neutral', language: 'Multiidioma' },
  { id: 'echo', name: 'Echo', gender: 'male', language: 'Multiidioma' },
  { id: 'fable', name: 'Fable', gender: 'male', language: 'Multiidioma' },
  { id: 'onyx', name: 'Onyx', gender: 'male', language: 'Multiidioma' },
  { id: 'nova', name: 'Nova', gender: 'female', language: 'Multiidioma' },
  { id: 'shimmer', name: 'Shimmer', gender: 'female', language: 'Multiidioma' },
];

export default function TextToSpeechPage() {
  const [text, setText] = useState('');
  const [voice, setVoice] = useState('nova');
  const [speed, setSpeed] = useState(1.0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const audioRef = useState<HTMLAudioElement | null>(null)[0];

  const handleGenerate = async () => {
    if (!text.trim()) {
      toast.error('Por favor ingresa un texto');
      return;
    }

    setIsProcessing(true);

    try {
      const response = await fetch('/api/ai/text-to-speech', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, voice, speed }),
      });

      if (!response.ok) throw new Error('Error generating speech');

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      setAudioUrl(url);
      toast.success('Audio generado exitosamente');
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error al generar el audio');
    } finally {
      setIsProcessing(false);
    }
  };

  const togglePlayPause = () => {
    if (!audioRef) return;

    if (isPlaying) {
      audioRef.pause();
    } else {
      audioRef.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleDownload = () => {
    if (!audioUrl) return;

    const a = document.createElement('a');
    a.href = audioUrl;
    a.download = `speech-${Date.now()}.mp3`;
    a.click();
    toast.success('Descarga iniciada');
  };

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-neutral-900 dark:text-white mb-2">
            Texto a Voz
          </h1>
          <p className="text-neutral-600 dark:text-neutral-400">
            Convierte texto en voz natural con IA
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left Column - Input */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-neutral-900 rounded-xl p-6 border border-neutral-200 dark:border-neutral-800">
              <h2 className="text-xl font-bold text-neutral-900 dark:text-white mb-4">
                Texto
              </h2>

              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Escribe el texto que deseas convertir a voz..."
                rows={10}
                className="w-full p-4 rounded-xl border-2 border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 focus:outline-none focus:ring-2 focus:ring-brand-primary-500 resize-none"
              />

              <div className="mt-4 flex items-center justify-between text-sm text-neutral-600 dark:text-neutral-400">
                <span>{text.length} caracteres</span>
                <span>{text.split(' ').filter(Boolean).length} palabras</span>
              </div>
            </div>

            {/* Settings */}
            <div className="bg-white dark:bg-neutral-900 rounded-xl p-6 border border-neutral-200 dark:border-neutral-800">
              <h2 className="text-xl font-bold text-neutral-900 dark:text-white mb-4">
                Configuración
              </h2>

              {/* Voice Selection */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                  Voz
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {voices.map((v) => (
                    <button
                      key={v.id}
                      onClick={() => setVoice(v.id)}
                      className={`p-3 rounded-lg border-2 text-left transition-all ${
                        voice === v.id
                          ? 'border-brand-primary-500 bg-brand-primary-50 dark:bg-brand-primary-950'
                          : 'border-neutral-200 dark:border-neutral-700 hover:border-neutral-300 dark:hover:border-neutral-600'
                      }`}
                    >
                      <div className="font-medium text-neutral-900 dark:text-white">
                        {v.name}
                      </div>
                      <div className="text-xs text-neutral-600 dark:text-neutral-400">
                        {v.gender}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Speed */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                  Velocidad: {speed.toFixed(1)}x
                </label>
                <input
                  type="range"
                  min="0.5"
                  max="2.0"
                  step="0.1"
                  value={speed}
                  onChange={(e) => setSpeed(parseFloat(e.target.value))}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-neutral-600 dark:text-neutral-400 mt-1">
                  <span>0.5x</span>
                  <span>1.0x</span>
                  <span>2.0x</span>
                </div>
              </div>

              <Button
                onClick={handleGenerate}
                loading={isProcessing}
                disabled={!text.trim() || isProcessing}
                fullWidth
                size="lg"
                leftIcon={<Volume2 />}
              >
                Generar Audio
              </Button>
            </div>
          </div>

          {/* Right Column - Output */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-neutral-900 rounded-xl p-6 border border-neutral-200 dark:border-neutral-800">
              <h2 className="text-xl font-bold text-neutral-900 dark:text-white mb-4">
                Audio Generado
              </h2>

              {isProcessing ? (
                <div className="flex flex-col items-center justify-center py-24">
                  <Loader2 className="w-12 h-12 animate-spin text-brand-primary-500 mb-4" />
                  <p className="text-neutral-600 dark:text-neutral-400">
                    Generando audio...
                  </p>
                </div>
              ) : audioUrl ? (
                <div className="space-y-6">
                  {/* Waveform Visualization */}
                  <div className="relative h-32 bg-neutral-100 dark:bg-neutral-800 rounded-xl overflow-hidden">
                    <motion.div
                      animate={{ opacity: isPlaying ? [0.5, 1, 0.5] : 0.5 }}
                      transition={{
                        repeat: isPlaying ? Infinity : 0,
                        duration: 1.5,
                      }}
                      className="absolute inset-0 flex items-center justify-center gap-1 px-4"
                    >
                      {[...Array(50)].map((_, i) => (
                        <motion.div
                          key={i}
                          animate={{
                            height: isPlaying
                              ? [
                                  '20%',
                                  `${Math.random() * 80 + 20}%`,
                                  '20%',
                                ]
                              : '40%',
                          }}
                          transition={{
                            repeat: isPlaying ? Infinity : 0,
                            duration: 0.5 + Math.random(),
                            delay: i * 0.02,
                          }}
                          className="flex-1 bg-brand-primary-500 rounded-full"
                        />
                      ))}
                    </motion.div>
                  </div>

                  {/* Audio Element */}
                  <audio
                    ref={(el) => {
                      if (el) {
                        (audioRef as any) = el;
                        el.onplay = () => setIsPlaying(true);
                        el.onpause = () => setIsPlaying(false);
                        el.onended = () => setIsPlaying(false);
                      }
                    }}
                    src={audioUrl}
                    className="hidden"
                  />

                  {/* Controls */}
                  <div className="flex items-center gap-4">
                    <button
                      onClick={togglePlayPause}
                      className="w-16 h-16 rounded-full bg-gradient-to-br from-brand-primary-500 to-brand-secondary-500 flex items-center justify-center shadow-lg hover:shadow-xl transition-shadow"
                    >
                      {isPlaying ? (
                        <Pause className="w-8 h-8 text-white" />
                      ) : (
                        <Play className="w-8 h-8 text-white ml-1" />
                      )}
                    </button>

                    <div className="flex-1">
                      <audio src={audioUrl} controls className="w-full" />
                    </div>

                    <button
                      onClick={handleDownload}
                      className="p-4 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                      title="Descargar"
                    >
                      <Download className="w-6 h-6" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center py-24 text-neutral-400 dark:text-neutral-600">
                  <p>El audio aparecerá aquí</p>
                </div>
              )}
            </div>

            {/* Voice Samples */}
            <div className="bg-white dark:bg-neutral-900 rounded-xl p-6 border border-neutral-200 dark:border-neutral-800">
              <h3 className="text-lg font-bold text-neutral-900 dark:text-white mb-4">
                Ejemplos de voces
              </h3>
              <div className="space-y-3">
                {voices.slice(0, 3).map((v) => (
                  <div
                    key={v.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-neutral-50 dark:bg-neutral-800"
                  >
                    <div>
                      <div className="font-medium text-neutral-900 dark:text-white">
                        {v.name}
                      </div>
                      <div className="text-sm text-neutral-600 dark:text-neutral-400">
                        {v.language}
                      </div>
                    </div>
                    <button className="p-2 rounded-lg hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors">
                      <Play className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}