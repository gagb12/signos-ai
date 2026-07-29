'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@signos/ui';
import { Camera, Square, Download, Copy, Loader2, Upload, Video } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

export default function SignToTextPage() {
  const [isRecording, setIsRecording] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [translation, setTranslation] = useState('');
  const [signLanguage, setSignLanguage] = useState<'LSC' | 'LSM' | 'LIBRAS'>('LSC');
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [capturedFrames, setCapturedFrames] = useState<string[]>([]);

  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      stopCamera();
      if (frameIntervalRef.current) {
        clearInterval(frameIntervalRef.current);
      }
    };
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: 1280, 
          height: 720,
          facingMode: 'user' 
        } 
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraActive(true);
        toast.success('Cámara activada');
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      toast.error('Error al acceder a la cámara');
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setIsCameraActive(false);
    }
  };

  const captureFrame = (): string | null => {
    if (!videoRef.current || !canvasRef.current) return null;

    const canvas = canvasRef.current;
    const video = videoRef.current;
    const ctx = canvas.getContext('2d');

    if (!ctx) return null;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0);

    return canvas.toDataURL('image/jpeg', 0.8);
  };

  const startRecording = async () => {
    if (!isCameraActive) {
      await startCamera();
      // Wait for camera to initialize
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    const stream = videoRef.current?.srcObject as MediaStream;
    if (!stream) return;

    try {
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'video/webm;codecs=vp9'
      });
      
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const videoBlob = new Blob(chunksRef.current, { type: 'video/webm' });
        const url = URL.createObjectURL(videoBlob);
        setVideoUrl(url);
        await processVideo(videoBlob);
      };

      // Capture frames every 500ms for real-time processing
      frameIntervalRef.current = setInterval(() => {
        const frame = captureFrame();
        if (frame) {
          setCapturedFrames(prev => [...prev.slice(-5), frame]); // Keep last 6 frames
          processFrameRealtime(frame);
        }
      }, 500);

      mediaRecorder.start();
      setIsRecording(true);
      toast.success('Grabación iniciada');
    } catch (error) {
      console.error('Error starting recording:', error);
      toast.error('Error al iniciar la grabación');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      if (frameIntervalRef.current) {
        clearInterval(frameIntervalRef.current);
      }
      
      toast.info('Grabación detenida');
    }
  };

  const processFrameRealtime = async (frameData: string) => {
    // Send frame to API for real-time detection
    try {
      const response = await fetch('/api/ai/sign-detection-realtime', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          frame: frameData,
          signLanguage 
        }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.text) {
          setTranslation(prev => prev + ' ' + data.text);
        }
      }
    } catch (error) {
      // Silent fail for real-time processing
      console.error('Real-time processing error:', error);
    }
  };

  const processVideo = async (videoBlob: Blob) => {
    setIsProcessing(true);
    setTranslation('');

    try {
      const formData = new FormData();
      formData.append('video', videoBlob);
      formData.append('signLanguage', signLanguage);

      const response = await fetch('/api/ai/sign-to-text', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Error processing video');

      const data = await response.json();
      setTranslation(data.text);
      toast.success('Traducción completada');
    } catch (error) {
      console.error('Error processing video:', error);
      toast.error('Error al procesar el video');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    setVideoUrl(url);
    await processVideo(file);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(translation);
    toast.success('Copiado al portapapeles');
  };

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-neutral-900 dark:text-white mb-2">
            Señas a Texto
          </h1>
          <p className="text-neutral-600 dark:text-neutral-400">
            Traduce lengua de señas a texto con IA de visión avanzada
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left Column - Camera */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-neutral-900 rounded-xl p-6 border border-neutral-200 dark:border-neutral-800">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-neutral-900 dark:text-white">
                  Cámara
                </h2>

                {/* Sign Language Selector */}
                <select
                  value={signLanguage}
                  onChange={(e) => setSignLanguage(e.target.value as any)}
                  disabled={isRecording}
                  className="px-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-sm"
                >
                  <option value="LSC">LSC (Colombia)</option>
                  <option value="LSM">LSM (México)</option>
                  <option value="LIBRAS">LIBRAS (Brasil)</option>
                  <option value="ASL">ASL (USA)</option>
                </select>
              </div>

              {/* Video Preview */}
              <div className="relative aspect-video bg-neutral-900 rounded-xl overflow-hidden mb-4">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />

                {/* Hidden canvas for frame capture */}
                <canvas ref={canvasRef} className="hidden" />

                {/* Overlay indicators */}
                {isRecording && (
                  <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-2 bg-semantic-error-DEFAULT rounded-lg">
                    <motion.div
                      animate={{ opacity: [1, 0.3, 1] }}
                      transition={{ repeat: Infinity, duration: 1.5 }}
                      className="w-3 h-3 bg-white rounded-full"
                    />
                    <span className="text-white text-sm font-medium">
                      Grabando
                    </span>
                  </div>
                )}

                {!isCameraActive && !videoUrl && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <Camera className="w-16 h-16 text-neutral-600 mx-auto mb-4" />
                      <p className="text-neutral-400">
                        Cámara inactiva
                      </p>
                    </div>
                  </div>
                )}

                {/* Real-time detection overlay */}
                {isRecording && translation && (
                  <div className="absolute bottom-4 left-4 right-4 bg-black/75 backdrop-blur-sm rounded-lg p-3">
                    <p className="text-white text-sm">
                      {translation.split(' ').slice(-10).join(' ')}
                    </p>
                  </div>
                )}
              </div>

              {/* Controls */}
              <div className="flex gap-4">
                {!isRecording ? (
                  <>
                    <Button
                      onClick={startRecording}
                      disabled={isProcessing}
                      fullWidth
                      size="lg"
                      leftIcon={<Video />}
                    >
                      Iniciar grabación
                    </Button>

                    {!isCameraActive && (
                      <Button
                        onClick={startCamera}
                        variant="outline"
                        size="lg"
                        leftIcon={<Camera />}
                      >
                        Activar cámara
                      </Button>
                    )}
                  </>
                ) : (
                  <Button
                    onClick={stopRecording}
                    variant="danger"
                    fullWidth
                    size="lg"
                    leftIcon={<Square />}
                  >
                    Detener grabación
                  </Button>
                )}
              </div>

              {/* Upload File Option */}
              <div className="mt-4 pt-4 border-t border-neutral-200 dark:border-neutral-800">
                <label>
                  <input
                    type="file"
                    accept="video/*"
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
                    Subir video
                  </Button>
                </label>
              </div>
            </div>

            {/* Captured Frames */}
            {capturedFrames.length > 0 && (
              <div className="bg-white dark:bg-neutral-900 rounded-xl p-6 border border-neutral-200 dark:border-neutral-800">
                <h3 className="text-lg font-bold text-neutral-900 dark:text-white mb-4">
                  Frames capturados
                </h3>
                <div className="grid grid-cols-3 gap-2">
                  {capturedFrames.slice(-6).map((frame, idx) => (
                    <img
                      key={idx}
                      src={frame}
                      alt={`Frame ${idx}`}
                      className="w-full aspect-video object-cover rounded-lg"
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Translation */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-neutral-900 rounded-xl p-6 border border-neutral-200 dark:border-neutral-800">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-neutral-900 dark:text-white">
                  Traducción
                </h2>

                {translation && (
                  <div className="flex gap-2">
                    <button
                      onClick={copyToClipboard}
                      className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800"
                    >
                      <Copy className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => {
                        const blob = new Blob([translation], { type: 'text/plain' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `translation-${Date.now()}.txt`;
                        a.click();
                      }}
                      className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800"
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
                      Analizando señas...
                    </p>
                  </div>
                ) : translation ? (
                  <div className="prose dark:prose-invert max-w-none">
                    <p className="text-neutral-900 dark:text-white text-lg leading-relaxed">
                      {translation}
                    </p>
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-[400px] text-neutral-400">
                    La traducción aparecerá aquí en tiempo real
                  </div>
                )}
              </div>
            </div>

            {/* Video Playback */}
            {videoUrl && (
              <div className="bg-white dark:bg-neutral-900 rounded-xl p-6 border border-neutral-200 dark:border-neutral-800">
                <h3 className="text-lg font-bold text-neutral-900 dark:text-white mb-4">
                  Video grabado
                </h3>
                <video
                  src={videoUrl}
                  controls
                  className="w-full rounded-lg"
                />
              </div>
            )}

            {/* Instructions */}
            <div className="bg-brand-primary-50 dark:bg-brand-primary-950 rounded-xl p-6 border border-brand-primary-200 dark:border-brand-primary-800">
              <h3 className="text-lg font-bold text-brand-primary-900 dark:text-brand-primary-100 mb-3">
                Tips para mejor precisión
              </h3>
              <ul className="space-y-2 text-sm text-brand-primary-800 dark:text-brand-primary-200">
                <li className="flex items-start gap-2">
                  <span className="text-brand-primary-600 mt-0.5">•</span>
                  <span>Asegura buena iluminación</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-brand-primary-600 mt-0.5">•</span>
                  <span>Mantén las manos visibles en todo momento</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-brand-primary-600 mt-0.5">•</span>
                  <span>Usa un fondo uniforme y sin distracciones</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-brand-primary-600 mt-0.5">•</span>
                  <span>Realiza las señas a velocidad natural</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-brand-primary-600 mt-0.5">•</span>
                  <span>Incluye expresiones faciales para mayor contexto</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}