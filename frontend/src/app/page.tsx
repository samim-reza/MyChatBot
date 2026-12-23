import About from '@/components/home/About';
import CTA from '@/components/home/CTA';
import Experience from '@/components/home/Experience';
import Github from '@/components/home/Github';
import Hero from '@/components/home/Hero';
import Journey from '@/components/home/Journey';
import Projects from '@/components/home/Projects';
import Research from '@/components/home/Research';
import React from 'react';

export default function page() {
  return (
    <main className="min-h-screen py-8 md:py-12">
      <Hero />
      <Experience />
      <Projects />
      <Research />
      <About />
      <Github />
      <CTA />
      <Journey />
    </main>
  );
}
