
import React, { useState } from 'react';
import { Upload, FileText, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { DB } from '../services/db';

const Import: React.FC = () => {
  const [csvData, setCsvData] = useState('');
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [logs, setLogs] = useState<string[]>([]);

  const handleImport = () => {
    if (!csvData.trim()) {
      setStatus('error');
      setMessage("Please provide CSV data.");
      return;
    }

    const lines = csvData.trim().split('\n');
    const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
    
    // Validate headers
    const required = ['title', 'description', 'date', 'location', 'capacity'];
    const missing = required.filter(h => !headers.includes(h));
    
    if (missing.length > 0) {
      setStatus('error');
      setMessage(`Missing columns: ${missing.join(', ')}`);
      return;
    }

    const newLogs: string[] = [];
    let count = 0;

    try {
      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map(v => v.trim());
        if (values.length < headers.length) continue;

        const row: any = {};
        headers.forEach((h, idx) => {
          row[h] = values[idx];
        });

        DB.addEvent({
          title: row.title,
          description: row.description,
          date: row.date,
          location: row.location,
          capacity: parseInt(row.capacity) || 10,
          ticketPrice: parseInt(row.price) || 0 // price optional in CSV
        });
        
        count++;
        newLogs.push(`Successfully imported event: ${row.title}`);
      }

      setStatus('success');
      setMessage(`Import complete! ${count} events added.`);
      setLogs(newLogs);
      setCsvData('');
    } catch (e: any) {
      setStatus('error');
      setMessage(`Import failed: ${e.message}`);
    }
  };

  const sampleCsv = `title,description,date,location,capacity,price
Web Dev Meetup,Learn the latest in React and Next.js,2024-12-10,Bangalore,50,20
Startup Pitch Night,Founders meet investors,2025-01-15,Pune,100,50
Design Thinking Workshop,Creative problem solving,2025-02-05,Remote,200,0`;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-blue-50 p-2 rounded-lg text-blue-600">
            <Upload size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Import Events via CSV</h2>
            <p className="text-sm text-gray-500">Paste your CSV content below to bulk-create events.</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-end">
            <label className="block text-sm font-semibold text-gray-700">CSV Data</label>
            <button 
              onClick={() => setCsvData(sampleCsv)}
              className="text-xs font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <FileText size={12} /> Load Sample Template
            </button>
          </div>
          
          <textarea
            value={csvData}
            onChange={(e) => setCsvData(e.target.value)}
            placeholder="Paste CSV rows here..."
            className="w-full h-64 p-4 border border-gray-200 rounded-lg font-mono text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none"
          />

          <div className="bg-gray-50 p-4 rounded-lg border border-gray-100 mb-6">
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Instructions</h4>
            <ul className="text-xs text-gray-600 space-y-1 list-disc list-inside">
              <li>First row must contain headers: <code className="bg-gray-200 px-1 rounded">title, description, date, location, capacity</code></li>
              <li>Date format should be <code className="bg-gray-200 px-1 rounded">YYYY-MM-DD</code></li>
              <li>Values should be separated by commas</li>
            </ul>
          </div>

          <button
            onClick={handleImport}
            className="w-full py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 shadow-md"
          >
            <RefreshCw size={18} />
            Run Import Process
          </button>
        </div>
      </div>

      {(status === 'success' || status === 'error') && (
        <div className={`p-4 rounded-xl border flex items-start gap-3 ${
          status === 'success' ? 'bg-green-50 border-green-100 text-green-800' : 'bg-red-50 border-red-100 text-red-800'
        }`}>
          {status === 'success' ? <CheckCircle2 className="mt-0.5" /> : <AlertCircle className="mt-0.5" />}
          <div>
            <p className="font-bold">{status === 'success' ? 'Import Successful' : 'Import Error'}</p>
            <p className="text-sm opacity-90">{message}</p>
          </div>
        </div>
      )}

      {logs.length > 0 && (
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            Process Logs
          </h3>
          <div className="max-h-60 overflow-y-auto space-y-2">
            {logs.map((log, i) => (
              <div key={i} className="text-xs text-gray-600 border-l-2 border-gray-100 pl-3 py-1">
                {log}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Import;
