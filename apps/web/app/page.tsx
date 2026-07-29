import { Hero } from '@/components/landing/Hero';
import { Features } from '@/components/landing/Features';
import { Stats } from '@/components/landing/Stats';
import { HowItWorks } from '@/components/landing/HowItWorks';
import { UseCases } from '@/components/landing/UseCases';
import { Testimonials } from '@/components/landing/Testimonials';
import { Pricing } from '@/components/landing/Pricing';
import { FAQ } from '@/components/landing/FAQ';
import { CTA } from '@/components/landing/CTA';
import { Clients } from '@/components/landing/Clients';

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col">
      <Hero />
      <Stats />
      <Features />
      <HowItWorks />
      <UseCases />
      <Clients />
      <Testimonials />
      <Pricing />
      <FAQ />
      <CTA />
    </main>
  );
}