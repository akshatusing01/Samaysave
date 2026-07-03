import React, { useState } from 'react';
import { DistractionIntercept, UserProfile } from '../types';
import { DISTRACTING_APPS, REFLECTION_QUESTIONS } from '../data';
import { soundEngine } from '../utils/sound';
import { ShieldAlert, Compass, XCircle, CheckCircle, RefreshCw, Smartphone, ChevronRight, HelpCircle } from 'lucide-react';

interface DistractionControlProps {
  profile: UserProfile;
  onInterceptLogged: (intercept: DistractionIntercept) => void;
}

export default function DistractionControl({ profile, onInterceptLogged }: DistractionControlProps) {
  const [selectedApp, setSelectedApp] = useState<string>(DISTRACTING_APPS[0].name);
  const [reason, setReason] = useState<string>('');
  const [interceptState, setInterceptState] = useState<'idle' | 'intercepted' | 'strong' | 'weak'>('idle');
  const [loadingNudge, setLoadingNudge] = useState<boolean>(false);
  const [nudgeText, setNudgeText] = useState<string>('');
  const [suggestedAppPrompt, setSuggestedAppPrompt] = useState<string>('');

  const handleInterceptInit = async () => {
    soundEngine.playWarning();
    setInterceptState('intercepted');
    setLoadingNudge(true);
    setNudgeText('');

    // Preloaded prompt as backup
    const appConfig = DISTRACTING_APPS.find((a) => a.name === selectedApp);
    setSuggestedAppPrompt(appConfig ? appConfig.suggestedPrompt : "Bhai, focus karo na please!");

    try {
      const response = await fetch('/api/gemini/nudge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          app: selectedApp,
          reason: reason || "Boredom / Dopamine scroll",
          profile,
        }),
      });
      const data = await response.json();
      setNudgeText(data.nudge || data.advice || '');
    } catch (err) {
      console.error(err);
      // Let it fall back gracefully
    } finally {
      setLoadingNudge(false);
    }
  };

  const handleDecision = (stayedStrong: boolean) => {
    if (stayedStrong) {
      soundEngine.playSuccess();
      setInterceptState('strong');
    } else {
      soundEngine.playWarning();
      setInterceptState('weak');
    }

    const interceptRecord: DistractionIntercept = {
      id: Math.random().toString(36).substring(2, 9),
      app: selectedApp,
      reason: reason || 'Boredom scrolling',
      timestamp: new Date().toISOString(),
      allowed: !stayedStrong,
    };

    onInterceptLogged(interceptRecord);
  };

  const handleReset = () => {
    soundEngine.playClick();
    setInterceptState('idle');
    setReason('');
    setNudgeText('');
  };

  // Get random reflection helper
  const getRandomReflection = () => {
    soundEngine.playClick();
    const rand = REFLECTION_QUESTIONS[Math.floor(Math.random() * REFLECTION_QUESTIONS.length)];
    setReason(rand);
  };

  return (
    <div id="distraction-control-block" className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-3xl p-6 shadow-xl transition-all duration-300">
      
      {interceptState === 'idle' && (
        <div className="space-y-5 animate-fade-in">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-rose-500/10 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 rounded-xl">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-white font-mono uppercase tracking-wider">Distraction Interceptor</h3>
              <p className="text-[11px] text-slate-400 dark:text-slate-500">Test your temptation & stay accountable</p>
            </div>
          </div>

          <div className="space-y-4">
            {/* App picker */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 font-mono uppercase tracking-wider block">Which app are you opening?</label>
              <div className="grid grid-cols-2 gap-2 max-h-[140px] overflow-y-auto pr-1">
                {DISTRACTING_APPS.map((app) => (
                  <button
                    key={app.name}
                    onClick={() => { soundEngine.playClick(); setSelectedApp(app.name); }}
                    className={`p-2 rounded-xl text-left text-xs transition border ${
                      selectedApp === app.name
                        ? 'bg-rose-500/10 border-rose-500/60 text-rose-700 dark:text-rose-300 font-bold'
                        : 'bg-slate-50/50 dark:bg-slate-800/20 border-slate-100 dark:border-slate-800 text-slate-500 hover:border-slate-300'
                    }`}
                  >
                    {app.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Prompt reason input */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 font-mono uppercase tracking-wider">Why are you opening this app?</label>
                <button
                  type="button"
                  onClick={getRandomReflection}
                  className="text-[10px] text-indigo-500 font-bold hover:underline flex items-center gap-1"
                >
                  <HelpCircle className="w-3 h-3" /> Auto-Reflect
                </button>
              </div>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Be brutally honest! e.g., 'Boredom', 'reels check for 5 mins', 'studying UPSC is hard right now'"
                rows={2}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 text-xs outline-none focus:border-rose-500/50"
              />
            </div>

            <button
              id="intercept-test-btn"
              onClick={handleInterceptInit}
              className="w-full py-3 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-2xl text-xs transition flex items-center justify-center gap-2 shadow-md shadow-rose-500/10 active:scale-95"
            >
              <ShieldAlert className="w-4 h-4" /> Trigger Intercept Nudge
            </button>
          </div>
        </div>
      )}

      {interceptState === 'intercepted' && (
        <div className="space-y-5 text-center py-2 animate-fade-in">
          <div className="w-14 h-14 bg-rose-500/15 text-rose-600 dark:text-rose-400 rounded-full flex items-center justify-center mx-auto border border-rose-500/30 animate-pulse">
            <ShieldAlert className="w-7 h-7" />
          </div>

          <div className="space-y-1.5">
            <span className="px-2.5 py-0.5 bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-full text-[9px] font-bold tracking-widest font-mono uppercase">
              Intercept Event
            </span>
            <h3 className="text-lg font-black text-slate-800 dark:text-white">
              Sabar Rakho, {profile.username}! 🛑
            </h3>
            <p className="text-xs text-slate-400">
              You are tempted to open <span className="font-bold text-rose-500">{selectedApp}</span>.
            </p>
          </div>

          {/* AI Nudge box */}
          <div className="p-4 bg-rose-500/5 border border-rose-500/10 rounded-2xl text-left space-y-2 relative">
            <div className="absolute top-2 right-3 text-[9px] text-rose-400 font-bold font-mono">
              COACH WARNING
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono italic">
              Your reason: "{reason || 'No specific reason'}"
            </p>
            <div className="border-t border-slate-100 dark:border-slate-800/80 my-2" />
            
            {loadingNudge ? (
              <div className="flex items-center gap-2 justify-center py-2 text-xs text-slate-400">
                <RefreshCw className="w-4 h-4 animate-spin text-rose-500" />
                <span>Coach is writing a dynamic deterrent...</span>
              </div>
            ) : (
              <p className="text-xs text-slate-700 dark:text-slate-300 font-semibold leading-relaxed">
                "{nudgeText || suggestedAppPrompt}"
              </p>
            )}
          </div>

          {/* Decisions */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              onClick={() => handleDecision(true)}
              className="py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl text-xs transition flex items-center justify-center gap-1.5 shadow-md shadow-emerald-500/10"
            >
              <CheckCircle className="w-4 h-4" /> Stay Strong
            </button>
            <button
              onClick={() => handleDecision(false)}
              className="py-3 px-4 border border-rose-500/20 hover:bg-rose-500/5 text-rose-600 dark:text-rose-400 font-bold rounded-2xl text-xs transition flex items-center justify-center gap-1.5"
            >
              <XCircle className="w-4 h-4" /> Open anyway
            </button>
          </div>
        </div>
      )}

      {interceptState === 'strong' && (
        <div className="space-y-4 text-center py-4 animate-fade-in">
          <div className="w-14 h-14 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto border border-emerald-500/30">
            <CheckCircle className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-black text-slate-800 dark:text-white">Proud of you, Boss! 🏆</h3>
            <p className="text-xs text-slate-400 leading-relaxed px-4">
              Tumne self-control dikhaya! Sharma ji aur unka beta dono shock me hain. Focus zone me wapas chalo!
            </p>
          </div>
          <button
            onClick={handleReset}
            className="px-5 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-white hover:bg-slate-200 dark:hover:bg-slate-700 font-bold text-xs rounded-xl transition"
          >
            Okay, Wapas Focus Zone Me!
          </button>
        </div>
      )}

      {interceptState === 'weak' && (
        <div className="space-y-4 text-center py-4 animate-fade-in">
          <div className="w-14 h-14 bg-amber-500/15 text-amber-600 dark:text-amber-400 rounded-full flex items-center justify-center mx-auto border border-amber-500/30">
            <XCircle className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-black text-slate-800 dark:text-white">Koi baat nahi, chill! 🍵</h3>
            <p className="text-xs text-slate-400 leading-relaxed px-4">
              Dopamine rush le lo, par promise karo 5 min baad solid comeback hoga! We logged this distraction, let's keep it tracked.
            </p>
          </div>
          <button
            onClick={handleReset}
            className="px-5 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-white hover:bg-slate-200 dark:hover:bg-slate-700 font-bold text-xs rounded-xl transition"
          >
            Will do better next time!
          </button>
        </div>
      )}
    </div>
  );
}
