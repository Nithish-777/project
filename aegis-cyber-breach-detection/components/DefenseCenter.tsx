
import React from 'react';
import { NetworkLog } from '../types';

interface DefenseCenterProps {
  idsActive: boolean;
  setIdsActive: (active: boolean) => void;
  ipsActive: boolean;
  setIpsActive: (active: boolean) => void;
  blockThreshold: number;
  setBlockThreshold: (val: number) => void;
  blockedIps: Set<string>;
  unblockIp: (ip: string) => void;
  logs: NetworkLog[];
}

const DefenseCenter: React.FC<DefenseCenterProps> = ({
  idsActive, setIdsActive,
  ipsActive, setIpsActive,
  blockThreshold, setBlockThreshold,
  blockedIps, unblockIp,
  logs
}) => {
  const recentBlockedLogs = logs.filter(l => l.isBlocked).slice(0, 10);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <header className="mb-8">
        <h2 className="text-2xl font-black text-slate-100 tracking-tight">DEFENSE CENTER</h2>
        <p className="text-slate-400 text-sm">Orchestrate automated Intrusion Detection (IDS) and Prevention (IPS) services.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Module Controls */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-6 flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
            Core Protection Modules
          </h3>

          <div className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-slate-800/40 rounded-2xl border border-slate-700/50">
              <div>
                <h4 className="font-bold text-slate-200">Intrusion Detection (IDS)</h4>
                <p className="text-[11px] text-slate-500">Real-time anomaly flagging & tagging</p>
              </div>
              <button 
                onClick={() => setIdsActive(!idsActive)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${idsActive ? 'bg-emerald-600' : 'bg-slate-700'}`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${idsActive ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>

            <div className="flex items-center justify-between p-4 bg-slate-800/40 rounded-2xl border border-slate-700/50">
              <div>
                <h4 className="font-bold text-slate-200">Intrusion Prevention (IPS)</h4>
                <p className="text-[11px] text-slate-500">Automated packet dropping & IP null-routing</p>
              </div>
              <button 
                onClick={() => setIpsActive(!ipsActive)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${ipsActive ? 'bg-rose-600' : 'bg-slate-700'}`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${ipsActive ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>

            <div className="p-4 bg-slate-800/40 rounded-2xl border border-slate-700/50">
              <div className="flex justify-between items-center mb-3">
                <h4 className="font-bold text-slate-200">Prevention Sensitivity</h4>
                <span className="text-xs font-mono text-emerald-400 font-bold">{blockThreshold}% RISK</span>
              </div>
              <input 
                type="range" 
                min="50" max="95" step="5"
                value={blockThreshold}
                onChange={(e) => setBlockThreshold(parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
              <div className="flex justify-between text-[10px] text-slate-500 mt-2 font-mono">
                <span>CONSERVATIVE</span>
                <span>AGGRESSIVE</span>
              </div>
            </div>
          </div>
        </div>

        {/* Quarantine Stats */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
           <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-6 flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-rose-500"></div>
            Quarantine Engine
          </h3>
          
          <div className="grid grid-cols-2 gap-4 mb-6">
             <div className="bg-slate-800/40 p-4 rounded-2xl border border-slate-700/50">
                <p className="text-[10px] font-bold text-slate-500 uppercase">Blocked IPs</p>
                <p className="text-2xl font-mono font-bold text-rose-400">{blockedIps.size}</p>
             </div>
             <div className="bg-slate-800/40 p-4 rounded-2xl border border-slate-700/50">
                <p className="text-[10px] font-bold text-slate-500 uppercase">Prevention Rate</p>
                <p className="text-2xl font-mono font-bold text-emerald-400">94.2%</p>
             </div>
          </div>

          <div className="space-y-2 max-h-[220px] overflow-y-auto pr-2 custom-scrollbar">
            {Array.from(blockedIps).length === 0 ? (
              <div className="text-center py-8 text-slate-600 italic text-sm">No active IP blocks</div>
            ) : (
              Array.from(blockedIps).map(ip => (
                <div key={ip} className="flex items-center justify-between p-3 bg-slate-800/20 rounded-xl border border-rose-500/10 group">
                  <span className="font-mono text-sm text-slate-300">{ip}</span>
                  <button 
                    onClick={() => unblockIp(ip)}
                    className="text-[10px] font-bold text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity bg-rose-500/10 px-2 py-1 rounded"
                  >
                    UNBLOCK
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Mitigation Log */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
        <div className="p-6 border-b border-slate-800 flex justify-between items-center">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Active Mitigation Log</h3>
          <span className="text-[10px] bg-emerald-500/10 text-emerald-500 px-2 py-1 rounded-full font-bold">LIVE STREAM</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[10px] font-bold text-slate-500 uppercase tracking-widest bg-slate-800/30">
                <th className="px-6 py-4">Trace ID</th>
                <th className="px-6 py-4">Origin IP</th>
                <th className="px-6 py-4">Classification</th>
                <th className="px-6 py-4">Risk</th>
                <th className="px-6 py-4">Defense Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {recentBlockedLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-800/20 transition-colors group">
                  <td className="px-6 py-4 font-mono text-xs text-slate-500">{log.id}</td>
                  <td className="px-6 py-4 font-mono text-sm text-slate-200">{log.sourceIp}</td>
                  <td className="px-6 py-4 text-xs">
                    <span className="bg-slate-800 px-2 py-1 rounded text-slate-400">{log.classification}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-mono text-rose-400 font-bold">{log.riskScore}%</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="flex items-center gap-2 text-[10px] font-black uppercase text-rose-500 bg-rose-500/10 w-fit px-2 py-1 rounded">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                      Dropped
                    </span>
                  </td>
                </tr>
              ))}
              {recentBlockedLogs.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-600 text-sm italic">
                    Monitoring for suspicious traffic to block...
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DefenseCenter;
