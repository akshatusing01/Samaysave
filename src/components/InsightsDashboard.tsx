import React, { useState } from 'react';
import { FocusSession, DistractionIntercept, UserProfile } from '../types';
import { soundEngine } from '../utils/sound';
import { FUNNY_HABIT_LABELS } from '../data';
import { BarChart, PieChart, TrendingUp, Sparkles, RefreshCw, Award, Zap, HelpCircle, Heart } from 'lucide-react';

interface InsightsDashboardProps {
  sessions: FocusSession[];
  intercepts: DistractionIntercept[];
  profile: UserProfile;
}

export default function InsightsDashboard({ sessions, intercepts, profile }: InsightsDashboardProps) {
  const [loadingSummary, setLoadingSummary] = useState<boolean>(false);
  const [aiSummary, setAiSummary] = useState<{
    patternExplanation: string;
    summary: string;
    suggestions: string[];
  } | null>(null);

  const totalFocusMinutes = sessions.reduce((sum, s) => sum + (s.completed ? s.durationMinutes : 0), 0);
  const totalDistractionsCount = sessions.reduce((sum, s) => sum + s.distractionCount, 0) + intercepts.length;
  
  // Estimate saved time: Focus minutes * 1.5 because focusing prevents mindless scrolling which usually drains 1.5x time
  const savedTimeMinutes = Math.round(totalFocusMinutes * 1.5);

  // Group distractions by app
  const appCounts: Record<string, number> = {};
  intercepts.forEach((i) => {
    appCounts[i.app] = (appCounts[i.app] || 0) + 1;
  });

  const appKeys = Object.keys(appCounts);
  const sortedAppCounts = appKeys.map(k => ({ app: k, count: appCounts[k] })).sort((a,b) => b.count - a.count);
  const favoriteDistraction = sortedAppCounts[0]?.app || "None yet! Sahi jaa rahe ho!";

  // Determine current focus tier
  let focusTier = "low";
  if (totalDistractionsCount > 10) focusTier = "high";
  else if (totalDistractionsCount > 4) focusTier = "medium";
  
  const labels = FUNNY_HABIT_LABELS[focusTier as 'low'|'medium'|'high'];
  const funnyTitle = labels[Math.floor((profile.username.length) % labels.length)];

  const handleFetchAISummary = async () => {
    soundEngine.playClick();
    setLoadingSummary(true);
    setAiSummary(null);

    const logsPayload = {
      totalFocus: totalFocusMinutes,
      totalDistractions: totalDistractionsCount,
      mostOpened: sortedAppCounts[0]?.app || "Instagram",
    };

    try {
      const response = await fetch('/api/gemini/summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ logs: logsPayload, profile }),
      });
      const data = await response.json();
      if (data.patternExplanation) {
        setAiSummary({
          patternExplanation: data.patternExplanation,
          summary: data.summary || "Focus sahi hai, scroll pe dhyan do.",
          suggestions: data.suggestions || ["Keep practicing!", "Lock distracting apps."],
        });
        soundEngine.playSuccess();
      }
    } catch (err) {
      console.error(err);
      // Fallback
      setAiSummary({
        patternExplanation: `Bhai/Behen, you have focused for ${totalFocusMinutes} mins with ${totalDistractionsCount} slip-ups. Sitar-Synth sound waves listen karke aur solid ban jao!`,
        summary: "Keep consistent, hard work pays off!",
        suggestions: [
          "Study table ke pass phone dushre room me chhupa do.",
          "Custom focus timers shuru karo instead of free style."
        ]
      });
      soundEngine.playWarning();
    } finally {
      setLoadingSummary(false);
    }
  };

  // Safe maximum focus session for custom SVG bar heights
  const maxSessionDuration = Math.max(...sessions.map(s => s.durationMinutes), 10);

  return (
    <div id="insights-dashboard-block" className="space-y-6">
      
      {/* Metrics Bento Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        
        {/* Metric 1 */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-2 relative overflow-hidden">
          <div className="absolute top-2 right-2 w-16 h-16 bg-indigo-500/5 rounded-full blur-xl pointer-events-none" />
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 font-mono uppercase tracking-wider">Total Focus</p>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-black font-mono text-indigo-600 dark:text-indigo-400">{totalFocusMinutes}</span>
            <span className="text-xs text-slate-400 font-medium">Mins</span>
          </div>
          <p className="text-[9px] text-slate-400 dark:text-slate-500 italic">"Focus ka solid pramaan!"</p>
        </div>

        {/* Metric 2 */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-2 relative overflow-hidden">
          <div className="absolute top-2 right-2 w-16 h-16 bg-rose-500/5 rounded-full blur-xl pointer-events-none" />
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 font-mono uppercase tracking-wider">Temptations Deflected</p>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-black font-mono text-rose-500">{totalDistractionsCount}</span>
            <span className="text-xs text-slate-400 font-medium">Times</span>
          </div>
          <p className="text-[9px] text-rose-400 italic">"Dopamine control rate"</p>
        </div>

        {/* Metric 3 */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-2 relative overflow-hidden">
          <div className="absolute top-2 right-2 w-16 h-16 bg-emerald-500/5 rounded-full blur-xl pointer-events-none" />
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 font-mono uppercase tracking-wider">Saved Scroll Time</p>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-black font-mono text-emerald-500">~{savedTimeMinutes}</span>
            <span className="text-xs text-slate-400 font-medium">Mins</span>
          </div>
          <p className="text-[9px] text-emerald-500 font-medium">Saved from Reels trap 🛡️</p>
        </div>

        {/* Metric 4 */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-2 relative overflow-hidden">
          <div className="absolute top-2 right-2 w-16 h-16 bg-amber-500/5 rounded-full blur-xl pointer-events-none" />
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 font-mono uppercase tracking-wider">Focus Identity Tier</p>
          <div className="truncate text-sm font-black font-mono text-amber-500 mt-2">
            {funnyTitle}
          </div>
          <p className="text-[9px] text-slate-400 dark:text-slate-500">Your custom attention rating</p>
        </div>

      </div>

      {/* Visual Analytics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Custom SVG Session Bar Chart */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <BarChart className="w-4 h-4 text-indigo-500" />
            <h4 className="text-xs font-bold text-slate-800 dark:text-white font-mono uppercase tracking-wider">Recent Sessions Focus Time</h4>
          </div>

          {sessions.length === 0 ? (
            <div className="h-44 flex items-center justify-center border border-dashed border-slate-100 dark:border-slate-800 rounded-2xl text-slate-400 text-xs">
              Complete focus sessions to see bar graph
            </div>
          ) : (
            <div className="space-y-4">
              <div className="h-44 flex items-end justify-between gap-2 pt-6 px-2">
                {sessions.slice(-8).map((session, index) => {
                  const barHeight = (session.durationMinutes / maxSessionDuration) * 100;
                  return (
                    <div key={session.id} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group">
                      {/* Tooltip on hover */}
                      <div className="opacity-0 group-hover:opacity-100 transition duration-200 bg-slate-900 dark:bg-slate-800 text-white text-[9px] py-1 px-1.5 rounded absolute -translate-y-12 pointer-events-none font-mono">
                        {session.durationMinutes}m ({session.type})
                      </div>
                      <div
                        style={{ height: `${Math.max(5, barHeight)}%` }}
                        className="w-full bg-gradient-to-t from-indigo-600 to-indigo-400 dark:from-indigo-500 dark:to-indigo-300 rounded-lg hover:brightness-110 cursor-pointer transition-all duration-300 shadow-sm"
                      />
                      <span className="text-[9px] font-mono text-slate-400 font-bold">
                        #{sessions.length - sessions.slice(-8).length + index + 1}
                      </span>
                    </div>
                  );
                })}
              </div>
              <p className="text-[10px] text-center text-slate-400 font-mono">Session Number (Hover bars to view minutes)</p>
            </div>
          )}
        </div>

        {/* Distracting Apps Intercept List */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <PieChart className="w-4 h-4 text-rose-500" />
            <h4 className="text-xs font-bold text-slate-800 dark:text-white font-mono uppercase tracking-wider">Top Intercepted Distractions</h4>
          </div>

          {intercepts.length === 0 ? (
            <div className="h-44 flex items-center justify-center border border-dashed border-slate-100 dark:border-slate-800 rounded-2xl text-slate-400 text-xs">
              No distraction intercept events logged yet. Great discipline! 🛡️
            </div>
          ) : (
            <div className="h-44 overflow-y-auto pr-1 space-y-2.5">
              {sortedAppCounts.map((appObj, index) => {
                const percentage = Math.round((appObj.count / totalDistractionsCount) * 100);
                return (
                  <div key={appObj.app} className="flex items-center justify-between p-2.5 bg-slate-50 dark:bg-slate-800/20 border border-slate-100 dark:border-slate-800/40 rounded-2xl text-xs">
                    <div className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-300">
                      <span className="w-5 h-5 bg-rose-500/10 text-rose-500 rounded-full flex items-center justify-center font-mono font-bold text-[10px]">
                        {index + 1}
                      </span>
                      {appObj.app}
                    </div>
                    <div className="flex items-center gap-2 font-mono text-xs font-bold text-slate-500 dark:text-slate-400">
                      <span>{appObj.count} times</span>
                      <span className="px-2 py-0.5 bg-rose-500/10 text-rose-500 rounded text-[9px]">{percentage}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

      {/* AI Habit Analyst Pattern Board */}
      <div className="bg-gradient-to-r from-indigo-50 dark:from-indigo-950/20 to-slate-50 dark:to-slate-900/40 border border-indigo-100 dark:border-indigo-500/10 rounded-3xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-indigo-500 animate-pulse" />
              <h4 className="text-sm font-black text-slate-800 dark:text-white font-mono uppercase tracking-wider">AI Habit Coach Intelligence</h4>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Ask Gemini to analyze your distraction logs, explain your procrastination loops, and write custom Indian productivity tips.
            </p>
          </div>

          <button
            onClick={handleFetchAISummary}
            disabled={loadingSummary}
            className="py-3 px-5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-500/40 text-white font-bold rounded-2xl text-xs transition flex items-center justify-center gap-2 shadow-lg hover:shadow-indigo-500/25 shrink-0"
          >
            {loadingSummary ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" /> Analyzing Logs...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 fill-current text-amber-300" /> Ask AI Habit Summary
              </>
            )}
          </button>
        </div>

        {/* AI summary result block */}
        {aiSummary && (
          <div className="bg-white dark:bg-slate-900 border border-indigo-500/10 rounded-2xl p-5 space-y-4 animate-fade-in">
            {/* Pattern explanation */}
            <div className="space-y-1.5">
              <h5 className="text-xs font-black text-indigo-500 font-mono uppercase tracking-widest">Habit Pattern</h5>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-semibold">
                "{aiSummary.patternExplanation}"
              </p>
            </div>

            {/* Overall summary sentence */}
            <div className="border-t border-slate-100 dark:border-slate-800/80 my-3" />
            <div className="space-y-1">
              <h5 className="text-[10px] font-black text-slate-400 font-mono uppercase tracking-widest">1-Line Verdict</h5>
              <p className="text-xs text-amber-600 dark:text-amber-400 font-black">
                💡 {aiSummary.summary}
              </p>
            </div>

            {/* Custom Indian suggestions */}
            <div className="border-t border-slate-100 dark:border-slate-800/80 my-3" />
            <div className="space-y-2.5">
              <h5 className="text-[10px] font-black text-slate-400 font-mono uppercase tracking-widest">Witty Indian Hacks For You</h5>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {aiSummary.suggestions.map((sug, i) => (
                  <div key={i} className="p-3 bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/60 rounded-xl text-xs flex items-start gap-2.5">
                    <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-500 rounded font-mono font-black text-[10px]">
                      {i + 1}
                    </span>
                    <p className="text-slate-600 dark:text-slate-300 font-medium leading-relaxed">
                      {sug}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
