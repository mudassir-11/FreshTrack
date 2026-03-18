import React, { useState } from 'react';
import { 
  CheckCircle2, 
  AlertCircle, 
  Apple, 
  Carrot, 
  Milk, 
  ChevronDown, 
  ChevronUp,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

interface GuideSection {
  title: string;
  icon: React.ReactNode;
  tips: string[];
  badSigns: string[];
}

export default function QualityGuide() {
  const [aiTips, setAiTips] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [query, setQuery] = useState('');

  const staticGuides: GuideSection[] = [
    {
      title: 'Leafy Vegetables',
      icon: <Carrot className="text-emerald-600" />,
      tips: [
        'Look for bright green, crisp leaves.',
        'Stems should be firm and not wilted.',
        'Smaller leaves are often more tender.'
      ],
      badSigns: [
        'Yellowing or browning edges.',
        'Slimy texture on leaves.',
        'Strong, unpleasant odor.'
      ]
    },
    {
      title: 'Fruits (Apples, Pears)',
      icon: <Apple className="text-red-600" />,
      tips: [
        'Skin should be smooth and free of bruises.',
        'Should feel heavy for its size (indicates juiciness).',
        'Firm to the touch, not mushy.'
      ],
      badSigns: [
        'Soft spots or deep indentations.',
        'Wrinkled skin.',
        'Dull color (might be overripe).'
      ]
    },
    {
      title: 'Dairy & Groceries',
      icon: <Milk className="text-blue-600" />,
      tips: [
        'Check expiry dates carefully.',
        'Packaging should be intact without bulges.',
        'Store-brand items are often same quality as premium.'
      ],
      badSigns: [
        'Leaking containers.',
        'Dusty packaging (indicates old stock).',
        'Faded labels.'
      ]
    }
  ];

  const askAi = async () => {
    if (!query.trim()) return;
    setLoadingAi(true);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Provide 3-5 concise, expert tips on how to pick the best quality ${query} when grocery shopping. Focus on visual and tactile signs.`,
      });
      setAiTips(response.text || "No tips found.");
    } catch (error) {
      console.error("AI Error:", error);
      setAiTips("Sorry, I couldn't get tips right now.");
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-12">
      <header className="text-center space-y-4">
        <h1 className="text-4xl font-bold tracking-tight">Quality Buying Guide</h1>
        <p className="text-zinc-500 text-lg">Master the art of picking the freshest produce and best groceries.</p>
      </header>

      {/* AI Assistant */}
      <section className="bg-emerald-900 text-white p-8 rounded-[2rem] shadow-xl shadow-emerald-900/20 relative overflow-hidden">
        <div className="relative z-10 space-y-6">
          <div className="flex items-center gap-2 text-emerald-300 font-semibold uppercase tracking-widest text-xs">
            <Sparkles size={14} />
            AI Shopping Assistant
          </div>
          <h2 className="text-2xl font-bold">Ask about any item</h2>
          <div className="flex gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. How to pick a ripe mango?"
              className="flex-1 bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-emerald-400/50"
            />
            <button
              onClick={askAi}
              disabled={loadingAi}
              className="bg-white text-emerald-900 px-6 py-3 rounded-xl font-bold hover:bg-emerald-50 transition-colors disabled:opacity-50"
            >
              {loadingAi ? 'Asking...' : 'Ask'}
            </button>
          </div>
          
          <AnimatePresence>
            {aiTips && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white/10 rounded-2xl p-6 border border-white/10 text-emerald-50"
              >
                <div className="prose prose-invert prose-sm max-w-none">
                  {aiTips.split('\n').map((line, i) => (
                    <p key={i}>{line}</p>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        {/* Decorative background element */}
        <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-emerald-800 rounded-full blur-3xl opacity-50" />
      </section>

      {/* Static Guides */}
      <div className="grid grid-cols-1 gap-6">
        {staticGuides.map((section, idx) => (
          <motion.div
            key={section.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-white rounded-3xl border border-black/5 shadow-sm overflow-hidden"
          >
            <div className="p-6 md:p-8">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-zinc-50 flex items-center justify-center">
                  {section.icon}
                </div>
                <h3 className="text-xl font-bold">{section.title}</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h4 className="flex items-center gap-2 text-emerald-600 font-bold text-sm uppercase tracking-wider">
                    <CheckCircle2 size={16} />
                    What to Look For
                  </h4>
                  <ul className="space-y-3">
                    {section.tips.map((tip, i) => (
                      <li key={i} className="text-zinc-600 flex gap-3 text-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-4">
                  <h4 className="flex items-center gap-2 text-red-600 font-bold text-sm uppercase tracking-wider">
                    <AlertCircle size={16} />
                    Signs to Avoid
                  </h4>
                  <ul className="space-y-3">
                    {section.badSigns.map((sign, i) => (
                      <li key={i} className="text-zinc-600 flex gap-3 text-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-400 mt-1.5 shrink-0" />
                        {sign}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
