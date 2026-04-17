/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, ChangeEvent } from 'react';
import { motion, AnimatePresence } from "motion/react";
import { 
  Users, 
  Cpu, 
  GraduationCap, 
  Globe, 
  Send, 
  Loader2, 
  CheckCircle2, 
  Clock, 
  Lightbulb, 
  AlertCircle,
  Copy,
  Layout
} from "lucide-react";

type ExperienceLevel = 'Beginner' | 'Intermediate' | 'Advanced';
type Mode = 'Online' | 'Offline';
type SourceMode = 'AI' | 'Custom';

const TECHNOLOGIES = [
  'Cybersecurity',
  'AWS Cloud',
  'AWS Data Engineering',
  'Azure Cloud',
  'Azure Data Engineering',
  'DevOps',
  'AI Product Management',
  'AI Data Analyst',
  'Data Analytics',
  'Full Stack Development',
  'Python for Data Science',
  'Machine Learning'
];

interface SessionPlan {
  title: string;
  duration: string;
  conceptBrief: string;
  timeline: {
    time: string;
    activity: string;
    description: string;
    technicalContext: string;
    teachingScript: string;
    instructions: {
      say: string;
      do: string;
      outcome: string;
    };
  }[];
  engagementBoosters: {
    questions: string[];
    gamification: string[];
  };
  backupActivities: {
    title: string;
    description: string;
  }[];
  materialsNeeded: string[];
}

// Main App Component
export default function App() {
  const [candidates, setCandidates] = useState<number>(20);
  const [technology, setTechnology] = useState<string>(TECHNOLOGIES[0]);
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>('Beginner');
  const [mode, setMode] = useState<Mode>('Offline');
  const [day, setDay] = useState<number>(1);
  const [customTopics, setCustomTopics] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<SessionPlan | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setCustomTopics(content);
    };
    reader.readAsText(file);
  };

  const generatePlan = async () => {
    if (!technology) {
      setError("Please specify a technology.");
      return;
    }

    if (!customTopics.trim()) {
      setError("Please provide topics for the session.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          technology,
          customTopics,
          day,
          candidates,
          experienceLevel,
          mode
        })
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(
          response.status === 404
            ? "Backend endpoint /api/generate not found. Run `npm run dev:vercel` locally or deploy with Vercel."
            : result?.error || result?.message || "Server request failed."
        );
      }

      setPlan(result.plan);
    } catch (err: any) {
      console.error(err);
      const message = err?.message || "Please check your Gemini API key and network connection.";
      setError(`Failed to generate plan: ${message}`);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!plan) return;
    const exportData = {
      dayOfAbsence: day,
      ...plan
    };
    const text = JSON.stringify(exportData, null, 2);
    navigator.clipboard.writeText(text);
    // Simple alert for feedback
    alert(`Day ${day} Plan copied to clipboard!`);
  };

  return (
    <div className="min-h-screen bg-white text-black font-sans flex flex-col selection:bg-cyan-200 selection:text-black">
      {/* Header */}
      <header className="h-[80px] px-10 flex items-center justify-between border-b border-gray-200 shrink-0">
        <div className="text-2xl font-black tracking-tighter uppercase">
          PLAN<span className="text-cyan-600">//</span>ABSENT
        </div>
        <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
          60 MINUTE ARCHITECT / VERSION 2.4
        </div>
      </header>

      <main className="flex-1 grid grid-cols-1 lg:grid-cols-[280px_1fr] bg-gray-200 gap-[1px] overflow-hidden">
        {/* Sidebar */}
        <aside className="bg-white p-[30px] flex flex-col gap-8 overflow-y-auto">
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Technology Stack</label>
              <select 
                className="w-full bg-transparent border-b border-gray-200 py-1 text-lg font-semibold outline-none focus:border-cyan-600 transition-colors appearance-none cursor-pointer"
                value={technology}
                onChange={(e) => setTechnology(e.target.value)}
              >
                {TECHNOLOGIES.map(tech => (
                  <option key={tech} value={tech} className="bg-white">{tech}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Custom Topics / Content</label>
              <textarea 
                placeholder="Enter specific topics you want to cover..."
                className="w-full bg-gray-50 border border-gray-200 p-3 text-xs font-mono outline-none focus:border-cyan-600 transition-colors min-h-[100px] resize-none"
                value={customTopics}
                onChange={(e) => setCustomTopics(e.target.value)}
              />
            </div>
            <div className="relative">
              <input 
                type="file" 
                accept=".txt,.md,.pdf"
                onChange={handleFileUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <div className="w-full border border-dashed border-gray-200 py-4 flex flex-col items-center justify-center gap-2 hover:border-cyan-600 transition-colors">
                <Layout className="w-4 h-4 text-gray-500" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Upload File (.txt, .md)</span>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Batch Size</label>
              <input 
                type="number" 
                className="w-full bg-transparent border-b border-gray-200 py-1 text-lg font-semibold outline-none focus:border-cyan-600 transition-colors"
                value={candidates}
                onChange={(e) => setCandidates(parseInt(e.target.value))}
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Experience Level</label>
              <select 
                className="w-full bg-transparent border-b border-gray-200 py-1 text-lg font-semibold outline-none focus:border-cyan-600 transition-colors appearance-none cursor-pointer"
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value as ExperienceLevel)}
              >
                <option className="bg-white">Beginner</option>
                <option className="bg-white">Intermediate</option>
                <option className="bg-white">Advanced</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Day of Absence</label>
              <select 
                className="w-full bg-transparent border-b border-gray-200 py-1 text-lg font-semibold outline-none focus:border-cyan-600 transition-colors appearance-none cursor-pointer"
                value={day}
                onChange={(e) => setDay(parseInt(e.target.value))}
              >
                {[1, 2, 3, 4, 5].map(d => (
                  <option key={d} value={d} className="bg-white">Day {d}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Delivery Mode</label>
              <div className="grid grid-cols-2 gap-2">
                {(['Offline', 'Online'] as Mode[]).map((m) => (
                  <button
                    key={m}
                    onClick={() => setMode(m)}
                    className={`py-2 text-xs font-black uppercase tracking-tighter border transition-all ${
                      mode === m 
                        ? 'bg-cyan-500 border-cyan-500 text-white' 
                        : 'border-gray-200 text-gray-500 hover:border-gray-400'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button 
            onClick={generatePlan}
            disabled={loading}
            className="mt-auto bg-cyan-500 hover:bg-cyan-600 disabled:bg-gray-200 disabled:text-gray-400 text-white font-black py-4 uppercase tracking-widest transition-all shrink-0"
          >
            {loading ? 'Rebuilding...' : 'Rebuild Session'}
          </button>

          {error && (
            <div className="p-3 bg-red-50 text-red-600 border border-red-200 text-[10px] font-bold uppercase tracking-wider">
              {error}
            </div>
          )}
        </aside>

        {/* Canvas */}
        <section className="bg-white p-10 flex flex-col overflow-y-auto relative">
          <AnimatePresence mode="wait">
            {!plan && !loading && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex-1 flex flex-col items-center justify-center text-center opacity-10"
              >
                <Layout className="w-20 h-20 mb-4" />
                <h3 className="text-4xl font-black uppercase tracking-tighter">No Plan Loaded</h3>
              </motion.div>
            )}

            {loading && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex-1 flex flex-col items-center justify-center"
              >
                <div className="w-16 h-16 border-2 border-gray-100 border-t-cyan-600 rounded-full animate-spin mb-6"></div>
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-cyan-600">Architecting Session</p>
              </motion.div>
            )}

            {plan && !loading && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col h-full"
              >
                <div className="flex justify-between items-start mb-10">
                  <h1 className="text-[64px] font-black leading-[0.9] uppercase tracking-[-2px] max-w-2xl text-black">
                    {plan.title.split(' ').map((word, i) => (
                      <span key={i} className="block">{word}</span>
                    ))}
                  </h1>
                  <button 
                    onClick={copyToClipboard}
                    className="flex items-center gap-2 px-4 py-2 border border-gray-200 text-[10px] font-black uppercase tracking-widest hover:bg-black hover:text-white transition-all"
                  >
                    <Copy className="w-3 h-3" /> Export
                  </button>
                </div>

                <div className="flex gap-4 mb-10">
                  <div className="text-[10px] font-black uppercase tracking-widest bg-gray-100 px-3 py-1 text-black">
                    {plan.duration}
                  </div>
                  <div className="text-[10px] font-black uppercase tracking-widest border border-gray-200 px-3 py-1 text-gray-500">
                    {candidates} Candidates
                  </div>
                </div>

                <div className="mb-12 p-8 bg-cyan-50 border-l-4 border-cyan-500">
                  <h3 className="text-[10px] font-black uppercase tracking-widest text-cyan-600 mb-4">Topic Overview (Jargon-Free)</h3>
                  <div className="text-sm text-gray-700 leading-relaxed space-y-4 whitespace-pre-wrap">
                    {plan.conceptBrief}
                  </div>
                </div>

                <div className="bg-gray-200 flex flex-col gap-[1px]">
                  {plan.timeline.map((item, idx) => (
                    <div key={idx} className="bg-white grid grid-cols-[120px_1fr_180px] py-8 items-start group">
                      <div className="font-mono text-xs text-cyan-600 tracking-tighter pt-1">
                        {item.time}
                      </div>
                      <div className="space-y-4">
                        <div>
                          <h4 className="text-xl font-black uppercase tracking-tight text-black">{item.activity}</h4>
                          <p className="text-xs text-gray-500 mt-1">{item.description}</p>
                        </div>
                        
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                          <div className="bg-gray-50 p-4 border border-gray-100 h-full">
                            <h5 className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-2">Simple Breakdown</h5>
                            <p className="text-xs text-gray-600 leading-relaxed italic">
                              {item.technicalContext}
                            </p>
                          </div>
                          <div className="bg-cyan-50/50 p-4 border border-cyan-100/50 h-full">
                            <h5 className="text-[9px] font-black uppercase tracking-widest text-cyan-600 mb-2">How to Explain This</h5>
                            <p className="text-[11px] text-gray-700 leading-normal">
                              {item.teachingScript}
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                          <div className="space-y-1">
                            <span className="text-[9px] font-black uppercase text-cyan-600">Say</span>
                            <p className="text-[11px] text-gray-700 leading-snug">"{item.instructions.say}"</p>
                          </div>
                          <div className="space-y-1">
                            <span className="text-[9px] font-black uppercase text-cyan-600">Do</span>
                            <p className="text-[11px] text-gray-700 leading-snug">{item.instructions.do}</p>
                          </div>
                          <div className="space-y-1">
                            <span className="text-[9px] font-black uppercase text-cyan-600">Outcome</span>
                            <p className="text-[11px] text-gray-700 leading-snug font-medium">{item.instructions.outcome}</p>
                          </div>
                        </div>
                      </div>
                      <div className="justify-self-end text-[10px] font-bold uppercase tracking-widest border border-gray-200 px-2 py-1 text-gray-500">
                        {item.activity.split(' ')[0]}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-auto pt-10 border-t border-gray-200 grid grid-cols-3 gap-10">
                  <div className="space-y-3">
                    <h4 className="text-[11px] font-black uppercase tracking-widest text-cyan-600">Engagement Boost</h4>
                    <p className="text-xs text-gray-500 leading-relaxed">
                      {plan.engagementBoosters.gamification[0]}
                    </p>
                  </div>
                  <div className="space-y-3">
                    <h4 className="text-[11px] font-black uppercase tracking-widest text-cyan-600">Materials Needed</h4>
                    <p className="text-xs text-gray-500 leading-relaxed">
                      {plan.materialsNeeded.join(', ')}
                    </p>
                  </div>
                  <div className="space-y-3">
                    <h4 className="text-[11px] font-black uppercase tracking-widest text-cyan-600">Backup Activity</h4>
                    <p className="text-xs text-gray-500 leading-relaxed">
                      {plan.backupActivities[0].title}: {plan.backupActivities[0].description}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </main>

      <div className="h-[30px] bg-cyan-500 text-white text-[10px] font-black flex items-center px-10 uppercase tracking-[0.2em] shrink-0">
        SYSTEM STATUS: {loading ? 'GENERATING...' : plan ? `DAY ${day} READY // COORDINATOR NOTIFIED` : 'IDLE // AWAITING PARAMETERS'}
      </div>
    </div>
  );
}
