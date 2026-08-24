import React from 'react';
import { ShieldAlert, Terminal } from 'lucide-react';

interface SimulationNoticeProps {
  compact?: boolean;
}

export const SimulationNotice: React.FC<SimulationNoticeProps> = ({ compact = false }) => {
  if (compact) {
    return (
      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-600 border border-amber-500/20">
        <ShieldAlert className="w-3.5 h-3.5" />
        <span>Simulated / Admin Controlled Market</span>
      </div>
    );
  }

  return (
    <div id="simulation-banner" className="bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border-l-4 border-amber-500 px-4 py-2.5 text-xs text-slate-600 flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0" />
        <div>
          <span className="font-semibold text-slate-800">Simulated Environment: </span>
          All stock prices, directions, and chart curves are strictly administered internally. No external APIs or real brokerage funds involved.
        </div>
      </div>
      <div className="flex items-center gap-1.5 text-slate-500 font-mono text-[11px]">
        <Terminal className="w-3 h-3 text-slate-400" />
        <span>MERN Database Live</span>
      </div>
    </div>
  );
};
