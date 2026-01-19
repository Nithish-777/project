
import React, { useEffect, useState } from 'react';
import { Calendar, Users, DollarSign, Ticket } from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { DB } from '../services/db';
import { GoogleGenAI } from "@google/genai";

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState({
    totalEvents: 0,
    totalAttendees: 0,
    totalRevenue: 0,
    ticketsSold: 0
  });
  const [chartData, setChartData] = useState<any[]>([]);
  const [aiInsight, setAiInsight] = useState<string>('');
  const [loadingAi, setLoadingAi] = useState(false);

  useEffect(() => {
    const events = DB.getEvents();
    const attendees = DB.getAttendees();
    
    const revenue = events.reduce((acc, event) => {
      const attendeeCount = attendees.filter(a => a.event === event.name).length;
      return acc + (attendeeCount * event.ticketPrice);
    }, 0);

    setStats({
      totalEvents: events.length,
      totalAttendees: attendees.length,
      totalRevenue: revenue,
      ticketsSold: attendees.length
    });

    const data = events.map(e => ({
      name: e.title,
      attendees: attendees.filter(a => a.event === e.name).length,
      capacity: e.capacity
    }));
    setChartData(data);
    
    generateAiInsight(events, attendees, revenue);
  }, []);

  const generateAiInsight = async (events: any[], attendees: any[], revenue: number) => {
    if (!process.env.API_KEY) return;
    setLoadingAi(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Act as a senior event business analyst. Given these metrics:
      - Total Events: ${events.length}
      - Total Attendees: ${attendees.length}
      - Total Revenue: $${revenue}
      - Events: ${events.map(e => e.title).join(', ')}
      
      Provide a concise 2-sentence summary of the business health and one recommendation for next month.`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });
      setAiInsight(response.text || 'Insight unavailable.');
    } catch (error) {
      console.error("AI Insight failed", error);
    } finally {
      setLoadingAi(false);
    }
  };

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Events', value: stats.totalEvents, icon: Calendar, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Total Attendees', value: stats.totalAttendees, icon: Users, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'Total Revenue', value: `$${stats.totalRevenue.toLocaleString()}`, icon: DollarSign, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Tickets Sold', value: stats.ticketsSold, icon: Ticket, color: 'text-purple-600', bg: 'bg-purple-50' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4">
            <div className={`p-3 rounded-lg ${stat.bg} ${stat.color}`}>
              <stat.icon size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">{stat.label}</p>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Insight Section */}
      <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl p-6 text-white shadow-lg">
        <div className="flex items-center gap-3 mb-3">
          <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
            <BarChart3Icon size={20} className="text-white" />
          </div>
          <h2 className="text-lg font-semibold">AI Business Insight</h2>
        </div>
        {loadingAi ? (
          <div className="animate-pulse space-y-2">
            <div className="h-4 bg-white/20 rounded w-3/4"></div>
            <div className="h-4 bg-white/20 rounded w-1/2"></div>
          </div>
        ) : (
          <p className="text-blue-50 leading-relaxed font-medium">
            {aiInsight || "Add your Gemini API key to see automated business insights."}
          </p>
        )}
      </div>

      {/* Chart Section */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Attendance vs Capacity</h3>
        <div className="h-[350px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip 
                cursor={{fill: '#f3f4f6'}}
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
              <Bar dataKey="attendees" radius={[4, 4, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
              <Bar dataKey="capacity" fill="#e5e7eb" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

// Helper Icon for local usage
const BarChart3Icon = ({ size, className }: { size: number, className?: string }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></svg>
);

export default Dashboard;
