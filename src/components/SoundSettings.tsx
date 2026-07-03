import React, { useState, useEffect } from 'react';
import { UserProfile } from '../types';
import { soundEngine } from '../utils/sound';
import { Volume2, VolumeX, Sparkles, Bell, AlertTriangle, CheckCircle, Music } from 'lucide-react';

interface SoundSettingsProps {
  profile: UserProfile;
  onUpdateProfile: (updates: Partial<UserProfile>) => void;
}

export default function SoundSettings({ profile, onUpdateProfile }: SoundSettingsProps) {
  const [muted, setMuted] = useState<boolean>(profile.soundMuted);
  const [volume, setVolume] = useState<number>(profile.soundVolume);
  const [style, setStyle] = useState<'zen' | 'retro' | 'sitar'>(profile.soundStyle);

  useEffect(() => {
    soundEngine.setMuted(muted);
    soundEngine.setVolume(volume);
    soundEngine.setStyle(style);
  }, [muted, volume, style]);

  const handleMuteToggle = () => {
    const newMuted = !muted;
    setMuted(newMuted);
    onUpdateProfile({ soundMuted: newMuted });
    if (!newMuted) {
      setTimeout(() => {
        soundEngine.playClick();
      }, 50);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = parseFloat(e.target.value);
    setVolume(vol);
    onUpdateProfile({ soundVolume: vol });
  };

  const handleStyleChange = (newStyle: 'zen' | 'retro' | 'sitar') => {
    setStyle(newStyle);
    onUpdateProfile({ soundStyle: newStyle });
    setTimeout(() => {
      soundEngine.setStyle(newStyle);
      soundEngine.playNotification();
    }, 50);
  };

  const playTest = (type: 'click' | 'success' | 'warning' | 'notification') => {
    if (type === 'click') soundEngine.playClick();
    if (type === 'success') soundEngine.playSuccess();
    if (type === 'warning') soundEngine.playWarning();
    if (type === 'notification') soundEngine.playNotification();
  };

  return (
    <div id="sound-settings-panel" className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-3xl p-6 shadow-xl relative overflow-hidden transition-all duration-300">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-xl">
            <Music className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-white font-mono uppercase tracking-wider">Sound Control Room</h3>
            <p className="text-[11px] text-slate-400 dark:text-slate-500">Programmatic premium audio styles</p>
          </div>
        </div>

        {/* Mute Button */}
        <button
          onClick={handleMuteToggle}
          className={`p-2 rounded-xl transition ${
            muted
              ? 'bg-red-500/10 dark:bg-red-500/20 text-red-600 dark:text-red-400'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
          }`}
          title={muted ? "Unmute" : "Mute"}
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      </div>

      <div className="space-y-6">
        {/* Volume Slider */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold">Master Volume</span>
            <span className="font-mono font-bold">{Math.round(volume * 100)}%</span>
          </div>
          <div className="flex items-center gap-3">
            <VolumeX className="w-4 h-4 text-slate-400" />
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={handleVolumeChange}
              disabled={muted}
              className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500 disabled:opacity-40"
            />
            <Volume2 className="w-4 h-4 text-slate-400" />
          </div>
        </div>

        {/* Style selection */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-500 dark:text-slate-400 font-mono uppercase tracking-wider block">Acoustic Theme Style</label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'zen', label: 'Bowl Chimes', desc: 'Mellow resonance' },
              { id: 'retro', label: '8-Bit Synth', desc: 'Arcade bleeps' },
              { id: 'sitar', label: 'Sitar Synth', desc: 'Classical strings' },
            ].map((opt) => (
              <button
                key={opt.id}
                onClick={() => handleStyleChange(opt.id as any)}
                className={`p-3 rounded-2xl border text-left transition-all ${
                  style === opt.id
                    ? 'bg-emerald-500/10 border-emerald-500/80 text-emerald-700 dark:text-emerald-300 shadow-sm'
                    : 'bg-slate-50/50 dark:bg-slate-800/20 border-slate-100 dark:border-slate-800 text-slate-500 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="text-xs font-bold">{opt.label}</div>
                <div className="text-[9px] text-slate-400 mt-0.5">{opt.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Test sounds board */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-500 dark:text-slate-400 font-mono uppercase tracking-wider block">Auditory Previews</label>
          <div className="grid grid-cols-4 gap-2">
            <button
              onClick={() => playTest('click')}
              className="py-2.5 px-2 bg-slate-50 dark:bg-slate-800/30 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-300 rounded-xl text-[10px] font-semibold flex flex-col items-center gap-1 transition"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              Click
            </button>
            <button
              onClick={() => playTest('success')}
              className="py-2.5 px-2 bg-slate-50 dark:bg-slate-800/30 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-300 rounded-xl text-[10px] font-semibold flex flex-col items-center gap-1 transition"
            >
              <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
              Success
            </button>
            <button
              onClick={() => playTest('warning')}
              className="py-2.5 px-2 bg-slate-50 dark:bg-slate-800/30 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-300 rounded-xl text-[10px] font-semibold flex flex-col items-center gap-1 transition"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
              Warning
            </button>
            <button
              onClick={() => playTest('notification')}
              className="py-2.5 px-2 bg-slate-50 dark:bg-slate-800/30 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-300 rounded-xl text-[10px] font-semibold flex flex-col items-center gap-1 transition"
            >
              <Bell className="w-3.5 h-3.5 text-rose-400" />
              Nudge
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
