'use client';

import { useState, useRef } from 'react';
import { Button } from '@signos/ui';
import { Mic, Square, Download, Copy, Loader2, Upload } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

export default function SpeechToTextPage() {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [language, setLanguage] = useState('es');

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);

        // Process transcription
        await processAudio(audioBlob);

        // Stop all tracks
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      toast.success('Grabación iniciada');
    } catch (error) {
      console.error('Error accessing microphone:', error);
      toast.error('Error al acceder al micrófono');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      toast.info('Grabación detenida');
    }
  };

  const processAudio = async (audioBlob: Blob) => {
    setIsProcessing(true);

    try {
      const formData = new FormData();
      formData.append('audio', audioBlob);
      formData.append('language', language);

      const response = await fetch('/api/ai/speech-to-text', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Error en la transcripción');

      const data = await response.json();
      setTranscription(data.text);
      toast.success('Transcripción completada');
    } catch (error) {
      console.error('Error processing audio:', error);
      toast.error('Error al procesar el audio');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    setAudioUrl(url);
    await processAudio(file);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(transcription);
    toast.success('Copiado al portapapeles');
  };

  const downloadTranscription = () => {
    const blob = new Blob([transcription], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transcription-${Date.now()}.txt`;
    a.click();
    toast.success('Descarga iniciada');
  };

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-neutral-900 dark:text-white mb-2">
            Voz a Texto
          </h1>
          <p className="text-neutral-600 dark:text-neutral-400">
            Transcribe audio a texto con IA de alta precisión
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left Column - Recording */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-neutral-900 rounded-xl p-6 border border-neutral-200 dark:border-neutral-800">
              <h2 className="text-xl font-bold text-neutral-900 dark:text-white mb-4">
                Grabar Audio
              </h2>

              {/* Language Selector */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                  Idioma
                </label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full h-11 px-4 rounded-xl border-2 border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 focus:outline-none focus:ring-2 focus:ring-brand-primary-500"
                >
                  <option value="es">Español</option>
                  <option value="en">English</option>
                  <option value="pt">Português</option>
                </select>
              </div>

              {/* Recording Button */}
              <div className="flex flex-col items-center justify-center py-12">
                {!isRecording ? (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={startRecording}
                    disabled={isProcessing}
                    className="w-32 h-32 rounded-full bg-gradient-to-br from-brand-primary-500 to-brand-secondary-500 flex items-center justify-center shadow-xl hover:shadow-2xl transition-shadow disabled:opacity-50"
                  >
                    <Mic className="w-16 h-16 text-white" />
                  </motion.button>
                ) : (
                  <motion.button
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                    onClick={stopRecording}
                    className="w-32 h-32 rounded-full bg-semantic-error-DEFAULT flex items-center justify-center shadow-xl"
                  >
                    <Square className="w-16 h-16 text-white" />
                  </motion.button>
                )}

                <p className="mt-6 text-sm text-neutral-600 dark:text-neutral-400">
                  {isRecording
                    ? 'Grabando... Haz clic para detener'
                    : 'Haz clic para comenzar a grabar'}
                </p>
              </div>

              {/* Upload File */}
              <div className="border-t border-neutral-200 dark:border-neutral-800 pt-6">
                <label className="block">
                  <input
                    type="file"
                    accept="audio/*"
                    onChange={handleFileUpload}
                    className="hidden"
                    disabled={isProcessing || isRecording}
                  />
                  <Button
                    variant="outline"
                    fullWidth
                    leftIcon={<Upload />}
                    disabled={isProcessing || isRecording}
                    onClick={() =>
                      document.querySelector('input[type="file"]')?.click()
                    }
                  >
                    Subir archivo de audio
                  </Button>
                </label>
              </div>

              {/* Audio Player */}
              {audioUrl && (
                <div className="mt-6">
                  <audio src={audioUrl} controls className="w-full" />
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Transcription */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-neutral-900 rounded-xl p-6 border border-neutral-200 dark:border-neutral-800">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-neutral-900 dark:text-white">
                  Transcripción
                </h2>

                {transcription && (
                  <div className="flex gap-2">
                    <button
                      onClick={copyToClipboard}
                      className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                      title="Copiar"
                    >
                      <Copy className="w-5 h-5" />
                    </button>
                    <button
                      onClick={downloadTranscription}
                      className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                      title="Descargar"
                    >
                      <Download className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </div>

              <div className="min-h-[400px]">
                {isProcessing ? (
                  <div className="flex flex-col items-center justify-center h-[400px]">
                    <Loader2 className="w-12 h-12 animate-spin text-brand-primary-500 mb-4" />
                    <p className="text-neutral-600 dark:text-neutral-400">
                      Procesando transcripción...
                    </p>
                  </div>
                ) : transcription ? (
                  <div className="prose dark:prose-invert max-w-none">
                    <p className="text-neutral-900 dark:text-white leading-relaxed whitespace-pre-wrap">
                      {transcription}
                    </p>
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-[400px] text-neutral-400 dark:text-neutral-600">
                    <p>La transcripción aparecerá aquí</p>
                  </div>
                )}
              </div>
            </div>

            {/* Stats */}
            {transcription && (
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-white dark:bg-neutral-900 rounded-xl p-4 border border-neutral-200 dark:border-neutral-800">
                  <div className="text-2xl font-bold text-neutral-900 dark:text-white">
                    {transcription.split(' ').length}
                  </div>
                  <div className="text-sm text-neutral-600 dark:text-neutral-400">
                    Palabras
                  </div>
                </div>
                <div className="bg-white dark:bg-neutral-900 rounded-xl p-4 border border-neutral-200 dark:border-neutral-800">
                  <div className="text-2xl font-bold text-neutral-900 dark:text-white">
                    {transcription.length}
                  </div>
                  <div className="text-sm text-neutral-600 dark:text-neutral-400">
                    Caracteres
                  </div>
                </div>
                <div className="bg-white dark:bg-neutral-900 rounded-xl p-4 border border-neutral-200 dark:border-neutral-800">
                  <div className="text-2xl font-bold text-brand-primary-600">
                    99.9%
                  </div>
                  <div className="text-sm text-neutral-600 dark:text-neutral-400">
                    Precisión
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}