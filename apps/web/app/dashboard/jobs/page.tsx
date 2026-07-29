'use client';

import { useState, useEffect } from 'react';
import { Button, Input } from '@signos/ui';
import { Search, MapPin, Briefcase, Clock, DollarSign, Filter, Heart } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import Link from 'next/link';

interface Job {
  id: string;
  title: string;
  organization: {
    name: string;
    logo: string;
  };
  type: string;
  location: string;
  isRemote: boolean;
  salaryMin?: number;
  salaryMax?: number;
  salaryCurrency: string;
  deafFriendly: boolean;
  signLanguage: string[];
  description: string;
  publishedAt: Date;
  applicants: number;
  matchScore?: number;
}

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    type: '',
    location: '',
    remote: false,
    deafFriendly: true,
    signLanguage: '',
  });
  const [savedJobs, setSavedJobs] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadJobs();
  }, [filters]);

  const loadJobs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.append('q', searchQuery);
      if (filters.type) params.append('type', filters.type);
      if (filters.location) params.append('location', filters.location);
      if (filters.remote) params.append('remote', 'true');
      if (filters.deafFriendly) params.append('deafFriendly', 'true');
      if (filters.signLanguage) params.append('signLanguage', filters.signLanguage);

      const response = await fetch(`/api/jobs?${params}`);
      const data = await response.json();
      setJobs(data.jobs || []);
    } catch (error) {
      console.error('Error loading jobs:', error);
      toast.error('Error al cargar las ofertas');
    } finally {
      setLoading(false);
    }
  };

  const toggleSaveJob = async (jobId: string) => {
    const newSaved = new Set(savedJobs);
    if (newSaved.has(jobId)) {
      newSaved.delete(jobId);
      toast.info('Oferta removida de favoritos');
    } else {
      newSaved.add(jobId);
      toast.success('Oferta guardada en favoritos');
    }
    setSavedJobs(newSaved);

    // Save to backend
    await fetch('/api/favorites', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'job', resourceId: jobId }),
    });
  };

  const applyToJob = async (jobId: string) => {
    try {
      const response = await fetch(`/api/jobs/${jobId}/apply`, {
        method: 'POST',
      });

      if (!response.ok) throw new Error('Failed to apply');

      toast.success('Aplicación enviada exitosamente');
    } catch (error) {
      console.error('Error applying:', error);
      toast.error('Error al aplicar a la oferta');
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-neutral-900 dark:text-white mb-2">
            Bolsa de Empleo
          </h1>
          <p className="text-neutral-600 dark:text-neutral-400">
            Encuentra oportunidades laborales inclusivas
          </p>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar - Filters */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-neutral-900 rounded-xl p-6 border border-neutral-200 dark:border-neutral-800 sticky top-8">
              <div className="flex items-center gap-2 mb-6">
                <Filter className="w-5 h-5" />
                <h2 className="text-lg font-bold text-neutral-900 dark:text-white">
                  Filtros
                </h2>
              </div>

              <div className="space-y-6">
                {/* Search */}
                <div>
                  <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                    Búsqueda
                  </label>
                  <Input
                    placeholder="Cargo, empresa..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    leftIcon={<Search className="w-4 h-4" />}
                  />
                </div>

                {/* Job Type */}
                <div>
                  <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                    Tipo de empleo
                  </label>
                  <select
                    value={filters.type}
                    onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                    className="w-full h-11 px-4 rounded-xl border-2 border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 focus:outline-none focus:ring-2 focus:ring-brand-primary-500"
                  >
                    <option value="">Todos</option>
                    <option value="FULL_TIME">Tiempo completo</option>
                    <option value="PART_TIME">Medio tiempo</option>
                    <option value="CONTRACT">Contrato</option>
                    <option value="INTERNSHIP">Pasantía</option>
                    <option value="REMOTE">Remoto</option>
                  </select>
                </div>

                {/* Location */}
                <div>
                  <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                    Ubicación
                  </label>
                  <Input
                    placeholder="Ciudad, país..."
                    value={filters.location}
                    onChange={(e) => setFilters({ ...filters, location: e.target.value })}
                    leftIcon={<MapPin className="w-4 h-4" />}
                  />
                </div>

                {/* Remote */}
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={filters.remote}
                    onChange={(e) => setFilters({ ...filters, remote: e.target.checked })}
                    className="w-5 h-5 rounded border-neutral-300 text-brand-primary-600 focus:ring-brand-primary-500"
                  />
                  <span className="text-sm text-neutral-700 dark:text-neutral-300">
                    Solo trabajo remoto
                  </span>
                </label>

                {/* Deaf Friendly */}
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={filters.deafFriendly}
                    onChange={(e) => setFilters({ ...filters, deafFriendly: e.target.checked })}
                    className="w-5 h-5 rounded border-neutral-300 text-brand-primary-600 focus:ring-brand-primary-500"
                  />
                  <span className="text-sm text-neutral-700 dark:text-neutral-300">
                    Amigable para personas sordas
                  </span>
                </label>

                {/* Sign Language */}
                <div>
                  <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                    Lengua de señas
                  </label>
                  <select
                    value={filters.signLanguage}
                    onChange={(e) => setFilters({ ...filters, signLanguage: e.target.value })}
                    className="w-full h-11 px-4 rounded-xl border-2 border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 focus:outline-none focus:ring-2 focus:ring-brand-primary-500"
                  >
                    <option value="">Todas</option>
                    <option value="LSC">LSC (Colombia)</option>
                    <option value="LSM">LSM (México)</option>
                    <option value="LIBRAS">LIBRAS (Brasil)</option>
                    <option value="ASL">ASL (USA)</option>
                  </select>
                </div>

                <Button
                  onClick={loadJobs}
                  fullWidth
                  variant="primary"
                >
                  Aplicar filtros
                </Button>

                <Button
                  onClick={() => {
                    setFilters({
                      type: '',
                      location: '',
                      remote: false,
                      deafFriendly: true,
                      signLanguage: '',
                    });
                    setSearchQuery('');
                  }}
                  fullWidth
                  variant="outline"
                >
                  Limpiar filtros
                </Button>
              </div>
            </div>
          </div>

          {/* Main Content - Job Listings */}
          <div className="lg:col-span-3">
            <div className="flex items-center justify-between mb-6">
              <p className="text-neutral-600 dark:text-neutral-400">
                {jobs.length} ofertas encontradas
              </p>
              <select className="px-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm">
                <option>Más recientes</option>
                <option>Mejor coincidencia</option>
                <option>Salario: Mayor a menor</option>
                <option>Salario: Menor a mayor</option>
              </select>
            </div>

            {loading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className="bg-white dark:bg-neutral-900 rounded-xl p-6 border border-neutral-200 dark:border-neutral-800 animate-pulse"
                  >
                    <div className="h-6 bg-neutral-200 dark:bg-neutral-800 rounded w-3/4 mb-4" />
                    <div className="h-4 bg-neutral-200 dark:bg-neutral-800 rounded w-1/2 mb-2" />
                    <div className="h-4 bg-neutral-200 dark:bg-neutral-800 rounded w-2/3" />
                  </div>
                ))}
              </div>
            ) : jobs.length === 0 ? (
              <div className="bg-white dark:bg-neutral-900 rounded-xl p-12 border border-neutral-200 dark:border-neutral-800 text-center">
                <Briefcase className="w-16 h-16 text-neutral-400 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-neutral-900 dark:text-white mb-2">
                  No se encontraron ofertas
                </h3>
                <p className="text-neutral-600 dark:text-neutral-400">
                  Intenta ajustar los filtros de búsqueda
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {jobs.map((job, index) => (
                  <motion.div
                    key={job.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="bg-white dark:bg-neutral-900 rounded-xl p-6 border border-neutral-200 dark:border-neutral-800 hover:shadow-lg transition-shadow"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4 flex-1">
                        {/* Company Logo */}
                        <div className="w-16 h-16 rounded-xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center flex-shrink-0">
                          {job.organization.logo ? (
                            <img
                              src={job.organization.logo}
                              alt={job.organization.name}
                              className="w-full h-full object-cover rounded-xl"
                            />
                          ) : (
                            <Briefcase className="w-8 h-8 text-neutral-400" />
                          )}
                        </div>

                        <div className="flex-1">
                          {/* Job Title */}
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h3 className="text-xl font-bold text-neutral-900 dark:text-white mb-1">
                                {job.title}
                              </h3>
                              <p className="text-neutral-600 dark:text-neutral-400">
                                {job.organization.name}
                              </p>
                            </div>

                            {/* Match Score */}
                            {job.matchScore && (
                              <div className="px-3 py-1 bg-brand-primary-100 dark:bg-brand-primary-900 text-brand-primary-600 rounded-full text-sm font-medium">
                                {job.matchScore}% match
                              </div>
                            )}
                          </div>

                          {/* Job Details */}
                          <div className="flex flex-wrap items-center gap-4 mb-4 text-sm text-neutral-600 dark:text-neutral-400">
                            <div className="flex items-center gap-1">
                              <Briefcase className="w-4 h-4" />
                              <span>{job.type.replace('_', ' ')}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <MapPin className="w-4 h-4" />
                              <span>{job.isRemote ? 'Remoto' : job.location}</span>
                            </div>
                            {job.salaryMin && job.salaryMax && (
                              <div className="flex items-center gap-1">
                                <DollarSign className="w-4 h-4" />
                                <span>
                                  {job.salaryMin.toLocaleString()} - {job.salaryMax.toLocaleString()} {job.salaryCurrency}
                                </span>
                              </div>
                            )}
                            <div className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              <span>{new Date(job.publishedAt).toLocaleDateString()}</span>
                            </div>
                          </div>

                          {/* Tags */}
                          <div className="flex flex-wrap items-center gap-2 mb-4">
                            {job.deafFriendly && (
                              <span className="px-3 py-1 bg-semantic-success-DEFAULT/10 text-semantic-success-DEFAULT rounded-full text-xs font-medium">
                                👂 Deaf Friendly
                              </span>
                            )}
                            {job.signLanguage.map((lang) => (
                              <span
                                key={lang}
                                className="px-3 py-1 bg-brand-primary-100 dark:bg-brand-primary-900 text-brand-primary-600 rounded-full text-xs font-medium"
                              >
                                🤟 {lang}
                              </span>
                            ))}
                          </div>

                          {/* Description */}
                          <p className="text-neutral-700 dark:text-neutral-300 text-sm line-clamp-2 mb-4">
                            {job.description}
                          </p>

                          {/* Actions */}
                          <div className="flex items-center gap-3">
                            <Link href={`/dashboard/jobs/${job.id}`}>
                              <Button variant="primary">
                                Ver detalles
                              </Button>
                            </Link>
                            <Button
                              variant="outline"
                              onClick={() => applyToJob(job.id)}
                            >
                              Aplicar ahora
                            </Button>
                            <button
                              onClick={() => toggleSaveJob(job.id)}
                              className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                            >
                              <Heart
                                className={`w-5 h-5 ${
                                  savedJobs.has(job.id)
                                    ? 'fill-semantic-error-DEFAULT text-semantic-error-DEFAULT'
                                    : 'text-neutral-400'
                                }`}
                              />
                            </button>
                          </div>

                          {/* Applicants */}
                          {job.applicants > 0 && (
                            <p className="text-xs text-neutral-500 dark:text-neutral-500 mt-3">
                              {job.applicants} personas ya aplicaron
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}