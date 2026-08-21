
import React, { useState } from 'react';
import { NetworkLog, ThreatLevel } from '../types';

interface LiveLogsProps {
  logs: NetworkLog[];
}

const LiveLogs: React.FC<LiveLogsProps> = ({ logs }) => {
  const [filter, setFilter] = useState('');
  
  const filteredLogs = logs.filter(l => 
    l.sourceIp.includes(filter) || 
    l.destIp.includes(filter) || 
    l.classification.toLowerCase().includes(filter.toLowerCase())
  );

  const getThreatBadge = (level: ThreatLevel) => {
    switch (level) {
      case ThreatLevel.CRITICAL: return 'bg-rose-500/10 text-rose-500 border-rose-500/20';
      case ThreatLevel.HIGH: return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
      case ThreatLevel.MEDIUM: return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      default: return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
    }
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-4 rounded-2xl shadow-lg">
        <div className="relative flex-1 max-w-md">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg className="h-5 w-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </span>
          <input
            type="text"
            placeholder="Search IPs, Threats, Protocols..."
            className="block w-full pl-10 pr-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all text-sm"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
            <div className="px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-[10px] font-bold text-slate-400 flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-rose-500"></div>
                BLOCKING ACTIVE
            </div>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left whitespace-nowrap">
            <thead>
              <tr className="text-[10px] font-bold text-slate-500 uppercase tracking-widest bg-slate-800/50">
                <th className="px-6 py-4 text-center">Action</th>
                <th className="px-6 py-4">Timestamp</th>
                <th className="px-6 py-4">Threat</th>
                <th className="px-6 py-4">Source/Dest</th>
                <th className="px-6 py-4">Svc/Flag</th>
                <th className="px-6 py-4">Anomaly</th>
                <th className="px-6 py-4">Classification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredLogs.map((log) => (
                <tr key={log.id} className={`hover:bg-slate-800/30 group transition-colors ${log.isBlocked ? 'bg-rose-500/5' : ''}`}>
                  <td className="px-6 py-4 text-center">
                    {log.isBlocked ? (
                        <div className="flex justify-center" title="IPS Prevented This Traffic">
                            <svg className="w-4 h-4 text-rose-500" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M13.477 3.03a.75.75 0 01.456.696v12.548a.75.75 0 01-1.28.53L8.337 12.5H6.25a2.25 2.25 0 01-2.25-2.25v-1.5a2.25 2.25 0 012.25-2.25h2.087l4.316-4.305a.75.75 0 01.824-.165zM6 8.25a.75.75 0 00-.75.75v1.5a.75.75 0 00.75.75h2.25a.75.75 0 01.53.22l3.72 3.72V4.81l-3.72 3.72a.75.75 0 01-.53.22H6z" clipRule="evenodd" />
                            </svg>
                        </div>
                    ) : (
                        <div className="flex justify-center" title="Traffic Permitted">
                            <svg className="w-4 h-4 text-emerald-500/40" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                        </div>
                    )}
                  </td>
                  <td className="px-6 py-4 font-mono text-[11px] text-slate-500">{log.timestamp}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getThreatBadge(log.threatLevel)}`}>
                      {log.threatLevel}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col text-[13px]">
                      <span className={`font-mono ${log.isBlocked ? 'text-rose-300' : 'text-slate-200'}`}>{log.sourceIp}</span>
                      <span className="font-mono text-slate-500">→ {log.destIp}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                        <span className="text-[11px] text-slate-400 font-bold uppercase">{log.service}</span>
                        <span className={`text-[10px] font-mono px-1 rounded ${log.flag === 'SF' ? 'text-emerald-500 bg-emerald-500/10' : 'text-rose-400 bg-rose-400/10'}`}>{log.flag}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-16 bg-slate-800 h-1 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${log.ml.anomalyScore > 0.7 ? 'bg-rose-500' : 'bg-slate-500'}`}
                          style={{ width: `${log.ml.anomalyScore * 100}%` }}
                        ></div>
                      </div>
                      <span className={`font-mono text-[11px] ${log.ml.isAnomaly ? 'text-rose-400 font-bold' : 'text-slate-500'}`}>
                        {(log.ml.anomalyScore).toFixed(3)}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-sm ${log.classification !== 'Normal' ? 'text-rose-300 font-medium' : 'text-slate-500'}`}>
                        {log.classification}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default LiveLogs;
