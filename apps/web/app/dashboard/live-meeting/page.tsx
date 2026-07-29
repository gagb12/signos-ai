'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@signos/ui';
import { Video, VideoOff, Mic, MicOff, Monitor, Settings, Users, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

export default function LiveMeetingPage() {
  const [isVideoOn, setIsVideoOn] = useState(false);
  const [isAudioOn, setIsAudioOn] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isMeetingActive, setIsMeetingActive] = useState(false);
  const [captions, setCaptions] = useState<string[]>([]);
  const [translation, setTranslation] = useState('');
  const [participants, setParticipants] = useState<any[]>([]);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const screenRef = useRef<HTMLVideoElement>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    return () => {
      stopAllStreams();
    };
  }, []);

  const startMeeting = async () => {
    try {
      setIsMeetingActive(true);
      await startVideo();
      await startAudio();
      startCaptions();
      toast.success('Reunión iniciada');
    } catch (error) {
      console.error('Error starting meeting:', error);
      toast.error('Error al iniciar la reunión');
    }
  };

  const endMeeting = () => {
    stopAllStreams();
    setIsMeetingActive(false);
    setCaptions([]);
    toast.info('Reunión finalizada');
  };

  const startVideo = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        mediaStreamRef.current = stream;
      }
      setIsVideoOn(true);
    } catch (error) {
      console.error('Error accessing camera:', error);
      toast.error('Error al acceder a la cámara');
    }
  };

  const stopVideo = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getVideoTracks().forEach(track => track.stop());
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsVideoOn(false);
  };

  const startAudio = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setIsAudioOn(true);
    } catch (error) {
      console.error('Error accessing microphone:', error);
      toast.error('Error al acceder al micrófono');
    }
  };

  const stopAudio = () => {
    setIsAudioOn(false);
  };

  const startScreenShare = async () => {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      if (screenRef.current) {
        screenRef.current.srcObject = stream;
      }
      setIsScreenSharing(true);
      toast.success('Compartiendo pantalla');
    } catch (error) {
      console.error('Error sharing screen:', error);
      toast.error('Error al compartir pantalla');
    }
  };

  const stopScreenShare = () => {
    if (screenRef.current?.srcObject) {
      const stream = screenRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      screenRef.current.srcObject = null;
    }
    setIsScreenSharing(false);
  };

  const startCaptions = () => {
    if (!('webkitSpeechRecognition' in window)) {
      toast.error('Tu navegador no soporta reconocimiento de voz');
      return;
    }

    const SpeechRecognition = (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'es-ES';

    recognition.onresult = (event: any) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript + ' ';
        } else {
          interimTranscript += transcript;
        }
      }

      if (finalTranscript) {
        setCaptions(prev => [...prev.slice(-4), finalTranscript.trim()]);
        translateToSign(finalTranscript.trim());
      }
      
      setTranslation(interimTranscript || finalTranscript);
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
    };

    recognition.start();
    recognitionRef.current = recognition;
  };

  const translateToSign = async (text: string) => {
    // Call API to translate to sign language
    try {
      const response = await fetch('/api/ai/text-to-sign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, signLanguage: 'LSC' }),
      });
      // Handle avatar generation
    } catch (error) {
      console.error('Translation error:', error);
    }
  };

  const stopAllStreams = () => {
    stopVideo();
    stopAudio();
    stopScreenShare();
    
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  };

  return (
    <div className="h-screen bg-neutral-950 flex flex-col">
      {/* Top Bar */}
      <div className="bg-neutral-900 border-b border-neutral-800 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-semantic-success-DEFAULT animate-pulse" />
              <span className="text-white font-medium">
                Reunión en vivo
              </span>
            </div>
            <div className="flex items-center gap-2 text-neutral-400 text-sm">
              <Users className="w-4 h-4" />
              <span>{participants.length + 1} participantes</span>
            </div>
          </div>

          <Button
            variant="danger"
            onClick={endMeeting}
            disabled={!isMeetingActive}
          >
            Finalizar reunión
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Video Grid */}
        <div className="flex-1 p-6">
          <div className="h-full grid grid-cols-2 gap-4">
            {/* Main Video */}
            <div className="col-span-2 relative bg-neutral-900 rounded-xl overflow-hidden">
              {isScreenSharing ? (
                <video
                  ref={screenRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-contain"
                />
              ) : (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover mirror"
                />
              )}

              {!isVideoOn && !isScreenSharing && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-24 h-24 rounded-full bg-brand-primary-600 flex items-center justify-center mx-auto mb-4">
                      <span className="text-4xl text-white">👤</span>
                    </div>
                    <p className="text-white">Tú</p>
                  </div>
                </div>
              )}

              {/* Live Captions Overlay */}
              <AnimatePresence>
                {translation && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20 }}
                    className="absolute bottom-6 left-6 right-6"
                  >
                    <div className="bg-black/80 backdrop-blur-xl rounded-xl p-4">
                      <p className="text-white text-lg">
                        {translation}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Name Tag */}
              <div className="absolute top-4 left-4 px-3 py-1 bg-black/60 backdrop-blur-sm rounded-lg">
                <span className="text-white text-sm">Tú</span>
              </div>
            </div>

            {/* Participant Videos */}
            {participants.map((participant, idx) => (
              <div
                key={idx}
                className="relative bg-neutral-900 rounded-xl overflow-hidden"
              >
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-16 h-16 rounded-full bg-brand-secondary-600 flex items-center justify-center mx-auto mb-2">
                      <span className="text-2xl text-white">
                        {participant.name.charAt(0)}
                      </span>
                    </div>
                    <p className="text-white text-sm">{participant.name}</p>
                  </div>
                </div>

                <div className="absolute top-4 left-4 px-3 py-1 bg-black/60 backdrop-blur-sm rounded-lg">
                  <span className="text-white text-sm">{participant.name}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar - Captions & Translation */}
        <div className="w-96 bg-neutral-900 border-l border-neutral-800 flex flex-col">
          <div className="p-4 border-b border-neutral-800">
            <h3 className="text-white font-medium flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              Subtítulos en vivo
            </h3>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {captions.map((caption, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="p-3 bg-neutral-800 rounded-lg"
              >
                <p className="text-white text-sm">{caption}</p>
                <span className="text-neutral-500 text-xs">
                  {new Date().toLocaleTimeString()}
                </span>
              </motion.div>
            ))}
          </div>

          {/* Avatar Preview */}
          <div className="p-4 border-t border-neutral-800">
            <div className="aspect-video bg-neutral-800 rounded-lg flex items-center justify-center">
              <div className="text-center text-neutral-500">
                <span className="text-4xl mb-2 block">🤟</span>
                <p className="text-sm">Avatar en señas</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="bg-neutral-900 border-t border-neutral-800 px-6 py-4">
        <div className="flex items-center justify-center gap-4">
          {!isMeetingActive ? (
            <Button
              onClick={startMeeting}
              size="lg"
              className="px-12"
            >
              Iniciar reunión
            </Button>
          ) : (
            <>
              <button
                onClick={() => isVideoOn ? stopVideo() : startVideo()}
                className={`p-4 rounded-full transition-colors ${
                  isVideoOn
                    ? 'bg-neutral-800 hover:bg-neutral-700'
                    : 'bg-semantic-error-DEFAULT hover:bg-semantic-error-dark'
                }`}
              >
                {isVideoOn ? (
                  <Video className="w-6 h-6 text-white" />
                ) : (
                  <VideoOff className="w-6 h-6 text-white" />
                )}
              </button>

              <button
                onClick={() => isAudioOn ? stopAudio() : startAudio()}
                className={`p-4 rounded-full transition-colors ${
                  isAudioOn
                    ? 'bg-neutral-800 hover:bg-neutral-700'
                    : 'bg-semantic-error-DEFAULT hover:bg-semantic-error-dark'
                }`}
              >
                {isAudioOn ? (
                  <Mic className="w-6 h-6 text-white" />
                ) : (
                  <MicOff className="w-6 h-6 text-white" />
                )}
              </button>

              <button
                onClick={() => isScreenSharing ? stopScreenShare() : startScreenShare()}
                className={`p-4 rounded-full transition-colors ${
                  isScreenSharing
                    ? 'bg-brand-primary-600 hover:bg-brand-primary-700'
                    : 'bg-neutral-800 hover:bg-neutral-700'
                }`}
              >
                <Monitor className="w-6 h-6 text-white" />
              </button>

              <button className="p-4 rounded-full bg-neutral-800 hover:bg-neutral-700 transition-colors">
                <Settings className="w-6 h-6 text-white" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}