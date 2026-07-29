'use client';

import { useState, useRef } from 'react';
import { Button } from '@signos/ui';
import { Upload, Download, Loader2, Play, Pause, FileVideo, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

interface ProcessingStep {
  id: string;
  name: string;
  status: 'pending' | 'processing' | 'completed' | 'error';
  progress: number;
}

export default function VideoTranslatorPage() {
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingSteps, setProcessingSteps] = useState<ProcessingStep[]>([]);
  const [result, setResult] = useState<any>(null);
  const [selectedLanguage, setSelectedLanguage] = useState('es');
  const [targetLanguage, setTargetLanguage] = useState('LSC');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const steps: ProcessingStep[] = [
    { id: '1', name: 'Subiendo video', status: 'pending', progress: 0 },
    { id: '2', name: 'Extrayendo audio', status: 'pending', progress: 0 },
    { id: '3', name: 'Transcribiendo voz', status: 'pending', progress: 0 },
    { id: '4', name: 'Traduciendo texto', status: 'pending', progress: 0 },
    { id: '5', name: 'Generando subtítulos', status: 'pending', progress: 0 },
    { id: '6', name: 'Generando avatar 3D', status: 'pending', progress: 0 },
    { id: '7', name: 'Renderizando video final', status: 'pending', progress: 0 },
  ];

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('video/')) {
      toast.error('Por favor selecciona un archivo de video válido');
      return;
    }

    // Validate file size (max 500MB)
    if (file.size > 500 * 1024 * 1024) {
      toast.error('El archivo es demasiado grande. Máximo 500MB');
      return;
    }

    setVideoFile(file);
    setVideoUrl(URL.createObjectURL(file));
    toast.success('Video cargado exitosamente');
  };

  const handleProcess = async () => {
    if (!videoFile) {
      toast.error('Por favor selecciona un video');
      return;
    }

    setIsProcessing(true);
    setProcessingSteps(steps);

    try {
      const formData = new FormData();
      formData.append('video', videoFile);
      formData.append('sourceLanguage', selectedLanguage);
      formData.append('targetLanguage', targetLanguage);

      // Simulate step-by-step processing
      for (let i = 0; i < steps.length; i++) {
        setProcessingSteps(prev => 
          prev.map((step, idx) => 
            idx === i 
              ? { ...step, status: 'processing' }
              : idx < i 
              ? { ...step, status: 'completed', progress: 100 }
              : step
          )
        );

        // Simulate progress
        for (let progress = 0; progress <= 100; progress += 10) {
          await new Promise(resolve => setTimeout(resolve, 200));
          setProcessingSteps(prev =>
            prev.map((step, idx) =>
              idx === i ? { ...step, progress } : step
            )
          );
        }

        setProcessingSteps(prev =>
          prev.map((step, idx) =>
            idx === i ? { ...step, status: 'completed', progress: 100 } : step
          )
        );
      }

      // Make actual API call
      const response = await fetch('/api/ai/video-translator', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Error processing video');

      const data = await response.json();
      setResult(data);
      toast.success('Video procesado exitosamente');
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error al procesar el video');
      setProcessingSteps(prev =>
        prev.map(step => ({ ...step, status: 'error' }))
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = (url: string, filename: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    toast.success('Descarga iniciada');
  };

  const clearVideo = () => {
    setVideoFile(null);
    setVideoUrl(null);
    setResult(null);
    setProcessingSteps([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-neutral-900 dark:text-white mb-2">
            Traductor de Videos
          </h1>
          <p className="text-neutral-600 dark:text-neutral-400">
            Sube un video y genera subtítulos + avatar en lengua de señas
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left Column - Upload & Settings */}
          <div className="space-y-6">
            {/* Upload Area */}
            <div className="bg-white dark:bg-neutral-900 rounded-xl p-6 border border-neutral-200 dark:border-neutral-800">
              <h2 className="text-xl font-bold text-neutral-900 dark:text-white mb-4">
                Subir Video
              </h2>

              {!videoUrl ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="relative border-2 border-dashed border-neutral-300 dark:border-neutral-700 rounded-xl p-12 text-center cursor-pointer hover:border-brand-primary-500 transition-colors"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="video/*"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                  
                  <FileVideo className="w-16 h-16 text-neutral-400 mx-auto mb-4" />
                  <p className="text-neutral-900 dark:text-white font-medium mb-2">
                    Haz clic para subir un video
                  </p>
                  <p className="text-sm text-neutral-600 dark:text-neutral-400">
                    MP4, WebM, MOV hasta 500MB
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="relative aspect-video bg-neutral-900 rounded-xl overflow-hidden">
                    <video
                      src={videoUrl}
                      controls
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-neutral-50 dark:bg-neutral-800 rounded-lg">
                    <div className="flex-1">
                      <div className="font-medium text-neutral-900 dark:text-white">
                        {videoFile?.name}
                      </div>
                      <div className="text-sm text-neutral-600 dark:text-neutral-400">
                        {(videoFile!.size / (1024 * 1024)).toFixed(2)} MB
                      </div>
                    </div>
                    <button
                      onClick={clearVideo}
                      disabled={isProcessing}
                      className="p-2 rounded-lg hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors disabled:opacity-50"
                    >
                      <Trash2 className="w-5 h-5 text-semantic-error-DEFAULT" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Settings */}
            <div className="bg-white dark:bg-neutral-900 rounded-xl p-6 border border-neutral-200 dark:border-neutral-800">
              <h2 className="text-xl font-bold text-neutral-900 dark:text-white mb-4">
                Configuración
              </h2>

              {/* Source Language */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                  Idioma del audio
                </label>
                <select
                  value={selectedLanguage}
                  onChange={(e) => setSelectedLanguage(e.target.value)}
                  disabled={isProcessing}
                  className="w-full h-11 px-4 rounded-xl border-2 border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 focus:outline-none focus:ring-2 focus:ring-brand-primary-500"
                >
                  <option value="es">Español</option>
                  <option value="en">English</option>
                  <option value="pt">Português</option>
                  <option value="auto">Auto-detectar</option>
                </select>
              </div>

              {/* Target Language */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                  Traducir a
                </label>
                <select
                  value={targetLanguage}
                  onChange={(e) => setTargetLanguage(e.target.value)}
                  disabled={isProcessing}
                  className="w-full h-11 px-4 rounded-xl border-2 border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 focus:outline-none focus:ring-2 focus:ring-brand-primary-500"
                >
                  <option value="LSC">LSC (Colombia)</option>
                  <option value="LSM">LSM (México)</option>
                  <option value="LIBRAS">LIBRAS (Brasil)</option>
                  <option value="ASL">ASL (USA)</option>
                </select>
              </div>

              {/* Options */}
              <div className="space-y-3">
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    defaultChecked
                    disabled={isProcessing}
                    className="w-5 h-5 rounded border-neutral-300 text-brand-primary-600 focus:ring-brand-primary-500"
                  />
                  <span className="text-sm text-neutral-700 dark:text-neutral-300">
                    Generar subtítulos
                  </span>
                </label>
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    defaultChecked
                    disabled={isProcessing}
                    className="w-5 h-5 rounded border-neutral-300 text-brand-primary-600 focus:ring-brand-primary-500"
                  />
                  <span className="text-sm text-neutral-700 dark:text-neutral-300">
                    Generar avatar 3D
                  </span>
                </label>
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    disabled={isProcessing}
                    className="w-5 h-5 rounded border-neutral-300 text-brand-primary-600 focus:ring-brand-primary-500"
                  />
                  <span className="text-sm text-neutral-700 dark:text-neutral-300">
                    Traducir a otros idiomas
                  </span>
                </label>
              </div>

              <Button
                onClick={handleProcess}
                disabled={!videoFile || isProcessing}
                loading={isProcessing}
                fullWidth
                size="lg"
                className="mt-6"
              >
                Procesar Video
              </Button>
            </div>
          </div>

          {/* Right Column - Processing & Results */}
          <div className="space-y-6">
            {/* Processing Steps */}
            {processingSteps.length > 0 && (
              <div className="bg-white dark:bg-neutral-900 rounded-xl p-6 border border-neutral-200 dark:border-neutral-800">
                <h2 className="text-xl font-bold text-neutral-900 dark:text-white mb-4">
                  Progreso
                </h2>

                <div className="space-y-4">
                  {processingSteps.map((step, idx) => (
                    <div key={step.id}>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          {step.status === 'completed' && (
                            <div className="w-6 h-6 rounded-full bg-semantic-success-DEFAULT flex items-center justify-center">
                              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                            </div>
                          )}
                          {step.status === 'processing' && (
                            <Loader2 className="w-6 h-6 text-brand-primary-500 animate-spin" />
                          )}
                          {step.status === 'pending' && (
                            <div className="w-6 h-6 rounded-full border-2 border-neutral-300 dark:border-neutral-700" />
                          )}
                          {step.status === 'error' && (
                            <div className="w-6 h-6 rounded-full bg-semantic-error-DEFAULT flex items-center justify-center">
                              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </div>
                          )}
                          <span className={`text-sm font-medium ${
                            step.status === 'completed' ? 'text-semantic-success-DEFAULT' :
                            step.status === 'processing' ? 'text-brand-primary-600' :
                            step.status === 'error' ? 'text-semantic-error-DEFAULT' :
                            'text-neutral-600 dark:text-neutral-400'
                          }`}>
                            {step.name}
                          </span>
                        </div>
                        {step.status === 'processing' && (
                          <span className="text-sm font-medium text-brand-primary-600">
                            {step.progress}%
                          </span>
                        )}
                      </div>
                      {step.status === 'processing' && (
                        <div className="w-full bg-neutral-200 dark:bg-neutral-800 rounded-full h-2 overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${step.progress}%` }}
                            transition={{ duration: 0.3 }}
                            className="h-full bg-brand-primary-500"
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Results */}
            {result && (
              <div className="bg-white dark:bg-neutral-900 rounded-xl p-6 border border-neutral-200 dark:border-neutral-800">
                <h2 className="text-xl font-bold text-neutral-900 dark:text-white mb-4">
                  Resultados
                </h2>

                <div className="space-y-4">
                  {/* Video with Subtitles */}
                  {result.subtitledVideoUrl && (
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-medium text-neutral-900 dark:text-white">
                          Video con subtítulos
                        </h3>
                        <button
                          onClick={() => handleDownload(result.subtitledVideoUrl, 'video-subtitles.mp4')}
                          className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800"
                        >
                          <Download className="w-5 h-5" />
                        </button>
                      </div>
                      <video
                        src={result.subtitledVideoUrl}
                        controls
                        className="w-full rounded-lg"
                      />
                    </div>
                  )}

                  {/* Avatar Video */}
                  {result.avatarVideoUrl && (
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-medium text-neutral-900 dark:text-white">
                          Video con avatar en señas
                        </h3>
                        <button
                          onClick={() => handleDownload(result.avatarVideoUrl, 'video-avatar.mp4')}
                          className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800"
                        >
                          <Download className="w-5 h-5" />
                        </button>
                      </div>
                      <video
                        src={result.avatarVideoUrl}
                        controls
                        className="w-full rounded-lg"
                      />
                    </div>
                  )}

                  {/* Transcription */}
                  {result.transcription && (
                    <div className="p-4 bg-neutral-50 dark:bg-neutral-800 rounded-lg">
                      <h3 className="font-medium text-neutral-900 dark:text-white mb-2">
                        Transcripción
                      </h3>
                      <p className="text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
                        {result.transcription}
                      </p>
                    </div>
                  )}

                  {/* Download All */}
                  <Button
                    variant="outline"
                    fullWidth
                    leftIcon={<Download />}
                    onClick={() => {
                      // Download all results as ZIP
                      toast.success('Preparando descarga...');
                    }}
                  >
                    Descargar todos los archivos
                  </Button>
                </div>
              </div>
            )}

            {/* Info Card */}
            {!isProcessing && !result && (
              <div className="bg-brand-primary-50 dark:bg-brand-primary-950 rounded-xl p-6 border border-brand-primary-200 dark:border-brand-primary-800">
                <h3 className="text-lg font-bold text-brand-primary-900 dark:text-brand-primary-100 mb-3">
                  ¿Cómo funciona?
                </h3>
                <ol className="space-y-2 text-sm text-brand-primary-800 dark:text-brand-primary-200">
                  <li className="flex items-start gap-2">
                    <span className="font-bold">1.</span>
                    <span>Sube tu video (hasta 500MB)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-bold">2.</span>
                    <span>Selecciona el idioma del audio y lengua de señas</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-bold">3.</span>
                    <span>Nuestra IA procesa el video automáticamente</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-bold">4.</span>
                    <span>Descarga el video con subtítulos y/o avatar 3D</span>
                  </li>
                </ol>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}