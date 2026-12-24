import React from 'react';
import { FiCopy, FiEye, FiCpu, FiActivity, FiCheckSquare, FiBell } from 'react-icons/fi';

const Features = () => {
  const featuresList = [
    {
      icon: <FiCopy className="w-6 h-6" />,
      title: 'TF-IDF Similarity & Plagiarism Scan',
      description: 'Compares weekly reports and attached PDF/DOCX files against historical submissions using multi-granularity TF-IDF and cosine similarity, automatically flagging matches ≥ 50%.',
      colorClass: 'text-pink-400 bg-pink-400/10 border-pink-400/20',
    },
    {
      icon: <FiEye className="w-6 h-6" />,
      title: 'AI Content Detection',
      description: 'Evaluates text burstiness, lexical diversity, and LLM linguistic markers without external APIs to estimate AI-generated probability and flag reports ≥ 60%.',
      colorClass: 'text-indigo-400 bg-indigo-400/10 border-indigo-400/20',
    },
    {
      icon: <FiCpu className="w-6 h-6" />,
      title: 'Resume Parsing & Skill Extraction',
      description: 'Automatically extracts text from uploaded PDF, DOCX, or TXT resumes and classifies canonical technical skills across languages, frameworks, databases, and tools.',
      colorClass: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20',
    },
    {
      icon: <FiCheckSquare className="w-6 h-6" />,
      title: 'Tasks, Milestones & Report Reviews',
      description: 'Assign tasks with priorities and deadlines, track milestones, submit weekly sprint reports, and run mentor approval, rejection, or reassignment workflows.',
      colorClass: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
    },
    {
      icon: <FiActivity className="w-6 h-6" />,
      title: 'Project Health, Risk & GitHub Metrics',
      description: 'Monitors project health scores, risk status, member contribution metrics, and linked GitHub repository commits, pull requests, and closed issues.',
      colorClass: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
    },
    {
      icon: <FiBell className="w-6 h-6" />,
      title: 'Deadline Alerts & Mentor Suggestions',
      description: 'Generates automatic 3-day task and milestone deadline reminders, targeted mentor suggestions, and configurable notification and theme preferences.',
      colorClass: 'text-purple-400 bg-purple-400/10 border-purple-400/20',
    },
  ];

  return (
    <section id="features" className="py-24 relative overflow-hidden bg-brand-bg/40">
      {/* Decorative Glow Blob */}
      <div className="absolute bottom-1/4 right-1/4 w-[350px] h-[350px] rounded-full bg-secondary/5 blur-[120px] -z-10 animate-glow" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <span className="text-xs font-bold uppercase tracking-widest bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent px-3 py-1 border border-primary/20 rounded-full bg-primary/5">
            Platform Capabilities
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-brand-text mt-5 mb-4">
            AI &amp; Project Management Features
          </h2>
          <p className="text-base text-brand-text-muted leading-relaxed">
            Built with a dedicated Python FastAPI NLP microservice, Spring Boot APIs, and role-based React dashboards to track progress and verify submission authenticity.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {featuresList.map((feature, idx) => (
            <div
              key={idx}
              className="glass-panel p-8 rounded-2xl flex flex-col hover-lift hover:shadow-glow-primary hover:border-primary/40 group transition-all duration-300"
            >
              {/* Icon Container */}
              <div className={`p-4 rounded-xl border inline-flex self-start mb-6 transition-all duration-300 group-hover:scale-110 ${feature.colorClass}`}>
                {feature.icon}
              </div>

              {/* Title */}
              <h3 className="text-xl font-bold text-brand-text mb-3 group-hover:text-primary transition-colors duration-300">
                {feature.title}
              </h3>

              {/* Description */}
              <p className="text-sm text-brand-text-muted leading-relaxed flex-grow">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
