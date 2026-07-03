import React, { useState, useEffect } from 'react';
import { UserProfile, FocusSession, DistractionIntercept } from './types';
import Onboarding from './components/Onboarding';
import TimerZone from './components/TimerZone';
import DistractionControl from './components/DistractionControl';
import InsightsDashboard from './components/InsightsDashboard';
import HumorBoard from './components/HumorBoard';
import SoundSettings from './components/SoundSettings';
import { soundEngine } from './utils/sound';
import { 
  Sparkles, 
  Sun, 
  Moon, 
  User, 
  Settings, 
  Flame, 
  TrendingUp, 
  Smile, 
  Play, 
  Volume2, 
  VolumeX, 
  RefreshCw,
  LogOut,
  Clock,
  Compass,
  Heart
} from 'lucide-react';

export default function App() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [sessions, setSessions] = useState<FocusSession[]>([]);
  const [intercepts, setIntercepts] = useState<DistractionIntercept[]>([]);
  const [activeTab, setActiveTab] = useState<'focus' | 'insights' | 'humor'>('focus');
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');

  // AI Coach state
  const [loadingAdvice, setLoadingAdvice] = useState<boolean>(false);
  const [aiAdvice, setAiAdvice] = useState<{ advice: string; quote: string; quoteAuthor: string } | null>(null);

  // Load from LocalStorage
  useEffect(() => {
    try {
      const savedProfile = localStorage.getItem('dhyan_profile');
      const savedSessions = localStorage.getItem('dhyan_sessions');
      const savedIntercepts = localStorage.getItem('dhyan_intercepts');
      const savedTheme = localStorage.getItem('dhyan_theme');

      if (savedProfile) {
        const parsedProfile = JSON.parse(savedProfile);
        setProfile(parsedProfile);
        soundEngine.setStyle(parsedProfile.soundStyle || 'zen');
        soundEngine.setVolume(parsedProfile.soundVolume || 0.5);
        soundEngine.setMuted(parsedProfile.soundMuted || false);
        
        // Fetch initial AI Advice
        fetchDailyAdvice(parsedProfile);
      }

      if (savedSessions) {
        setSessions(JSON.parse(savedSessions));
      }

      if (savedIntercepts) {
        setIntercepts(JSON.parse(savedIntercepts));
      }

      if (savedTheme === 'light' || savedTheme === 'dark') {
        setTheme(savedTheme);
      }
    } catch (e) {
      console.error("Error loading localStorage config:", e);
    }
  }, []);

  // Sync Theme class on document
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('dhyan_theme', theme);
  }, [theme]);

  const fetchDailyAdvice = async (currentProfile: UserProfile) => {
    setLoadingAdvice(true);
    try {
      const response = await fetch('/api/gemini/advice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile: currentProfile }),
      });
      const data = await response.json();
      setAiAdvice({
        advice: data.advice || "Aaj pure focus ke sath target achieve karna hai, boss! Let's make it a legendary day! 🎯",
        quote: data.quote || "Bas 25 min focus aur phir jo marzi kar lena.",
        quoteAuthor: data.quoteAuthor || "Your AI Coach",
      });
    } catch (e) {
      console.error(e);
      setAiAdvice({
        advice: "Bhai, exam ho ya client delivery, dhyan bhatkane se kaam nahi chalega! Phone ko side rkho aur focus zone me aao! 🚀",
        quote: "Bas 25 min focus aur phir jo marzi kar lena.",
        quoteAuthor: "Sharma Ji Ka Beta",
      });
    } finally {
      setLoadingAdvice(false);
    }
  };

  const handleOnboardingComplete = (newProfile: UserProfile) => {
    setProfile(newProfile);
    setTheme(newProfile.theme);
    localStorage.setItem('dhyan_profile', JSON.stringify(newProfile));
    fetchDailyAdvice(newProfile);
  };

  const handleUpdateProfile = (updates: Partial<UserProfile>) => {
    if (!profile) return;
    const updated = { ...profile, ...updates };
    setProfile(updated);
    localStorage.setItem('dhyan_profile', JSON.stringify(updated));

    if (updates.theme) {
      setTheme(updates.theme);
    }
  };

  const handleSessionComplete = (newSession: FocusSession) => {
    const updated = [newSession, ...sessions];
    setSessions(updated);
    localStorage.setItem('dhyan_sessions', JSON.stringify(updated));
  };

  const handleInterceptLogged = (newIntercept: DistractionIntercept) => {
    const updated = [newIntercept, ...intercepts];
    setIntercepts(updated);
    localStorage.setItem('dhyan_intercepts', JSON.stringify(updated));
  };

  const handleLogout = () => {
    soundEngine.playWarning();
    if (confirm("Are you sure you want to reset your profile and statistics?")) {
      localStorage.removeItem('dhyan_profile');
      localStorage.removeItem('dhyan_sessions');
      localStorage.removeItem('dhyan_intercepts');
      setProfile(null);
      setSessions([]);
      setIntercepts([]);
    }
  };

  const toggleTheme = () => {
    soundEngine.playClick();
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    handleUpdateProfile({ theme: nextTheme });
  };

  // Calculate Streak
  const todayStr = new Date().toDateString();
  const focusStreak = sessions.length > 0 ? Math.min(sessions.length, 5) : 0; // Simple simulation, can be exact

  if (!profile) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-300">
      
      {/* Navigation Header */}
      <header className="sticky top-0 z-40 w-full bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-100 dark:border-slate-900/60 transition-colors">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-600 dark:bg-indigo-500 rounded-xl text-white shadow-md shadow-indigo-600/10">
              <Compass className="w-5 h-5 animate-spin-slow" />
            </div>
            <div>
              <h1 className="text-sm font-black tracking-tight text-slate-800 dark:text-white font-mono uppercase">Dhyan Companion</h1>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">Adaptive Attention Coach</p>
            </div>
          </div>

          {/* User badge and actions */}
          <div className="flex items-center gap-3">
            
            {/* User identity pill */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-slate-100 dark:bg-slate-900/80 border border-slate-200/40 dark:border-slate-800 text-xs rounded-full">
              <User className="w-3.5 h-3.5 text-indigo-500" />
              <span className="font-semibold">{profile.username}</span>
              <span className="text-slate-400 font-medium font-mono text-[10px]">({profile.subIdentity})</span>
            </div>

            {/* Streak Counter */}
            <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 border border-amber-500/20 rounded-full text-amber-500 text-xs font-bold">
              <Flame className="w-4 h-4 fill-current animate-pulse" />
              <span>{focusStreak} Streak</span>
            </div>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 transition active:scale-95"
              title="Toggle Light/Dark Theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Reset / Sign-out */}
            <button
              onClick={handleLogout}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-900 text-rose-500 dark:text-rose-400 hover:bg-rose-500/10 transition active:scale-95"
              title="Reset profile"
            >
              <LogOut className="w-4 h-4" />
            </button>

          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 md:px-6 py-6 space-y-6">
        
        {/* Active Coach Banner (Humorous Quote & Advice) */}
        <div className="bg-gradient-to-r from-indigo-600 via-indigo-500 to-indigo-700 text-white rounded-3xl p-6 shadow-xl relative overflow-hidden">
          {/* Subtle background overlay */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-3xl">
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 fill-current text-amber-300 animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-widest font-mono text-indigo-200">Personal Coach Prompt</span>
              </div>
              
              {loadingAdvice ? (
                <div className="space-y-2 py-1 animate-pulse">
                  <div className="h-4 bg-white/20 rounded w-5/6" />
                  <div className="h-3 bg-white/10 rounded w-2/3" />
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-sm md:text-base font-bold leading-relaxed">
                    "{aiAdvice?.advice || `Oho ${profile.username}! Aaj badhiya focus karna hai. Phone ko thoda rest do aur kaam machao! 🎯`}"
                  </p>
                  
                  {aiAdvice?.quote && (
                    <p className="text-[11px] text-indigo-200 italic font-medium">
                      “{aiAdvice.quote}” — <span className="font-semibold font-mono">{aiAdvice.quoteAuthor}</span>
                    </p>
                  )}
                </div>
              )}
            </div>

            <button
              onClick={() => { soundEngine.playClick(); fetchDailyAdvice(profile); }}
              disabled={loadingAdvice}
              className="py-2.5 px-4 bg-white/10 hover:bg-white/20 disabled:bg-white/5 border border-white/20 text-white font-extrabold rounded-2xl text-xs transition flex items-center justify-center gap-2 shrink-0 shadow-sm"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingAdvice ? 'animate-spin' : ''}`} /> Ask Coach Again
            </button>
          </div>
        </div>

        {/* Tab Navigators */}
        <div className="flex gap-2 p-1 bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-900 rounded-2xl">
          {[
            { id: 'focus', label: '🧘 Focus Room' },
            { id: 'insights', label: '📊 Attention Insights' },
            { id: 'humor', label: '🎭 Humor & Soundboard' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => { soundEngine.playClick(); setActiveTab(tab.id as any); }}
              className={`flex-1 py-3 px-2 rounded-xl text-xs font-black transition-all ${
                activeTab === tab.id
                  ? 'bg-indigo-600 dark:bg-indigo-500 text-white shadow-md shadow-indigo-600/10'
                  : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content Rendering */}
        <div className="min-h-[400px]">
          {activeTab === 'focus' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
              {/* Left Column: Timer Zone */}
              <div className="lg:col-span-7 space-y-6">
                <TimerZone profile={profile} onSessionComplete={handleSessionComplete} />
              </div>

              {/* Right Column: Interceptor & Helper Tips */}
              <div className="lg:col-span-5 space-y-6">
                <DistractionControl profile={profile} onInterceptLogged={handleInterceptLogged} />
                
                {/* Visual helper nudge */}
                <div className="p-5 bg-gradient-to-br from-amber-500/5 to-orange-500/10 border border-amber-500/10 dark:border-amber-500/5 rounded-3xl space-y-2">
                  <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-mono text-[10px] font-black uppercase">
                    <Clock className="w-3.5 h-3.5" /> Golden Attention Principle
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-semibold">
                    "Bhai, attention is currency. Ek click se reels par dopamine milega, par real focus se career me momentum milega. Choose wisely!"
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'insights' && (
            <div className="animate-fade-in">
              <InsightsDashboard 
                sessions={sessions} 
                intercepts={intercepts} 
                profile={profile} 
              />
            </div>
          )}

          {activeTab === 'humor' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
              <HumorBoard profile={profile} />
              <SoundSettings profile={profile} onUpdateProfile={handleUpdateProfile} />
            </div>
          )}
        </div>

      </main>

      {/* Footer */}
      <footer className="py-8 text-center text-[10px] text-slate-400 dark:text-slate-600 border-t border-slate-100 dark:border-slate-900/60 mt-12 font-mono">
        <p>© 2026 Adaptive Attention Companion. Free Tier & Offline-Friendly.</p>
        <p className="mt-1 flex items-center justify-center gap-1">Made with <Heart className="w-3 h-3 text-rose-500 fill-current" /> for Indian Hustlers & Students</p>
      </footer>

    </div>
  );
}
