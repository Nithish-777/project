
import React, { useEffect, useState } from 'react';
import { Download, BarChart2, PieChart as PieChartIcon, TrendingUp } from 'lucide-react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip, 
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts';
import { DB } from '../services/db';
import { EventDoc, AttendeeDoc } from '../types';

const Reports: React.FC = () => {
  const [eventData, setEventData] = useState<any[]>([]);
  const [totalRevenue, setTotalRevenue] = useState(0);

  useEffect(() => {
    const events = DB.getEvents();
    const attendees = DB.getAttendees();

    let revenue = 0;
    const data = events.map(event => {
      const attendeeCount = attendees.filter(a => a.event === event.name).length;
      const eventRevenue = attendeeCount * event.ticketPrice;
      revenue += eventRevenue;

      return {
        name: event.title,
        revenue: eventRevenue,
        attendees: attendeeCount,
        available: event.capacity - attendeeCount,
        occupancy: Math.round((attendeeCount / event.capacity) * 100)
      };
    });

    setEventData(data);
    setTotalRevenue(revenue);
  }, []);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

  return (
    <div className="space-y-8">
      {/* Header Stat */}
      <div className="bg-white border border-gray-200 rounded-xl p-8 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <h2 className="text-gray-500 font-medium mb-1">Cumulative Platform Revenue</h2>
          <p className="text-4xl font-black text-gray-900">${totalRevenue.toLocaleString()}</p>
        </div>
        <div className="flex gap-4">
          <button className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors font-medium">
            <Download size={18} /> Export PDF Report
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Revenue Distribution */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex items-center gap-2 mb-6">
            <PieChartIcon className="text-blue-600" size={20} />
            <h3 className="text-lg font-bold text-gray-900">Revenue Distribution</h3>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={eventData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="revenue"
                >
                  {eventData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Occupancy Rate */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex items-center gap-2 mb-6">
            <TrendingUp className="text-green-600" size={20} />
            <h3 className="text-lg font-bold text-gray-900">Occupancy Rate (%)</h3>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={eventData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} />
                <YAxis dataKey="name" type="category" width={100} />
                <Tooltip />
                <Bar dataKey="occupancy" fill="#3b82f6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Detailed Table */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
          <BarChart2 className="text-gray-400" size={18} />
          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest">Event Performance Metrics</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Event</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Tickets Sold</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Revenue</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Remaining</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {eventData.map((row) => (
                <tr key={row.name} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-gray-900">{row.name}</td>
                  <td className="px-6 py-4 text-sm text-gray-600 font-mono">{row.attendees}</td>
                  <td className="px-6 py-4 text-sm font-bold text-green-600">${row.revenue}</td>
                  <td className="px-6 py-4 text-sm text-gray-600 font-mono">{row.available}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-widest ${
                      row.occupancy > 90 ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'
                    }`}>
                      {row.occupancy > 90 ? 'Almost Full' : 'Available'}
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

export default Reports;
