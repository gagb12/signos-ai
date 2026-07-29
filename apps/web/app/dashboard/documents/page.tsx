'use client';

import { useState } from 'react';
import { Button } from '@signos/ui';
import { Upload, Download, FileText, Loader2, Eye, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

interface Document {
  id: string;
  name: string;
  size: number;
  type: string;
  uploadedAt: Date;
  status: 'uploading' | 'processing' | 'completed' | 'error';
  progress: number;
  url?: string;
  extractedText?: string;
  summary?: string;
  avatarUrl?: string;
}

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<Document | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    for (const file of files) {
      const doc: Document = {
        id: Date.now().toString() + Math.random(),
        name: file.name,
        size: file.size,
        type: file.type,
        uploadedAt: new Date(),
        status: 'uploading',
        progress: 0,
      };

      setDocuments(prev => [doc, ...prev]);
      await uploadAndProcess(file, doc.id);
    }
  };

  const uploadAndProcess = async (file: File, docId: string) => {
    try {
      const formData = new FormData();
      formData.append('document', file);

      // Simulate upload progress
      for (let i = 0; i <= 100; i += 10) {
        await new Promise(resolve => setTimeout(resolve, 200));
        updateDocProgress(docId, i, 'uploading');
      }

      updateDocStatus(docId, 'processing', 0);

      const response = await fetch('/api/ai/document-translator', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Upload failed');

      const data = await response.json();

      setDocuments(prev =>
        prev.map(doc =>
          doc.id === docId
            ? {
                ...doc,
                status: 'completed',
                progress: 100,
                url: data.url,
                extractedText: data.extractedText,
                summary: data.summary,
                avatarUrl: data.avatarUrl,
              }
            : doc
        )
      );

      toast.success('Documento procesado exitosamente');
    } catch (error) {
      console.error('Error:', error);
      updateDocStatus(docId, 'error', 0);
      toast.error('Error al procesar el documento');
    }
  };

  const updateDocProgress = (id: string, progress: number, status?: Document['status']) => {
    setDocuments(prev =>
      prev.map(doc =>
        doc.id === id ? { ...doc, progress, ...(status && { status }) } : doc
      )
    );
  };

  const updateDocStatus = (id: string, status: Document['status'], progress: number) => {
    setDocuments(prev =>
      prev.map(doc => (doc.id === id ? { ...doc, status, progress } : doc))
    );
  };

  const deleteDocument = (id: string) => {
    setDocuments(prev => prev.filter(doc => doc.id !== id));
    if (selectedDoc?.id === id) {
      setSelectedDoc(null);
    }
    toast.success('Documento eliminado');
  };

  const getFileIcon = (type: string) => {
    if (type.includes('pdf')) return '📄';
    if (type.includes('word')) return '📘';
    if (type.includes('powerpoint')) return '📊';
    if (type.includes('excel')) return '📗';
    return '📋';
  };

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-neutral-900 dark:text-white mb-2">
              Documentos
            </h1>
            <p className="text-neutral-600 dark:text-neutral-400">
              Traduce documentos a lengua de señas con IA
            </p>
          </div>

          <label>
            <input
              type="file"
              multiple
              accept=".pdf,.doc,.docx,.ppt,.pptx"
              onChange={handleFileUpload}
              className="hidden"
            />
            <Button size="lg" leftIcon={<Upload />}>
              Subir documentos
            </Button>
          </label>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Documents List */}
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-white dark:bg-neutral-900 rounded-xl p-6 border border-neutral-200 dark:border-neutral-800">
              <h2 className="text-lg font-bold text-neutral-900 dark:text-white mb-4">
                Mis documentos ({documents.length})
              </h2>

              {documents.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="w-12 h-12 text-neutral-400 mx-auto mb-3" />
                  <p className="text-neutral-600 dark:text-neutral-400 text-sm">
                    No hay documentos
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {documents.map((doc) => (
                    <motion.div
                      key={doc.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                        selectedDoc?.id === doc.id
                          ? 'border-brand-primary-500 bg-brand-primary-50 dark:bg-brand-primary-950'
                          : 'border-neutral-200 dark:border-neutral-700 hover:border-neutral-300'
                      }`}
                      onClick={() => setSelectedDoc(doc)}
                    >
                      <div className="flex items-start gap-3">
                        <div className="text-3xl flex-shrink-0">
                          {getFileIcon(doc.type)}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-neutral-900 dark:text-white truncate">
                            {doc.name}
                          </div>
                          <div className="text-xs text-neutral-600 dark:text-neutral-400">
                            {(doc.size / 1024).toFixed(1)} KB
                          </div>

                          {/* Status */}
                          {doc.status === 'uploading' && (
                            <div className="mt-2">
                              <div className="flex items-center justify-between text-xs text-brand-primary-600 mb-1">
                                <span>Subiendo...</span>
                                <span>{doc.progress}%</span>
                              </div>
                              <div className="w-full bg-neutral-200 dark:bg-neutral-800 rounded-full h-1">
                                <div
                                  className="h-full bg-brand-primary-500 rounded-full transition-all"
                                  style={{ width: `${doc.progress}%` }}
                                />
                              </div>
                            </div>
                          )}

                          {doc.status === 'processing' && (
                            <div className="mt-2 flex items-center gap-2 text-xs text-brand-primary-600">
                              <Loader2 className="w-3 h-3 animate-spin" />
                              <span>Procesando...</span>
                            </div>
                          )}

                          {doc.status === 'completed' && (
                            <div className="mt-2 text-xs text-semantic-success-DEFAULT">
                              ✓ Completado
                            </div>
                          )}

                          {doc.status === 'error' && (
                            <div className="mt-2 text-xs text-semantic-error-DEFAULT">
                              ✗ Error
                            </div>
                          )}
                        </div>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteDocument(doc.id);
                          }}
                          className="p-1 rounded hover:bg-neutral-200 dark:hover:bg-neutral-700"
                        >
                          <Trash2 className="w-4 h-4 text-neutral-400" />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Document Viewer */}
          <div className="lg:col-span-2">
            {selectedDoc ? (
              <div className="bg-white dark:bg-neutral-900 rounded-xl p-6 border border-neutral-200 dark:border-neutral-800">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-neutral-900 dark:text-white">
                    {selectedDoc.name}
                  </h2>

                  {selectedDoc.status === 'completed' && (
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        leftIcon={<Eye />}
                      >
                        Vista previa
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        leftIcon={<Download />}
                      >
                        Descargar
                      </Button>
                    </div>
                  )}
                </div>

                {selectedDoc.status === 'completed' ? (
                  <div className="space-y-6">
                    {/* Summary */}
                    {selectedDoc.summary && (
                      <div>
                        <h3 className="font-semibold text-neutral-900 dark:text-white mb-3">
                          Resumen
                        </h3>
                        <div className="p-4 bg-neutral-50 dark:bg-neutral-800 rounded-lg">
                          <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed">
                            {selectedDoc.summary}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Extracted Text */}
                    {selectedDoc.extractedText && (
                      <div>
                        <h3 className="font-semibold text-neutral-900 dark:text-white mb-3">
                          Texto extraído
                        </h3>
                        <div className="p-4 bg-neutral-50 dark:bg-neutral-800 rounded-lg max-h-96 overflow-y-auto">
                          <p className="text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed whitespace-pre-wrap">
                            {selectedDoc.extractedText}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Avatar Video */}
                    {selectedDoc.avatarUrl && (
                      <div>
                        <h3 className="font-semibold text-neutral-900 dark:text-white mb-3">
                          Explicación en señas
                        </h3>
                        <video
                          src={selectedDoc.avatarUrl}
                          controls
                          className="w-full rounded-lg"
                        />
                      </div>
                    )}
                  </div>
                ) : selectedDoc.status === 'processing' ? (
                  <div className="flex flex-col items-center justify-center py-24">
                    <Loader2 className="w-12 h-12 animate-spin text-brand-primary-500 mb-4" />
                    <p className="text-neutral-600 dark:text-neutral-400">
                      Procesando documento...
                    </p>
                  </div>
                ) : selectedDoc.status === 'error' ? (
                  <div className="flex flex-col items-center justify-center py-24">
                    <div className="w-12 h-12 rounded-full bg-semantic-error-DEFAULT/10 flex items-center justify-center mb-4">
                      <span className="text-2xl">⚠️</span>
                    </div>
                    <p className="text-neutral-600 dark:text-neutral-400">
                      Error al procesar el documento
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-24">
                    <Loader2 className="w-12 h-12 animate-spin text-brand-primary-500 mb-4" />
                    <p className="text-neutral-600 dark:text-neutral-400">
                      Subiendo... {selectedDoc.progress}%
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white dark:bg-neutral-900 rounded-xl p-6 border border-neutral-200 dark:border-neutral-800 h-full flex items-center justify-center">
                <div className="text-center">
                  <FileText className="w-16 h-16 text-neutral-400 mx-auto mb-4" />
                  <p className="text-neutral-600 dark:text-neutral-400">
                    Selecciona un documento para ver los detalles
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}