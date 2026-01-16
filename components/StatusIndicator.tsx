
import React from 'react';

interface StatusIndicatorProps {
  connected: boolean;
}

const StatusIndicator: React.FC<StatusIndicatorProps> = ({ connected }) => {
  return (
    <div className={`flex items-center gap-3 px-5 py-2 rounded-full border transition-all duration-500 ${
      connected 
        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.1)]' 
        : 'bg-rose-500/10 border-rose-500/30 text-rose-400 shadow-[0_0_15px_rgba(244,63,94,0.1)]'
    }`}>
      <div className="relative flex h-2 w-2">
        <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${connected ? 'bg-emerald-400' : 'bg-rose-400'}`}></span>
        <span className={`relative inline-flex rounded-full h-2 w-2 ${connected ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
      </div>
      <span className="text-[10px] font-black uppercase tracking-[0.2em]">
        {connected ? 'Neural Link Active' : 'Link Severed'}
      </span>
    </div>
  );
};

export default StatusIndicator;
