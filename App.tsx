
import React, { useState, useEffect, useRef } from 'react';
import { MotorState, LogEntry } from './types';
import { serialService } from './services/serialService';
import StatusIndicator from './components/StatusIndicator';

const App: React.FC = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [isVirtual, setIsVirtual] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [motorState, setMotorState] = useState<MotorState>(MotorState.IDLE);
  
  // System Telemetry State
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  const addLog = (message: string, type: 'OUT' | 'INFO' | 'ERR' = 'INFO') => {
    const newLog: LogEntry = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      message,
      type
    };
    setLogs(prev => [newLog, ...prev].slice(0, 100));
  };

  const handleConnect = async (virtual: boolean = false) => {
    setError(null);
    setIsConnecting(true);
    addLog(`Initiating ${virtual ? 'Simulation' : 'Hardware'} Handshake...`, 'INFO');
    
    try {
      const result = await serialService.requestPort(virtual);
      if (result.success) {
        setIsConnected(true);
        setIsVirtual(result.virtual);
        setMotorState(MotorState.STOPPED);
        addLog(result.virtual ? "Neural Simulation Active" : "Hardware Link Synced", 'INFO');
      } else {
        const msg = "Link failed. Ensure OTG adapter is active and device is powered.";
        setError(msg);
        addLog(msg, 'ERR');
      }
    } catch (err: any) {
      setError(err.message || "Protocol mismatch.");
      addLog(`Error: ${err.message}`, 'ERR');
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnect = async () => {
    if (isConnected) {
      await serialService.sendCommand('s');
    }
    await serialService.disconnect();
    setIsConnected(false);
    setIsVirtual(false);
    setMotorState(MotorState.IDLE);
    addLog("Link terminated by operator.", 'INFO');
  };

  const sendAction = async (cmd: 'f' | 'b' | 's', state: MotorState) => {
    if (!isConnected) return;
    setMotorState(state);
    const result = await serialService.sendCommand(cmd);
    addLog(result, 'OUT');
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0; // Since we are mapping reversed logs, top is newest
    }
  }, [logs]);

  const browserSupportsSerial = 'serial' in navigator;

  return (
    <div className="min-h-screen flex flex-col p-4 lg:p-8 relative overflow-x-hidden bg-[#0a0a1a]">
      {/* Background Gradients */}
      <div className="absolute top-[-20%] right-[-10%] w-[1000px] h-[1000px] bg-violet-600/10 rounded-full blur-[180px] pointer-events-none"></div>
      <div className="absolute bottom-[-20%] left-[-10%] w-[1000px] h-[1000px] bg-blue-600/10 rounded-full blur-[180px] pointer-events-none"></div>

      {/* TOP NAVIGATION BAR (Only visible when connected) */}
      {isConnected && (
        <nav className="fixed top-0 left-0 right-0 z-[100] px-4 py-3 lg:px-8 lg:py-5 animate-in slide-in-from-top-full duration-500">
          <div className="max-w-7xl mx-auto glass rounded-2xl lg:rounded-[2rem] border border-white/5 p-2 flex items-center justify-between shadow-2xl">
            <button 
              onClick={handleDisconnect}
              className="flex items-center gap-3 px-4 py-2 rounded-xl lg:rounded-2xl hover:bg-white/5 transition-all group active:scale-90"
              title="Return to Home"
            >
              <div className="bg-violet-500/10 p-2 rounded-lg group-hover:bg-violet-500/20 transition-colors">
                <svg className="w-5 h-5 text-violet-400 group-hover:text-white transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
                </svg>
              </div>
              <span className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-400 group-hover:text-white">Exit Link</span>
            </button>

            <div className="flex items-center gap-4 pr-3">
              <div className="hidden sm:flex flex-col items-end gap-0.5">
                <span className="text-[9px] font-black uppercase tracking-widest text-violet-400 leading-none">Telemetry_Active</span>
                <span className="text-[7px] font-mono text-slate-500 uppercase tracking-tighter">Baud: 9600</span>
              </div>
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.9)]"></div>
            </div>
          </div>
        </nav>
      )}

      <main className={`w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 relative z-10 ${isConnected ? 'mt-20 lg:mt-24' : 'my-auto'}`}>
        
        {/* PANEL 1: COMMAND DECK */}
        <div className={`lg:col-span-5 flex flex-col gap-6 ${!isConnected ? 'lg:col-start-4 lg:col-span-6' : ''}`}>
          <div className="glass rounded-[3.5rem] p-8 lg:p-12 flex flex-col items-center gap-8 cyber-border min-h-[580px] shadow-2xl transition-all">
            <header className="w-full flex flex-col items-center gap-6">
              <div className="relative group">
                <div className="absolute inset-0 bg-violet-500/30 rounded-full blur-2xl group-hover:bg-violet-400/50 transition-all"></div>
                <div className="relative bg-gradient-to-br from-slate-900 to-indigo-950 p-6 lg:p-7 rounded-[2.5rem] border border-violet-500/40 shadow-xl">
                  <svg className="w-14 h-14 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
              </div>
              <div className="text-center space-y-1">
                <h1 className="text-5xl lg:text-6xl font-black text-white tracking-tighter text-glow italic">ROBOCRAWL</h1>
                <p className="text-[10px] text-violet-400 font-black tracking-[0.5em] uppercase opacity-70">Droid Command Interface</p>
              </div>
              <StatusIndicator connected={isConnected} />
              {isVirtual && isConnected && (
                <div className="px-4 py-1.5 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[9px] font-black uppercase tracking-widest rounded-full animate-pulse">
                  Simulation_Link_Active
                </div>
              )}
            </header>

            {!isConnected ? (
              <div className="flex-1 w-full flex flex-col justify-center gap-8 px-4 animate-in fade-in slide-in-from-bottom-12 duration-1000">
                <div className="text-center space-y-5">
                  <p className="text-slate-400 text-sm leading-relaxed max-w-xs mx-auto">
                    {browserSupportsSerial 
                      ? "Establish a direct serial link via USB-OTG or neural simulator to begin motor control."
                      : "Web Serial is restricted. Neural Simulator mode is recommended for testing."}
                  </p>
                  
                  {(!browserSupportsSerial || error) && (
                    <button 
                      onClick={() => handleConnect(true)}
                      className="text-[11px] text-violet-400 hover:text-white bg-violet-500/10 hover:bg-violet-500/30 px-8 py-3.5 rounded-2xl transition-all font-black tracking-widest border border-violet-500/20 uppercase"
                    >
                      Start Neural Simulator
                    </button>
                  )}
                </div>

                <button 
                  onClick={() => handleConnect(false)}
                  disabled={isConnecting}
                  className="w-full group relative py-7 rounded-[2rem] overflow-hidden transition-all active:scale-95 disabled:opacity-50 shadow-2xl"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-violet-600 via-indigo-600 to-fuchsia-600 animate-drift"></div>
                  <span className="relative text-white font-black text-xl tracking-[0.2em] flex items-center justify-center gap-4">
                    {isConnecting ? "LINKING..." : "INITIATE CONNECT"}
                  </span>
                </button>
                
                {error && (
                  <div className="bg-rose-500/10 border border-rose-500/30 p-4 rounded-2xl text-rose-400 text-[10px] uppercase font-black tracking-widest text-center leading-relaxed">
                    {error}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex-1 w-full flex flex-col gap-8 animate-in fade-in zoom-in-95 duration-500">
                <div className="grid grid-cols-1 gap-6 w-full">
                  <button 
                    onPointerDown={() => sendAction('f', MotorState.FORWARD)}
                    onPointerUp={() => sendAction('s', MotorState.STOPPED)}
                    onPointerLeave={() => motorState === MotorState.FORWARD && sendAction('s', MotorState.STOPPED)}
                    className={`h-48 rounded-[3.5rem] border-2 transition-all duration-75 flex flex-col items-center justify-center gap-4 ${motorState === MotorState.FORWARD ? 'bg-emerald-500 border-emerald-300 scale-[0.97] shadow-[0_0_60px_rgba(16,185,129,0.5)]' : 'bg-slate-900/80 border-emerald-500/20 hover:border-emerald-500/50 shadow-xl'}`}
                  >
                    <svg className={`w-16 h-16 ${motorState === MotorState.FORWARD ? 'text-white' : 'text-emerald-500'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 15l7-7 7 7" />
                    </svg>
                    <span className={`text-sm font-black tracking-[0.6em] ${motorState === MotorState.FORWARD ? 'text-white' : 'text-emerald-500/60'}`}>FORWARD</span>
                  </button>

                  <button 
                    onPointerDown={() => sendAction('b', MotorState.BACKWARD)}
                    onPointerUp={() => sendAction('s', MotorState.STOPPED)}
                    onPointerLeave={() => motorState === MotorState.BACKWARD && sendAction('s', MotorState.STOPPED)}
                    className={`h-48 rounded-[3.5rem] border-2 transition-all duration-75 flex flex-col items-center justify-center gap-4 ${motorState === MotorState.BACKWARD ? 'bg-rose-500 border-rose-300 scale-[0.97] shadow-[0_0_60px_rgba(244,63,94,0.5)]' : 'bg-slate-900/80 border-rose-500/20 hover:border-rose-500/50 shadow-xl'}`}
                  >
                    <svg className={`w-16 h-16 ${motorState === MotorState.BACKWARD ? 'text-white' : 'text-rose-500'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
                    </svg>
                    <span className={`text-sm font-black tracking-[0.6em] ${motorState === MotorState.BACKWARD ? 'text-white' : 'text-rose-500/60'}`}>BACKWARD</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* PANEL 2: TELEMETRY LOGS (Visible only when connected) */}
        {isConnected && (
          <div className="lg:col-span-7 flex flex-col h-full animate-in fade-in slide-in-from-right-8 duration-700">
            <div className="glass rounded-[3.5rem] p-8 lg:p-10 border border-slate-700/50 flex flex-col gap-6 shadow-2xl h-full min-h-[580px]">
              <div className="flex items-center justify-between border-b border-white/5 pb-5">
                <div className="flex flex-col gap-1">
                  <span className="text-[11px] font-black text-violet-400 uppercase tracking-widest flex items-center gap-2">
                    <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
                    Command Telemetry
                  </span>
                  <p className="text-[9px] text-slate-500 font-medium uppercase tracking-tighter">Monitoring Real-time Link Traffic</p>
                </div>
                <button 
                  onClick={() => setLogs([])}
                  className="text-[9px] font-black text-slate-600 hover:text-rose-400 transition-colors uppercase tracking-widest"
                >
                  Purge Buffer
                </button>
              </div>

              <div 
                ref={scrollRef}
                className="flex-1 overflow-y-auto font-mono text-[12px] space-y-2 custom-scrollbar pr-4"
              >
                {logs.length === 0 && (
                  <div className="h-full flex items-center justify-center text-center opacity-30 select-none">
                    <p className="font-mono text-[11px] uppercase tracking-widest italic animate-pulse">Awaiting first command broadcast...</p>
                  </div>
                )}
                {logs.map(log => (
                  <div key={log.id} className="flex gap-4 group opacity-85 hover:opacity-100 transition-opacity border-b border-white/5 py-1">
                    <span className="text-slate-600 shrink-0 select-none text-[10px]">[{log.timestamp}]</span>
                    <span className={`
                      ${log.type === 'OUT' ? 'text-emerald-400 font-bold' : ''}
                      ${log.type === 'ERR' ? 'text-rose-400' : ''}
                      ${log.type === 'INFO' ? 'text-indigo-300' : ''}
                    `}>
                      {log.message}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-white/5">
                <div className="flex items-center justify-between">
                  <span className="text-[8px] text-slate-600 uppercase font-black tracking-[0.2em]">Buffer_Status: Nominal</span>
                  <span className="text-[8px] text-slate-600 uppercase font-black tracking-[0.2em]">{logs.length} / 100 Packets</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="mt-auto py-8 flex flex-col items-center gap-3 opacity-30 pointer-events-none">
        <div className="h-px w-32 bg-gradient-to-r from-transparent via-violet-500 to-transparent"></div>
        <p className="text-[10px] font-black uppercase tracking-[0.8em] text-violet-300">
          Terminal Status :: Nominal Operation
        </p>
      </footer>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(139, 92, 246, 0.15);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(139, 92, 246, 0.3);
        }
      `}</style>
    </div>
  );
};

export default App;
