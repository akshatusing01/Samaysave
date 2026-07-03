import React, { useState, useEffect, useRef } from 'react';
import { FocusSession, UserProfile } from '../types';
import { soundEngine } from '../utils/sound';
import { Play, Pause, RotateCcw, AlertTriangle, Coffee, Trophy, Send, RefreshCw, HelpCircle } from 'lucide-react';

interface TimerZoneProps {
  profile: UserProfile;
  onSessionComplete: (session: FocusSession) => void;
}

export default function TimerZone({ profile, onSessionComplete }: TimerZoneProps) {
  const [mode, setMode] = useState<'pomodoro' | 'custom' | 'stopwatch'>('pomodoro');
  const [customMinutes, setCustomMinutes] = useState<number>(30);
  const [timerState, setTimerState] = useState<'idle' | 'running' | 'paused' | 'completed'>('idle');
  
  // Seconds remaining (for Countdown timers) or Seconds elapsed (for Stopwatch)
  const [timeVal, setTimeVal] = useState<number>(25 * 60);
  const [distractionCount, setDistractionCount] = useState<number>(0);
  const [notes, setNotes] = useState<string>('');
  
  // AI Coach Feedback state
  const [loadingFeedback, setLoadingFeedback] = useState<boolean>(false);
  const [aiFeedback, setAiFeedback] = useState<string>('');

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const modeDurationSeconds = {
    pomodoro: 25 * 60,
    custom: customMinutes * 60,
    stopwatch: 0
  };

  useEffect(() => {
    if (timerState === 'idle') {
      if (mode === 'pomodoro') setTimeVal(25 * 60);
      else if (mode === 'custom') setTimeVal(customMinutes * 60);
      else setTimeVal(0);
    }
  }, [mode, customMinutes, timerState]);

  // Clean interval on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const handleStart = () => {
    soundEngine.playClick();
    setTimerState('running');
    
    if (intervalRef.current) clearInterval(intervalRef.current);
    
    intervalRef.current = setInterval(() => {
      setTimeVal((prev) => {
        if (mode === 'stopwatch') {
          return prev + 1;
        } else {
          if (prev <= 1) {
            handleCompleteSession();
            return 0;
          }
          return prev - 1;
        }
      });
    }, 1000);
  };

  const handlePause = () => {
    soundEngine.playClick();
    setTimerState('paused');
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const handleReset = () => {
    soundEngine.playWarning();
    setTimerState('idle');
    setDistractionCount(0);
    setAiFeedback('');
    setNotes('');
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const handleLogDistraction = () => {
    soundEngine.playWarning();
    setDistractionCount((prev) => prev + 1);
    
    // Quick witty Hinglish alerts upon logging a distraction manually
    const prompts = [
      "Bhai! Mind bhatak gaya? Phone rakh do please! 📱",
      "Kahan khoye ho, Sharma ji ka beta aapse aage nikal raha hai! 🏎️",
      "Dhyan do bro, abhi focus khatam hone me time hai!",
      "Cheat day nahi chal raha, return to work! 🚀",
      "Focus todoge toh break me maza nahi aayega!"
    ];
    const randomPrompt = prompts[Math.floor(Math.random() * prompts.length)];
    // Set a quick temporary feedback note
    setAiFeedback(`⚠️ App Nudge: ${randomPrompt}`);
    setTimeout(() => {
      setAiFeedback('');
    }, 5000);
  };

  const handleCompleteSession = () => {
    soundEngine.playSuccess();
    setTimerState('completed');
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const handleSubmitSession = async () => {
    soundEngine.playClick();
    setLoadingFeedback(true);
    setAiFeedback('');

    const finalDurationMins = mode === 'stopwatch' 
      ? Math.max(1, Math.round(timeVal / 60)) 
      : (mode === 'pomodoro' ? 25 : customMinutes);

    const partialSession: FocusSession = {
      id: Math.random().toString(36).substring(2, 9),
      type: mode,
      durationMinutes: finalDurationMins,
      distractionCount,
      completed: true,
      timestamp: new Date().toISOString(),
      notes: notes || 'General Productivity',
    };

    try {
      const response = await fetch('/api/gemini/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session: partialSession, profile }),
      });
      const data = await response.json();
      const feedbackStr = data.feedback || `Shabaash! You completed ${finalDurationMins} minutes of focus! Ekdum kadak progress! 🚀`;
      
      setAiFeedback(feedbackStr);
      
      // Save session with AI Feedback included
      onSessionComplete({
        ...partialSession,
        aiFeedback: feedbackStr,
      });
    } catch (err) {
      console.error(err);
      const fallbackMsg = `Oho! Network thoda down hai but tumne macha diya! ${finalDurationMins} mins focused! Badhiya comeback! ⭐`;
      setAiFeedback(fallbackMsg);
      onSessionComplete({
        ...partialSession,
        aiFeedback: fallbackMsg,
      });
    } finally {
      setLoadingFeedback(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Calculate Progress Percent for visualizer
  const maxSecs = mode === 'pomodoro' ? 25 * 60 : customMinutes * 60;
  const progressPercent = mode === 'stopwatch' 
    ? 100 
    : ((maxSecs - timeVal) / maxSecs) * 100;

  return (
    <div id="focus-timer-zone" className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-3xl p-6 shadow-xl relative overflow-hidden transition-all duration-300">
      
      {/* Mode Selectors */}
      <div className="flex gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/60 rounded-2xl mb-6">
        {[
          { id: 'pomodoro', name: '🍅 Pomodoro' },
          { id: 'custom', name: '⚙️ Custom Focus' },
          { id: 'stopwatch', name: '⏱️ Stopwatch' }
        ].map((timerMode) => (
          <button
            key={timerMode.id}
            onClick={() => {
              if (timerState === 'idle') {
                soundEngine.playClick();
                setMode(timerMode.id as any);
              } else {
                soundEngine.playWarning();
                alert("Reset current session first to change timer style!");
              }
            }}
            disabled={timerState !== 'idle'}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
              mode === timerMode.id
                ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 disabled:opacity-50'
            }`}
          >
            {timerMode.name}
          </button>
        ))}
      </div>

      {timerState !== 'completed' ? (
        <div className="flex flex-col items-center space-y-6">
          {/* Custom Slider only visible when custom & idle */}
          {mode === 'custom' && timerState === 'idle' && (
            <div className="w-full space-y-2 text-center animate-fade-in">
              <label className="text-xs font-bold text-slate-400 font-mono uppercase tracking-wider block">Duration: {customMinutes} Mins</label>
              <input
                type="range"
                min="5"
                max="120"
                step="5"
                value={customMinutes}
                onChange={(e) => {
                  soundEngine.playClick();
                  setCustomMinutes(Number(e.target.value));
                }}
                className="w-full accent-indigo-500 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          )}

          {/* Core circular countdown indicator */}
          <div className="relative w-52 h-52 flex items-center justify-center">
            {/* SVG Circular Border */}
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              {/* Background Circle */}
              <circle
                cx="50"
                cy="50"
                r="45"
                className="stroke-slate-100 dark:stroke-slate-800"
                strokeWidth="5"
                fill="transparent"
              />
              {/* Foreground Progress */}
              <circle
                cx="50"
                cy="50"
                r="45"
                className="stroke-indigo-500 transition-all duration-300"
                strokeWidth="5"
                fill="transparent"
                strokeDasharray="282.7"
                strokeDashoffset={282.7 - (282.7 * progressPercent) / 100}
                strokeLinecap="round"
              />
            </svg>

            {/* Time content overlaid */}
            <div className="absolute text-center space-y-1">
              <span className="text-xs font-semibold tracking-widest text-slate-400 font-mono uppercase">
                {timerState === 'idle' ? 'Ready' : timerState === 'paused' ? 'Paused' : 'Focus Zone'}
              </span>
              <div className="text-4xl font-black font-mono tracking-tight text-slate-800 dark:text-white">
                {formatTime(timeVal)}
              </div>
              <div className="flex items-center gap-1.5 justify-center px-2 py-0.5 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-full text-[10px] font-bold font-mono">
                ⚡ Distractions: {distractionCount}
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-4 w-full">
            {timerState === 'running' ? (
              <button
                onClick={handlePause}
                className="flex-1 py-3 px-4 bg-slate-800 text-white hover:bg-slate-700 font-bold rounded-2xl transition flex items-center justify-center gap-2 shadow-md active:scale-95"
              >
                <Pause className="w-4 h-4" /> Pause
              </button>
            ) : (
              <button
                onClick={handleStart}
                className="flex-1 py-3 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl transition flex items-center justify-center gap-2 shadow-md active:scale-95 shadow-indigo-500/10"
              >
                <Play className="w-4 h-4 fill-current" /> {timerState === 'paused' ? 'Resume' : 'Start Focus'}
              </button>
            )}

            {timerState !== 'idle' && (
              <button
                onClick={handleReset}
                className="py-3 px-4 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 font-bold rounded-2xl transition active:scale-95"
                title="Reset session"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Log Distraction Button */}
          {timerState === 'running' && (
            <button
              onClick={handleLogDistraction}
              className="w-full py-2.5 px-4 bg-rose-500/10 hover:bg-rose-500/15 border border-rose-500/20 text-rose-600 dark:text-rose-400 font-bold rounded-2xl text-xs transition flex items-center justify-center gap-2"
            >
              <AlertTriangle className="w-4 h-4" /> I got distracted / opened an App!
            </button>
          )}

          {/* Quick finish for stopwatch, or manual force completion */}
          {timerState === 'running' && mode === 'stopwatch' && (
            <button
              onClick={handleCompleteSession}
              className="w-full py-2 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-bold rounded-2xl text-xs transition"
            >
              🏁 Stop and Save Focus Time
            </button>
          )}

          {/* Quick inline app nudge warning feedback */}
          {aiFeedback && aiFeedback.startsWith('⚠️') && (
            <div className="w-full p-3 bg-amber-500/10 border border-amber-500/20 rounded-2xl text-xs text-amber-700 dark:text-amber-300 font-medium">
              {aiFeedback}
            </div>
          )}
        </div>
      ) : (
        /* Completed Focus Session Entry */
        <div className="space-y-5 text-center py-4 animate-fade-in">
          <div className="w-16 h-16 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto border-2 border-emerald-500/30 animate-bounce">
            <Trophy className="w-8 h-8" />
          </div>

          <div className="space-y-1">
            <h3 className="text-xl font-black text-slate-800 dark:text-white">Ekdum Kadak! Badhiya Kaam! 🎉</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              You completed your session successfully. Add what you achieved so the AI Coach can analyze your growth!
            </p>
          </div>

          <div className="space-y-3.5 text-left">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider block">Session Notes (Kya kiya aaj?)</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., studied IAS history, built Vite Express router"
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 text-xs outline-none"
              />
            </div>
          </div>

          {/* Submit & Get AI feedback */}
          <div className="space-y-3">
            <button
              onClick={handleSubmitSession}
              disabled={loadingFeedback}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-500/40 text-white font-bold rounded-2xl text-xs transition flex items-center justify-center gap-2 shadow-md"
            >
              {loadingFeedback ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" /> Calling AI Focus Coach...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" /> Save Focus Session & Ask AI Feedback
                </>
              )}
            </button>

            <button
              onClick={handleReset}
              className="w-full py-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 text-xs font-semibold transition"
            >
              Skip Feedback & Start New Session
            </button>
          </div>

          {/* AI Coach Response Display */}
          {aiFeedback && !aiFeedback.startsWith('⚠️') && (
            <div className="p-4 bg-indigo-500/5 border border-indigo-500/10 rounded-2xl text-left space-y-2 mt-4">
              <div className="flex items-center gap-1.5 text-xs text-indigo-500 font-bold font-mono uppercase">
                <Coffee className="w-3.5 h-3.5" /> Coach Feedback
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium italic">
                "{aiFeedback}"
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
