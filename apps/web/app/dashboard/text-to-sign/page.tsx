'use client';

import { useState } from 'react';
import { Button, Input } from '@signos/ui';
import { User, Download, Play, Pause, Loader2, Wand2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

const avatarStyles = [
  { id: 'realistic', name: 'Realista', preview: '/avatars/realistic.png' },
  { id: 'cartoon', name: 'Caricatura', preview: '/avatars/cartoon.png' },
  { id: 'minimal', name: 'Minimalista', preview: '/avatars/minimal.png' },
];

const genders = [
  { id: 'female', name: 'Femenino', icon: '👩' },
  { id: 'male', name: 'Masculino', icon: '👨' },
  { id: 'neutral', name: 'Neutral', icon: '🧑' },
];

export default function TextToSignPage() {
  const [text, setText] = useState('');
  const [signLanguage, setSignLanguage] = useState<'LSC' | 'LSM' | 'LIBRAS'>('LSC');
  const [avatarStyle, setAvatarStyle] = useState('realistic');
  const [gender, setGender] = useState('female');
  const [isGenerating, setIsGenerating] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const handleGenerate = async () => {
    if (!text.trim()) {
      toast.error('Por favor ingresa un texto');
      return;
    }

    setIsGenerating(true);

    try {
      const response = await fetch('/api/ai/text-to-sign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          signLanguage,
          avatarStyle,
          gender,
        }),
      });

      if (!response.ok) throw new Error('Error generating avatar');

      const data = await response.json();
      setVideoUrl(data.videoUrl);
      toast.success('Avatar generado exitosamente');
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error al generar el avatar');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = async () => {
    if (!videoUrl) return;

    try {
      const response = await fetch(videoUrl);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `avatar-${Date.now()}.mp4`;
      a.click();
      toast.success('Descarga iniciada');
    } catch (error) {
      toast.error('Error al descargar el video');
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-neutral-900 dark:text-white mb-2">
            Texto a Lengua de Señas
          </h1>
          <p className="text-neutral-600 dark:text-neutral-400">
            Genera avatares 3D que traducen texto a lengua de señas
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left Column - Configuration */}
          <div className="space-y-6">
            {/* Text Input */}
            <div className="bg-white dark:bg-neutral-900 rounded-xl p-6 border border-neutral-200 dark:border-neutral-800">
              <h2 className="text-xl font-bold text-neutral-900 dark:text-white mb-4">
                Texto a traducir
              </h2>

              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Escribe el texto que quieres traducir a señas..."
                rows={8}
                className="w-full p-4 rounded-xl border-2 border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 focus:outline-none focus:ring-2 focus:ring-brand-primary-500 resize-none"
              />

              <div className="mt-4 flex items-center justify-between text-sm text-neutral-600 dark:text-neutral-400">
                <span>{text.length} caracteres</span>
                <span>{text.split(' ').filter(Boolean).length} palabras</span>
              </div>
            </div>

            {/* Sign Language Selection */}
            <div className="bg-white dark:bg-neutral-900 rounded-xl p-6 border border-neutral-200 dark:border-neutral-800">
              <h2 className="text-xl font-bold text-neutral-900 dark:text-white mb-4">
                Lengua de señas
              </h2>

              <div className="grid grid-cols-2 gap-3">
                {['LSC', 'LSM', 'LIBRAS', 'ASL'].map((lang) => (
                  <button
                    key={lang}
                    onClick={() => setSignLanguage(lang as any)}
                    className={`p-4 rounded-xl border-2 text-left transition-all ${
                      signLanguage === lang
                        ? 'border-brand-primary-500 bg-brand-primary-50 dark:bg-brand-primary-950'
                        : 'border-neutral-200 dark:border-neutral-700 hover:border-neutral-300'
                    }`}
                  >
                    <div className="font-bold text-neutral-900 dark:text-white">
                      {lang}
                    </div>
                    <div className="text-sm text-neutral-600 dark:text-neutral-400">
                      {lang === 'LSC' && 'Colombia'}
                      {lang === 'LSM' && 'México'}
                      {lang === 'LIBRAS' && 'Brasil'}
                      {lang === 'ASL' && 'USA'}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Avatar Customization */}
            <div className="bg-white dark:bg-neutral-900 rounded-xl p-6 border border-neutral-200 dark:border-neutral-800">
              <h2 className="text-xl font-bold text-neutral-900 dark:text-white mb-4">
                Personalización
              </h2>

              {/* Style */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-3">
                  Estilo de avatar
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {avatarStyles.map((style) => (
                    <button
                      key={style.id}
                      onClick={() => setAvatarStyle(style.id)}
                      className={`relative aspect-square rounded-xl border-2 overflow-hidden transition-all ${
                        avatarStyle === style.id
                          ? 'border-brand-primary-500 ring-2 ring-brand-primary-200'
                          : 'border-neutral-200 dark:border-neutral-700 hover:border-neutral-300'
                      }`}
                    >
                      <div className="absolute inset-0 bg-gradient-to-br from-neutral-100 to-neutral-200 dark:from-neutral-800 dark:to-neutral-900" />
                      <div className="absolute bottom-2 left-2 right-2 text-xs font-medium text-neutral-900 dark:text-white bg-white/90 dark:bg-neutral-900/90 rounded px-2 py-1 text-center">
                        {style.name}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Gender */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-3">
                  Género
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {genders.map((g) => (
                    <button
                      key={g.id}
                      onClick={() => setGender(g.id)}
                      className={`p-4 rounded-xl border-2 text-center transition-all ${
                        gender === g.id
                          ? 'border-brand-primary-500 bg-brand-primary-50 dark:bg-brand-primary-950'
                          : 'border-neutral-200 dark:border-neutral-700 hover:border-neutral-300'
                      }`}
                    >
                      <div className="text-3xl mb-2">{g.icon}</div>
                      <div className="text-sm font-medium text-neutral-900 dark:text-white">
                        {g.name}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Generate Button */}
            <Button
              onClick={handleGenerate}
              loading={isGenerating}
              disabled={!text.trim() || isGenerating}
              fullWidth
              size="lg"
              leftIcon={<Wand2 />}
            >
              Generar Avatar
            </Button>
          </div>

          {/* Right Column - Preview */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-neutral-900 rounded-xl p-6 border border-neutral-200 dark:border-neutral-800">
              <h2 className="text-xl font-bold text-neutral-900 dark:text-white mb-4">
                Vista previa
              </h2>

              <div className="relative aspect-video bg-neutral-900 rounded-xl overflow-hidden mb-4">
                {isGenerating ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <Loader2 className="w-12 h-12 animate-spin text-brand-primary-500 mb-4" />
                    <p className="text-white text-sm">Generando avatar 3D...</p>
                    <div className="mt-4 w-64 bg-neutral-800 rounded-full h-2 overflow-hidden">
                      <motion.div
                        initial={{ width: '0%' }}
                        animate={{ width: '100%' }}
                        transition={{ duration: 8, ease: 'linear' }}
                        className="h-full bg-brand-primary-500"
                      />
                    </div>
                  </div>
                ) : videoUrl ? (
                  <>
                    <video
                      src={videoUrl}
                      controls
                      className="w-full h-full object-cover"
                      onPlay={() => setIsPlaying(true)}
                      onPause={() => setIsPlaying(false)}
                      onEnded={() => setIsPlaying(false)}
                    />

                    {/* Download Button Overlay */}
                    <button
                      onClick={handleDownload}
                      className="absolute top-4 right-4 p-3 bg-black/50 backdrop-blur-sm rounded-lg hover:bg-black/70 transition-colors"
                    >
                      <Download className="w-5 h-5 text-white" />
                    </button>
                  </>
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <User className="w-16 h-16 text-neutral-600 mx-auto mb-4" />
                      <p className="text-neutral-400">
                        El avatar aparecerá aquí
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {videoUrl && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-neutral-50 dark:bg-neutral-800 rounded-lg p-4">
                    <div className="text-sm text-neutral-600 dark:text-neutral-400 mb-1">
                      Duración
                    </div>
                    <div className="text-2xl font-bold text-neutral-900 dark:text-white">
                      ~{Math.ceil(text.split(' ').length / 2)}s
                    </div>
                  </div>
                  <div className="bg-neutral-50 dark:bg-neutral-800 rounded-lg p-4">
                    <div className="text-sm text-neutral-600 dark:text-neutral-400 mb-1">
                      Señas
                    </div>
                    <div className="text-2xl font-bold text-neutral-900 dark:text-white">
                      {text.split(' ').length}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Examples */}
            <div className="bg-brand-primary-50 dark:bg-brand-primary-950 rounded-xl p-6 border border-brand-primary-200 dark:border-brand-primary-800">
              <h3 className="text-lg font-bold text-brand-primary-900 dark:text-brand-primary-100 mb-3">
                Frases de ejemplo
              </h3>
              <div className="space-y-2">
                {[
                  'Hola, ¿cómo estás?',
                  'Muchas gracias por tu ayuda',
                  'Me llamo María y estoy aprendiendo lengua de señas',
                  'La reunión es mañana a las 3 de la tarde',
                ].map((example, idx) => (
                  <button
                    key={idx}
                    onClick={() => setText(example)}
                    className="w-full text-left px-4 py-3 bg-white dark:bg-brand-primary-900 rounded-lg text-sm text-brand-primary-900 dark:text-brand-primary-100 hover:bg-brand-primary-100 dark:hover:bg-brand-primary-800 transition-colors"
                  >
                    {example}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}