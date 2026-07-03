import React, { useState } from 'react';
import { HumorQuote, PRELOADED_QUOTES } from '../data';
import { soundEngine } from '../utils/sound';
import { UserProfile } from '../types';
import { Smile, RefreshCw, Sparkles, AlertCircle, Quote } from 'lucide-react';

interface HumorBoardProps {
  profile: UserProfile;
}

export default function HumorBoard({ profile }: HumorBoardProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [loadingJoke, setLoadingJoke] = useState<boolean>(false);
  const [aiJoke, setAiJoke] = useState<{ quote: string; author: string } | null>(null);

  const categories = ['all', 'General', 'Student', 'Exam aspirant', 'Freelancer', 'Content creator', 'Gamer', 'Parent'];

  const filteredQuotes = selectedCategory === 'all' 
    ? PRELOADED_QUOTES 
    : PRELOADED_QUOTES.filter(q => q.category.toLowerCase() === selectedCategory.toLowerCase() || q.category === 'general');

  const handleFetchAIJoke = async () => {
    soundEngine.playClick();
    setLoadingJoke(true);
    setAiJoke(null);

    try {
      // We can call /api/gemini/advice which returns a quote, but let's prompt specifically for a funny Indian joke
      const response = await fetch('/api/gemini/advice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile }),
      });
      const data = await response.json();
      if (data.quote) {
        setAiJoke({
          quote: data.quote,
          author: data.quoteAuthor || "Your Friendly Coach",
        });
        soundEngine.playSuccess();
      }
    } catch (err) {
      console.error(err);
      setAiJoke({
        quote: "Bhai, UPSC crack karo ya JEE, par phone me scroll karne ka syllabus kahan likha hai? 📚",
        author: "Pragmatic Chacha"
      });
      soundEngine.playWarning();
    } finally {
      setLoadingJoke(false);
    }
  };

  return (
    <div id="humor-memes-board" className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-3xl p-6 shadow-xl transition-all duration-300">
      
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-amber-500/10 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 rounded-xl">
            <Smile className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-white font-mono uppercase tracking-wider">Hinglish Humor & Memes</h3>
            <p className="text-[11px] text-slate-400 dark:text-slate-500">Relatable Indian banter to shock you into focus</p>
          </div>
        </div>

        <button
          onClick={handleFetchAIJoke}
          disabled={loadingJoke}
          className="py-2.5 px-4 bg-amber-500 hover:bg-amber-400 disabled:bg-amber-500/50 text-slate-950 font-extrabold rounded-2xl text-[11px] transition flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/15"
        >
          {loadingJoke ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Cooking fresh joke...
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5 fill-current" /> Fresh AI Joke Please!
            </>
          )}
        </button>
      </div>

      {/* Category Tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-2 mb-4 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => { soundEngine.playClick(); setSelectedCategory(cat); setAiJoke(null); }}
            className={`py-1.5 px-3 rounded-full text-[10px] font-bold font-mono uppercase tracking-wider transition shrink-0 ${
              selectedCategory === cat
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Main Quote Card */}
      {aiJoke ? (
        <div className="p-5 bg-indigo-500/5 border border-indigo-500/10 rounded-2xl text-left space-y-3 relative overflow-hidden animate-fade-in">
          <div className="absolute top-2 right-3 text-[9px] text-indigo-400 font-bold font-mono">
            🔥 RECENTLY COOKED BY AI
          </div>
          <Quote className="w-8 h-8 text-indigo-400/20 absolute -bottom-2 -right-2" />
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 leading-relaxed italic">
            "{aiJoke.quote}"
          </p>
          <div className="flex items-center gap-2">
            <span className="w-4 h-[1px] bg-indigo-500/30" />
            <span className="text-[10px] font-mono text-indigo-400 font-bold">{aiJoke.author}</span>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredQuotes.slice(0, 3).map((q, idx) => (
            <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-800/25 border border-slate-100 dark:border-slate-800/50 rounded-2xl text-left space-y-2.5 hover:shadow-sm transition">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 leading-relaxed">
                "{q.quote}"
              </p>
              <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                <span className="font-mono font-bold">— {q.author}</span>
                <span className="text-[9px] px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200/50 dark:border-slate-700 rounded text-slate-500 font-mono capitalize">
                  {q.category}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
