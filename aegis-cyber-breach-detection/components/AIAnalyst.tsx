
import React, { useState } from 'react';
import { NetworkLog, ThreatLevel } from '../types';
import { GoogleGenAI } from '@google/genai';

interface AIAnalystProps {
  logs: NetworkLog[];
  isBackendDown?: boolean;
}

const AIAnalyst: React.FC<AIAnalystProps> = ({ logs, isBackendDown }) => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Default to direct if App.tsx says backend is down
  const [useDirectClient, setUseDirectClient] = useState(isBackendDown);

  const performAnalysis = async () => {
    setIsAnalyzing(true);
    setError(null);
    
    // Select high-value logs for analysis
    const anomalousLogs = logs.filter(l => l.ml.isAnomaly || l.threatLevel === ThreatLevel.CRITICAL || l.threatLevel === ThreatLevel.HIGH);
    const targetLogs = anomalousLogs.length > 0 ? anomalousLogs : logs;
    
    const logDataStr = targetLogs.slice(0, 15).map(l => 
      `[${l.timestamp}] SRC:${l.sourceIp} PROT:${l.protocol} SVC:${l.service} FLAG:${l.flag} ANOMALY:${l.ml.anomalyScore.toFixed(3)} CONFIDENCE:${(l.ml.modelConfidence * 100).toFixed(1)}% TYPE:${l.classification}`
    ).join('\n');

    const prompt = `
      You are an Advanced SOC Tier 3 Analyst. Analyze these logs extracted from Aegis Real-time ML engine.
      
      Detection Engine Data:
      ${logDataStr}

      Instructions:
      1. Identify coordinated attacks (e.g. S0 flags indicating port sweeps).
      2. Interpret high anomaly scores (>0.8) as potential Zero-Day threats.
      3. Provide a specific mitigation plan (CIDR blocks to null-route, service rate-limiting).
      4. Output as a professional Markdown report.
    `;

    // Try Backend first unless we already know it's down or we've switched to direct
    if (!useDirectClient && !isBackendDown) {
      try {
        const response = await fetch('http://localhost:8000/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ logDataStr }),
          // Short timeout
          signal: AbortSignal.timeout(3000)
        });

        if (response.ok) {
          const data = await response.json();
          setAnalysis(data.text);
          setIsAnalyzing(false);
          return;
        }
        throw new Error("Backend offline");
      } catch (err) {
        setUseDirectClient(true);
      }
    }

    // Fallback: Direct Client-Side Gemini Call
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });

      if (!response.text) throw new Error('AI engine returned empty response.');
      setAnalysis(response.text);
    } catch (err: any) {
      console.error('Gemini error:', err);
      setError('Aegis Intel Cloud unreachable. Please verify network connectivity or API configuration.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
            <svg className="w-64 h-64 text-emerald-500" fill="currentColor" viewBox="0 0 20 20">
                <path d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM15.657 5.757a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zM5.05 6.464A1 1 0 106.464 5.05l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM5 10a1 1 0 01-1 1H3a1 1 0 110-2h1a1 1 0 011 1zM8 16v-1a1 1 0 112 0v1a1 1 0 11-2 0zM13 16v-1a1 1 0 112 0v1a1 1 0 11-2 0zM14.95 14.95a1 1 0 010-1.414l.707-.707a1 1 0 011.414 1.414l-.707.707a1 1 0 01-1.414 0zM6.464 14.95a1 1 0 01-1.414 0l-.707-.707a1 1 0 011.414-1.414l.707.707a1 1 0 010 1.414z" />
            </svg>
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-emerald-500/20 rounded-lg text-emerald-400">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            </div>
            <h2 className="text-2xl font-bold text-slate-100">Cyber Intelligence Core</h2>
          </div>
          <p className="text-slate-400 mb-8 max-w-lg">
            {useDirectClient || isBackendDown 
              ? 'Status: Connected to Intel Cloud via Direct Gemini Link. Simulation Mode active.' 
              : 'Status: Synced with local backend and global threat intelligence.'}
          </p>
          
          <button 
            onClick={performAnalysis}
            disabled={isAnalyzing || logs.length === 0}
            className={`flex items-center gap-3 px-8 py-4 rounded-xl font-bold transition-all shadow-xl ${
              isAnalyzing || logs.length === 0
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-500/40 active:scale-95'
            }`}
          >
            {isAnalyzing ? (
              <>
                <svg className="animate-spin h-5 w-5 mr-3 text-white" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Synthesizing...
              </>
            ) : 'Generate Forensic Report'}
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-rose-500/10 border border-rose-500/20 p-4 rounded-2xl text-rose-400 text-sm flex items-center gap-3">
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>
          {error}
        </div>
      )}

      {analysis && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 animate-in fade-in slide-in-from-bottom-4 duration-700 shadow-2xl">
          <div className="prose prose-invert max-w-none text-slate-300 leading-relaxed">
            {analysis.split('\n').map((line, i) => {
              if (line.startsWith('# ')) return <h1 key={i} className="text-2xl font-bold text-slate-100 mt-8 mb-4 border-l-4 border-emerald-500 pl-4">{line.replace('# ', '')}</h1>;
              if (line.startsWith('## ')) return <h2 key={i} className="text-xl font-bold text-slate-100 mt-6 mb-3 border-b border-slate-800 pb-2">{line.replace('## ', '')}</h2>;
              if (line.trim().startsWith('- ')) return <li key={i} className="ml-4 mb-2 list-none border-l border-emerald-500/30 pl-4">{line.replace('- ', '')}</li>;
              return <p key={i} className="mb-4">{line}</p>;
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default AIAnalyst;
