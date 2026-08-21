
import React, { useState, useEffect, useCallback, useRef } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import LiveLogs from './components/LiveLogs';
import AIAnalyst from './components/AIAnalyst';
import DefenseCenter from './components/DefenseCenter';
import { NetworkLog, ThreatLevel, Protocol } from './types';

const App: React.FC = () => {
  const [logs, setLogs] = useState<NetworkLog[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'logs' | 'ai' | 'defense'>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'offline' | 'connecting'>('connecting');
  const [dataSource, setDataSource] = useState<'LOCAL_API' | 'VIRTUAL_SIM'>('VIRTUAL_SIM');
  
  // IDS/IPS States
  const [idsActive, setIdsActive] = useState(true);
  const [ipsActive, setIpsActive] = useState(true);
  const [blockThreshold, setBlockThreshold] = useState(75);
  const [blockedIps, setBlockedIps] = useState<Set<string>>(new Set());

  const unblockIp = (ip: string) => {
    setBlockedIps(prev => {
      const next = new Set(prev);
      next.delete(ip);
      return next;
    });
  };

  const processLogThroughDefense = useCallback((log: NetworkLog) => {
    let processedLog = { ...log };
    if (ipsActive) {
      const isAlreadyBlocked = blockedIps.has(log.sourceIp);
      const exceedsThreshold = log.riskScore >= blockThreshold;
      if (isAlreadyBlocked || exceedsThreshold) {
        processedLog.isBlocked = true;
        if (exceedsThreshold && !isAlreadyBlocked) {
          setBlockedIps(prev => new Set(prev).add(log.sourceIp));
        }
      }
    }
    return processedLog;
  }, [ipsActive, blockThreshold, blockedIps]);

  const generateSimulatedLog = useCallback((): NetworkLog => {
    const isAttack = Math.random() > 0.85;
    const protocols = [Protocol.TCP, Protocol.UDP, Protocol.ICMP, Protocol.HTTPS];
    const services = ['http', 'private', 'domain_u', 'smtp', 'ftp_data', 'ssh', 'dns'];
    const classifications = ['Normal', 'SQL Injection', 'DDoS', 'Port Scan', 'U2R', 'R2L'];

    const confidence = isAttack ? 0.7 + Math.random() * 0.3 : 0.05 + Math.random() * 0.15;
    const anomalyScore = isAttack ? 0.75 + Math.random() * 0.25 : 0.05 + Math.random() * 0.3;
    const riskScore = Math.floor((confidence * 0.65 + anomalyScore * 0.35) * 100);

    let threatLevel = ThreatLevel.LOW;
    if (riskScore > 85) threatLevel = ThreatLevel.CRITICAL;
    else if (riskScore > 65) threatLevel = ThreatLevel.HIGH;
    else if (riskScore > 40) threatLevel = ThreatLevel.MEDIUM;

    const sourceIp = isAttack 
      ? `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.12.44`
      : `192.168.1.${Math.floor(Math.random() * 100 + 1)}`;

    return {
      id: `TRC-${Math.random().toString(36).toUpperCase().substr(2, 6)}`,
      timestamp: new Date().toLocaleTimeString('en-GB', { hour12: false }),
      sourceIp,
      destIp: '10.0.0.12',
      sourcePort: Math.floor(Math.random() * 65535),
      destPort: isAttack ? (Math.random() > 0.5 ? 22 : 80) : 443,
      protocol: isAttack ? Protocol.TCP : protocols[Math.floor(Math.random() * protocols.length)],
      service: services[Math.floor(Math.random() * services.length)],
      flag: isAttack ? 'S0' : 'SF',
      packetSize: Math.floor(Math.random() * 1460 + 40),
      riskScore,
      classification: isAttack ? classifications[Math.floor(Math.random() * 5) + 1] : 'Normal',
      threatLevel,
      ml: {
        isAnomaly: anomalyScore > 0.7,
        anomalyScore,
        modelConfidence: confidence,
        featureWeights: { 'src_bytes': Math.random(), 'dst_host_count': Math.random() }
      }
    };
  }, []);

  const fetchPrediction = useCallback(async () => {
    try {
      // Always try to reach the local backend first
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 800); // Aggressive timeout for snappy UI
      const response = await fetch('http://localhost:8000/predict', {
        method: 'GET',
        headers: { 'Accept': 'application/json' },
        cache: 'no-store',
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      if (response.ok) {
        const rawLog: NetworkLog = await response.json();
        const protectedLog = processLogThroughDefense(rawLog);
        setLogs(prev => [protectedLog, ...prev].slice(0, 100));
        setConnectionStatus('connected');
        setDataSource('LOCAL_API');
        return;
      }
      throw new Error('Offline');
    } catch (err) {
      // FALLBACK: If local backend is down, use simulation to keep app running
      setConnectionStatus('offline');
      setDataSource('VIRTUAL_SIM');
      const simLog = generateSimulatedLog();
      const protectedLog = processLogThroughDefense(simLog);
      setLogs(prev => [protectedLog, ...prev].slice(0, 100));
    }
  }, [processLogThroughDefense, generateSimulatedLog]);

  useEffect(() => {
    if (isPaused) return;
    const intervalId = setInterval(fetchPrediction, 2500);
    return () => clearInterval(intervalId);
  }, [isPaused, fetchPrediction]);

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden font-sans">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <main className="flex-1 flex flex-col overflow-hidden relative">
        <header className="h-16 border-b border-slate-800 bg-slate-900/80 backdrop-blur-xl flex items-center justify-between px-6 z-20">
          <div className="flex items-center gap-6">
            <h1 className="text-xl font-black tracking-tighter text-emerald-400">
              AEGIS <span className="text-slate-500 font-medium text-xs tracking-normal">THREAT DEFENSE</span>
            </h1>
            
            <div className="flex items-center gap-3">
              <div className={`flex items-center gap-2 px-3 py-1.5 border rounded-full transition-all duration-500 ${
                dataSource === 'LOCAL_API' ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-blue-500/10 border-blue-500/30'
              }`}>
                <span className={`w-2 h-2 rounded-full ${dataSource === 'LOCAL_API' ? 'bg-emerald-400 animate-pulse' : 'bg-blue-400'}`}></span>
                <span className={`text-[10px] font-bold font-mono uppercase tracking-widest ${
                  dataSource === 'LOCAL_API' ? 'text-emerald-400' : 'text-blue-400'
                }`}>
                  {dataSource === 'LOCAL_API' ? 'Live Ingress: ON' : 'Simulation Mode'}
                </span>
              </div>
              
              {connectionStatus === 'offline' && (
                <div className="hidden md:flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase animate-pulse">
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  Polling localhost:8000...
                </div>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-4">
             <button 
              onClick={() => setIsPaused(!isPaused)}
              className={`px-5 py-2 rounded-xl text-xs font-bold border transition-all ${
                isPaused ? 'bg-emerald-600 border-emerald-500 shadow-lg shadow-emerald-500/20' : 'bg-slate-800 border-slate-700 hover:border-slate-500'
              }`}
            >
              {isPaused ? 'RESUME STREAM' : 'FREEZE TRAFFIC'}
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 scroll-smooth custom-scrollbar relative">
          {activeTab === 'dashboard' && <Dashboard logs={logs} />}
          {activeTab === 'logs' && <LiveLogs logs={logs} />}
          {activeTab === 'defense' && (
            <DefenseCenter 
              idsActive={idsActive} setIdsActive={setIdsActive}
              ipsActive={ipsActive} setIpsActive={setIpsActive}
              blockThreshold={blockThreshold} setBlockThreshold={setBlockThreshold}
              blockedIps={blockedIps} unblockIp={unblockIp}
              logs={logs}
            />
          )}
          {activeTab === 'ai' && <AIAnalyst logs={logs} isBackendDown={dataSource === 'VIRTUAL_SIM'} />}
        </div>
        
        <footer className="h-8 bg-slate-900 border-t border-slate-800 flex items-center px-4 overflow-hidden">
          <div className="flex items-center gap-2 whitespace-nowrap animate-marquee">
            <span className="text-[10px] font-bold text-emerald-500 font-mono uppercase">System Pulse:</span>
            <span className="text-[10px] font-mono text-slate-400 uppercase">
              {dataSource === 'LOCAL_API' ? 'Successfully connected to Aegis Ingress Engine (v1.2.4)' : 'Awaiting local backend on port 8000. Displaying simulated telemetry.'}
            </span>
            <span className="text-slate-800">|</span>
            {logs.slice(0, 3).map(log => (
              <span key={log.id} className="text-[10px] font-mono text-slate-500 flex items-center gap-2">
                {log.timestamp} :: {log.sourceIp} :: {log.classification}
                <span className="text-slate-800">|</span>
              </span>
            ))}
          </div>
        </footer>
      </main>
      
      <style>{`
        @keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
        .animate-marquee { animation: marquee 40s linear infinite; }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #334155; border-radius: 10px; }
      `}</style>
    </div>
  );
};

export default App;
