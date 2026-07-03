import React, { useState } from 'react';
import { UserIdentity, UserProfile } from '../types';
import { SUB_IDENTITIES } from '../data';
import { soundEngine } from '../utils/sound';
import { Sparkles, User, Shield, Compass, ChevronRight, Play, ArrowRight } from 'lucide-react';

interface OnboardingProps {
  onComplete: (profile: UserProfile) => void;
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState<number>(1);
  const [username, setUsername] = useState<string>('');
  const [age, setAge] = useState<number>(20);
  const [identity, setIdentity] = useState<UserIdentity>('Student');
  const [subIdentity, setSubIdentity] = useState<string>('');
  const [soundStyle, setSoundStyle] = useState<'zen' | 'retro' | 'sitar'>('zen');
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');

  const handleNextStep = () => {
    soundEngine.playClick();
    if (step === 2 && !username.trim()) {
      soundEngine.playWarning();
      alert("Please enter a username, boss!");
      return;
    }
    if (step === 3) {
      // Auto-assign sub-identity if none selected
      const subs = SUB_IDENTITIES[identity];
      if (!subIdentity || !subs.includes(subIdentity)) {
        setSubIdentity(subs[0]);
      }
    }
    setStep((prev) => prev + 1);
  };

  const handlePrevStep = () => {
    soundEngine.playClick();
    setStep((prev) => Math.max(1, prev - 1));
  };

  const handleGoogleSignIn = () => {
    soundEngine.playSuccess();
    // Simulate successful Google OAuth
    setUsername('Akshat');
    setStep(2);
  };

  const handleComplete = () => {
    soundEngine.playSuccess();
    const finalProfile: UserProfile = {
      username: username || 'Focus Champion',
      age: Number(age),
      identity,
      subIdentity: subIdentity || SUB_IDENTITIES[identity][0],
      joinedAt: new Date().toISOString(),
      soundMuted: false,
      soundVolume: 0.5,
      soundStyle,
      theme,
      focusGoalMinutes: 60,
    };
    onComplete(finalProfile);
  };

  const testSound = (style: 'zen' | 'retro' | 'sitar') => {
    soundEngine.setStyle(style);
    soundEngine.playNotification();
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-slate-100">
      <div id="onboarding-card" className="w-full max-w-lg bg-slate-900/80 border border-slate-800 rounded-3xl p-8 shadow-2xl backdrop-blur-xl relative overflow-hidden">
        {/* Subtle decorative background glow */}
        <div className="absolute -top-40 -left-40 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-40 -right-40 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Step Indicator */}
        <div className="flex justify-between items-center mb-8 relative z-10">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-indigo-500/20 rounded-lg text-indigo-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="text-xs font-mono tracking-wider uppercase text-slate-400">Dhyan Companion</span>
          </div>
          <span className="text-xs font-mono text-indigo-400 font-bold">Step {step} of 4</span>
        </div>

        {/* STEP 1: Welcome & OAuth */}
        {step === 1 && (
          <div className="space-y-6 relative z-10 animate-fade-in">
            <div className="text-center space-y-3">
              <span className="px-3 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-medium rounded-full inline-block">
                🇮🇳 India's Smart Attention Ally
              </span>
              <h1 className="text-3xl font-black tracking-tight text-white mt-2">
                Swagat Hai! 🙏
              </h1>
              <p className="text-sm text-slate-300 leading-relaxed max-w-md mx-auto">
                Reels aur games me dhyan bhatak raha hai? Don't worry, your personal, witty focus guide is here. Let's claim your attention back!
              </p>
            </div>

            <div className="p-5 bg-slate-800/40 rounded-2xl border border-slate-800/60 text-center space-y-3">
              <p className="text-xs text-slate-400 font-medium">To sync your achievements and access AI coaching:</p>
              
              <button
                id="google-signin-btn"
                onClick={handleGoogleSignIn}
                className="w-full py-3.5 px-4 bg-white hover:bg-slate-100 text-slate-900 rounded-xl font-semibold flex items-center justify-center gap-3 transition-all duration-200 shadow-lg active:scale-[0.98]"
              >
                {/* SVG Google Icon */}
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#EA4335" d="M12 5.04c1.61 0 3.09.55 4.22 1.62l3.15-3.15C17.43 1.68 14.93 1 12 1 7.24 1 3.2 3.73 1.3 7.72l3.71 2.87C5.89 7.42 8.68 5.04 12 5.04z" />
                  <path fill="#4285F4" d="M23.49 12.27c0-.81-.07-1.59-.2-2.36H12v4.51h6.44c-.28 1.47-1.11 2.71-2.36 3.55l3.66 2.84c2.14-1.97 3.39-4.88 3.39-8.54z" />
                  <path fill="#FBBC05" d="M5.01 10.59C4.77 11.31 4.64 12.08 4.64 12.87s.13 1.56.37 2.28L1.3 18.02C.47 16.37 0 14.53 0 12.6c0-1.93.47-3.77 1.3-5.42l3.71 3.41z" />
                  <path fill="#34A853" d="M12 23c3.24 0 5.95-1.07 7.93-2.91l-3.66-2.84c-1.01.68-2.31 1.09-3.74 1.09-3.32 0-6.11-2.38-7.11-5.55l-3.71 2.87C3.2 20.27 7.24 23 12 23z" />
                </svg>
                Continue with Google
              </button>
              
              <div className="flex items-center gap-2 py-1 justify-center">
                <span className="w-10 h-[1px] bg-slate-800" />
                <span className="text-[10px] uppercase tracking-widest text-slate-500 font-mono">or try offline</span>
                <span className="w-10 h-[1px] bg-slate-800" />
              </div>

              <button
                id="anonymous-btn"
                onClick={() => { soundEngine.playClick(); setStep(2); }}
                className="w-full py-3 border border-slate-700/80 hover:border-indigo-500/50 hover:bg-indigo-500/5 text-slate-300 rounded-xl text-sm font-medium transition-all"
              >
                Set up as Guest/Offline
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 bg-slate-800/20 rounded-xl border border-slate-800/40">
                <Shield className="w-4 h-4 mx-auto text-indigo-400 mb-1" />
                <p className="text-[10px] font-mono font-bold uppercase text-slate-400">100% Free</p>
                <p className="text-[9px] text-slate-500">No subscriptions</p>
              </div>
              <div className="p-3 bg-slate-800/20 rounded-xl border border-slate-800/40">
                <User className="w-4 h-4 mx-auto text-amber-400 mb-1" />
                <p className="text-[10px] font-mono font-bold uppercase text-slate-400">Identity-Based</p>
                <p className="text-[9px] text-slate-500">Tailored coaching</p>
              </div>
              <div className="p-3 bg-slate-800/20 rounded-xl border border-slate-800/40">
                <Compass className="w-4 h-4 mx-auto text-emerald-400 mb-1" />
                <p className="text-[10px] font-mono font-bold uppercase text-slate-400">Hinglish Tone</p>
                <p className="text-[9px] text-slate-500">Funny & friendly</p>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Name & Age */}
        {step === 2 && (
          <div className="space-y-6 relative z-10 animate-fade-in">
            <div className="space-y-2">
              <h2 className="text-2xl font-black text-white">Apna naam toh batao! 😎</h2>
              <p className="text-sm text-slate-400">Tell us your name and age so the AI Coach can talk to you like a true buddy.</p>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 font-mono uppercase tracking-wider">Username</label>
                <input
                  id="username-input"
                  type="text"
                  placeholder="e.g., Akshat, Priya, Rahul"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 focus:border-indigo-500 rounded-xl text-white placeholder-slate-500 text-sm outline-none transition"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 font-mono uppercase tracking-wider">Age (We won't judge your maturity!): {age} years</label>
                <div className="flex items-center gap-4">
                  <input
                    id="age-range"
                    type="range"
                    min="10"
                    max="80"
                    value={age}
                    onChange={(e) => setAge(Number(e.target.value))}
                    className="w-full accent-indigo-500 h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                  />
                  <span className="px-3 py-1 bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 font-mono font-bold rounded-lg text-sm w-12 text-center">
                    {age}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">
                  {age < 20 ? "🔥 Youth mode: Extra jokes and memes unlocked!" : age < 35 ? "💼 Hustler mode: Practical productivity advice." : "🌱 Mindful mode: Clean, supportive, mature guidance."}
                </p>
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                onClick={handlePrevStep}
                className="flex-1 py-3 border border-slate-800 hover:bg-slate-800 text-slate-300 font-medium rounded-xl transition text-sm"
              >
                Back
              </button>
              <button
                onClick={handleNextStep}
                className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition text-sm flex items-center justify-center gap-1.5"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Identity & Subtype */}
        {step === 3 && (
          <div className="space-y-6 relative z-10 animate-fade-in">
            <div className="space-y-2">
              <h2 className="text-2xl font-black text-white">Sahi Identity Chuno! 🎯</h2>
              <p className="text-sm text-slate-400">Select what matches your primary focus intent so the app can customize its nudges.</p>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 font-mono uppercase tracking-wider block">Identity</label>
                <div className="grid grid-cols-2 gap-2 max-h-[180px] overflow-y-auto pr-1">
                  {(Object.keys(SUB_IDENTITIES) as UserIdentity[]).map((idOpt) => (
                    <button
                      key={idOpt}
                      onClick={() => {
                        soundEngine.playClick();
                        setIdentity(idOpt);
                        setSubIdentity(SUB_IDENTITIES[idOpt][0]);
                      }}
                      className={`py-2.5 px-3 rounded-xl border text-left text-xs font-bold transition-all ${
                        identity === idOpt
                          ? 'bg-indigo-500/10 border-indigo-500 text-white shadow-md'
                          : 'bg-slate-800/40 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      {idOpt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 font-mono uppercase tracking-wider block">Specific Subtype</label>
                <div className="grid grid-cols-2 gap-2 max-h-[140px] overflow-y-auto pr-1">
                  {SUB_IDENTITIES[identity].map((subOpt) => (
                    <button
                      key={subOpt}
                      onClick={() => {
                        soundEngine.playClick();
                        setSubIdentity(subOpt);
                      }}
                      className={`py-2 px-3 rounded-xl border text-left text-xs transition-all ${
                        subIdentity === subOpt
                          ? 'bg-amber-500/10 border-amber-500 text-amber-300 font-semibold'
                          : 'bg-slate-800/20 border-slate-800/60 text-slate-400 hover:border-slate-700/60'
                      }`}
                    >
                      {subOpt}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={handlePrevStep}
                className="flex-1 py-3 border border-slate-800 hover:bg-slate-800 text-slate-300 font-medium rounded-xl transition text-sm"
              >
                Back
              </button>
              <button
                onClick={handleNextStep}
                className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition text-sm flex items-center justify-center gap-1.5"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: Preferences & Preview */}
        {step === 4 && (
          <div className="space-y-6 relative z-10 animate-fade-in">
            <div className="space-y-2">
              <h2 className="text-2xl font-black text-white">Visuals & Sounds 🎸</h2>
              <p className="text-sm text-slate-400">Personalize your companion's appearance and sound effects style.</p>
            </div>

            <div className="space-y-5">
              {/* Sound Style Choice */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-300 font-mono uppercase tracking-wider block">Premium Sound Style</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'zen', name: 'Bowl Chimes', icon: '🔔' },
                    { id: 'retro', name: '8-Bit Arcade', icon: '🎮' },
                    { id: 'sitar', name: 'Sitar Wave', icon: '🪕' },
                  ].map((styleOpt) => (
                    <button
                      key={styleOpt.id}
                      onClick={() => {
                        setSoundStyle(styleOpt.id as any);
                        testSound(styleOpt.id as any);
                      }}
                      className={`p-3 rounded-xl border text-center transition ${
                        soundStyle === styleOpt.id
                          ? 'bg-emerald-500/10 border-emerald-500 text-emerald-300 font-bold'
                          : 'bg-slate-800/40 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <div className="text-lg mb-1">{styleOpt.icon}</div>
                      <div className="text-[10px] tracking-tight">{styleOpt.name}</div>
                    </button>
                  ))}
                </div>
                <p className="text-[10px] text-center text-slate-500 font-mono">Click style to play premium audio preview</p>
              </div>

              {/* Theme Selector */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-300 font-mono uppercase tracking-wider block">Default Theme Preference</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => { soundEngine.playClick(); setTheme('dark'); }}
                    className={`py-3 px-4 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold transition ${
                      theme === 'dark'
                        ? 'bg-indigo-500/10 border-indigo-500 text-white'
                        : 'bg-slate-800/20 border-slate-800 text-slate-500 hover:border-slate-700'
                    }`}
                  >
                    🌙 Dark Mode
                  </button>
                  <button
                    onClick={() => { soundEngine.playClick(); setTheme('light'); }}
                    className={`py-3 px-4 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold transition ${
                      theme === 'light'
                        ? 'bg-indigo-500/10 border-indigo-500 text-white'
                        : 'bg-slate-800/20 border-slate-800 text-slate-500 hover:border-slate-700'
                    }`}
                  >
                    ☀️ Light Mode
                  </button>
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={handlePrevStep}
                className="flex-1 py-3 border border-slate-800 hover:bg-slate-800 text-slate-300 font-medium rounded-xl transition text-sm"
              >
                Back
              </button>
              <button
                onClick={handleComplete}
                className="flex-1 py-3 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-black rounded-xl transition text-sm flex items-center justify-center gap-2 shadow-lg hover:shadow-indigo-500/25"
              >
                Let's Start! <ArrowRight className="w-4 h-4 animate-pulse" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
