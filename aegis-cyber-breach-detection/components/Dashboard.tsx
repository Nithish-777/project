
import React from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell
} from 'recharts';
import { NetworkLog, ThreatLevel, ThreatSummary } from '../types';

interface DashboardProps {
  logs: NetworkLog[];
}

const Dashboard: React.FC<DashboardProps> = ({ logs }) => {
  // 1. Calculate Threat Summary Metrics
  const calculateThreatSummary = (): ThreatSummary => {
    const recent = logs.slice(0, 50); // Analyze the most recent window
    if (recent.length === 0) {
      return { ddosProbability: 0, bruteForceProbability: 0, exfiltrationProbability: 0, totalAnomalies: 0, activeThreats: 0 };
    }

    const ddosLogs = recent.filter(l => l.classification === 'DDoS').length;
    const bruteLogs = recent.filter(l => ['R2L', 'SQL Injection', 'Brute Force'].includes(l.classification)).length;
    const exfilLogs = recent.filter(l => l.ml.isAnomaly && l.packetSize > 1000).length;

    return {
      ddosProbability: Math.min((ddosLogs / 10) * 100, 100),
      bruteForceProbability: Math.min((bruteLogs / 5) * 100, 100),
      exfiltrationProbability: Math.min((exfilLogs / 3) * 100, 100),
      totalAnomalies: logs.filter(l => l.ml.isAnomaly).length,
      activeThreats: logs.filter(l => l.threatLevel === ThreatLevel.CRITICAL || l.threatLevel === ThreatLevel.HIGH).length
    };
  };

  const summary = calculateThreatSummary();

  // 2. Prepare Chart Data
  const riskTimeline = logs.slice().reverse().map((log) => ({
    time: log.timestamp,
    score: log.riskScore,
    packet: log.packetSize / 10
  }));

  const threatDistribution = [
    { name: 'Low', value: logs.filter(l => l.threatLevel === ThreatLevel.LOW).length },
    { name: 'Medium', value: logs.filter(l => l.threatLevel === ThreatLevel.MEDIUM).length },
    { name: 'High', value: logs.filter(l => l.threatLevel === ThreatLevel.HIGH).length },
    { name: 'Critical', value: logs.filter(l => l.threatLevel === ThreatLevel.CRITICAL).length },
  ];

  const COLORS = ['#10b981', '#f59e0b', '#f43f5e', '#881337'];

  const stats = logs.length > 0 ? [
    { label: 'Ingress Volume', value: logs.length > 1000 ? `${(logs.length / 1000).toFixed(1)}k` : logs.length, trend: 'Live', color: 'emerald' },
    { label: 'Prevention Rate', value: `${((logs.filter(l => l.isBlocked).length / logs.length || 0) * 100).toFixed(1)}%`, trend: 'IPS', color: 'rose' },
    { label: 'Avg Risk Score', value: (logs.reduce((acc, l) => acc + l.riskScore, 0) / logs.length || 0).toFixed(1), trend: 'Calculated', color: 'amber' },
    { label: 'Active Links', value: Array.from(new Set(logs.map(l => l.sourceIp))).length, trend: 'Unique', color: 'sky' },
  ] : [
    { label: 'Ingress Volume', value: '0', trend: 'Offline', color: 'slate' },
    { label: 'Prevention Rate', value: '0%', trend: 'Offline', color: 'slate' },
    { label: 'Avg Risk Score', value: '0.0', trend: 'Offline', color: 'slate' },
    { label: 'Active Links', value: '0', trend: 'Offline', color: 'slate' },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      {/* Threat Posture & Attack Probabilities */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-3xl p-6 relative overflow-hidden shadow-2xl">
          <div className={`absolute top-0 right-0 w-32 h-32 blur-[80px] rounded-full ${summary.activeThreats > 0 ? 'bg-rose-500/20' : 'bg-emerald-500/10'}`}></div>
          <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4">Overall Posture</h3>
          <div className="flex items-center gap-6">
            <div className={`w-20 h-20 rounded-full border-4 flex items-center justify-center transition-all duration-1000 ${
              summary.activeThreats > 5 ? 'border-rose-500 shadow-[0_0_20px_rgba(244,63,94,0.3)]' : 
              summary.activeThreats > 0 ? 'border-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.2)]' : 'border-emerald-500'
            }`}>
              <span className={`text-xl font-black ${summary.activeThreats > 5 ? 'text-rose-400' : 'text-emerald-400'}`}>
                {summary.activeThreats > 5 ? 'WARN' : 'SEC'}
              </span>
            </div>
            <div>
              <p className="text-2xl font-black text-slate-100">{summary.activeThreats}</p>
              <p className="text-[10px] font-bold text-slate-500 uppercase">Active High-Risk Threats</p>
              <div className="mt-2 flex items-center gap-2">
                 <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
                 <span className="text-[10px] text-rose-400 font-mono font-bold uppercase">{summary.totalAnomalies} Total Anomalies</span>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
          <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-6">Attack Vector Probabilities</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { label: 'DDoS Vectors', value: summary.ddosProbability, color: 'text-sky-400', bg: 'bg-sky-500' },
              { label: 'Credential/Brute', value: summary.bruteForceProbability, color: 'text-amber-400', bg: 'bg-amber-500' },
              { label: 'Exfiltration', value: summary.exfiltrationProbability, color: 'text-rose-400', bg: 'bg-rose-500' }
            ].map((v, i) => (
              <div key={i}>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{v.label}</span>
                  <span className={`text-xs font-mono font-bold ${v.color}`}>{v.value.toFixed(1)}%</span>
                </div>
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-1000 ${v.bg}`}
                    style={{ width: `${v.value}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-sm hover:border-slate-700 transition-all group">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1 group-hover:text-slate-400 transition-colors">{stat.label}</p>
            <div className="flex items-end justify-between">
              <p className="text-2xl font-bold font-mono text-slate-100">{stat.value}</p>
              <span className={`text-[10px] font-black px-2 py-0.5 rounded-md uppercase ${
                stat.color === 'rose' ? 'text-rose-400 bg-rose-400/10' : 
                stat.color === 'emerald' ? 'text-emerald-400 bg-emerald-400/10' : 'text-slate-400 bg-slate-800'
              }`}>
                {stat.trend}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Risk Score Over Time */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 h-[400px] relative overflow-hidden shadow-xl">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6">Real-time Risk Ingress</h3>
          {logs.length === 0 ? (
            <div className="flex items-center justify-center h-full text-slate-600 italic text-sm">
              Waiting for backend trace data...
            </div>
          ) : (
            <div className="h-full w-full pb-8">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={riskTimeline}>
                  <defs>
                    <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="time" stroke="#475569" fontSize={10} tickLine={false} axisLine={false} hide={true} />
                  <YAxis stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                    itemStyle={{ color: '#10b981' }}
                  />
                  <Area type="monotone" dataKey="score" stroke="#10b981" fillOpacity={1} fill="url(#colorRisk)" strokeWidth={2} isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Threat Level Distribution */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 h-[400px] shadow-xl">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6">Threat Classification</h3>
          {logs.length === 0 ? (
            <div className="flex items-center justify-center h-full text-slate-600 italic text-sm">
              No classifications available.
            </div>
          ) : (
            <div className="h-full w-full pb-8">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={threatDistribution} layout="vertical">
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" stroke="#475569" fontSize={12} width={60} axisLine={false} tickLine={false} />
                  <Tooltip 
                     cursor={{fill: '#1e293b'}}
                     contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155' }}
                  />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                    {threatDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Top Source IPs */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
        <div className="p-6 border-b border-slate-800 flex justify-between items-center">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Active Ingress Sources</h3>
          <span className="text-[10px] font-mono text-slate-500 uppercase">Top 5 Recent Streams</span>
        </div>
        <table className="w-full text-left">
          <thead>
            <tr className="text-xs font-bold text-slate-500 uppercase tracking-widest bg-slate-800/50">
              <th className="px-6 py-4">Source IP</th>
              <th className="px-6 py-4">Traffic Type</th>
              <th className="px-6 py-4">Current Risk</th>
              <th className="px-6 py-4">System Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {logs.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-slate-600 italic text-sm">
                  Awaiting real-time telemetry stream...
                </td>
              </tr>
            ) : (
              logs.slice(0, 5).map((log) => (
                <tr key={log.id} className="hover:bg-slate-800/30 transition-colors group">
                  <td className="px-6 py-4 font-mono text-sm text-slate-300">{log.sourceIp}</td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 bg-slate-800 border border-slate-700 rounded text-[10px] font-bold text-slate-400 uppercase">{log.classification}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-24 bg-slate-800 h-1 rounded-full overflow-hidden">
                        <div 
                          className={`h-full transition-all duration-500 ${log.riskScore > 70 ? 'bg-rose-500' : log.riskScore > 40 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                          style={{ width: `${log.riskScore}%` }}
                        ></div>
                      </div>
                      <span className="text-xs font-mono text-slate-400 font-bold">{log.riskScore}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-[10px] font-black uppercase px-2 py-1 rounded-md border ${log.isBlocked ? 'text-rose-500 bg-rose-500/10 border-rose-500/20' : 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20'}`}>
                      {log.isBlocked ? 'Dropped' : 'Permitted'}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Dashboard;
