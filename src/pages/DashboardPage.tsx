import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { AppLayout } from '../layouts/AppLayout';
import { EventStatus, EventWithVenue } from '../types';
import { getStatusColor, getStatusLabel, canApprove } from '../utils/statusHelpers';
import { AlertCircle, CheckCircle, Clock, Users } from 'lucide-react';

export function DashboardPage() {
  const { user } = useAuth();
  const [events, setEvents] = useState<EventWithVenue[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    venues: 0,
  });

  useEffect(() => {
    fetchEvents();
  }, [user?.id]);

  async function fetchEvents() {
    try {
      const response = await fetch(
        `/api/getEvents?userId=${user?.id}&role=${user?.role}`
      );
      const data = await response.json();
      if (data.success) {
        setEvents(data.events);
        updateStats(data.events);
      }
    } catch (error) {
      console.error('Failed to fetch events:', error);
    } finally {
      setLoading(false);
    }
  }

  function updateStats(eventsList: EventWithVenue[]) {
    const pendingCount = eventsList.filter((e) =>
      ['PENDING_HOD', 'PENDING_DEAN', 'PENDING_HEAD'].includes(e.status)
    ).length;
    const approvedCount = eventsList.filter((e) => e.status === 'APPROVED').length;
    setStats({
      total: eventsList.length,
      pending: pendingCount,
      approved: approvedCount,
      venues: 5, // Demo value
    });
  }

  return (
    <AppLayout>
      <div className="space-y-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <StatCard
            title="Total Events"
            value={stats.total}
            icon={<Users className="w-6 h-6" />}
            color="from-blue-500 to-blue-600"
          />
          <StatCard
            title="Pending Approvals"
            value={stats.pending}
            icon={<Clock className="w-6 h-6" />}
            color="from-yellow-500 to-yellow-600"
          />
          <StatCard
            title="Approved Events"
            value={stats.approved}
            icon={<CheckCircle className="w-6 h-6" />}
            color="from-green-500 to-green-600"
          />
          <StatCard
            title="Active Venues"
            value={stats.venues}
            icon={<AlertCircle className="w-6 h-6" />}
            color="from-purple-500 to-purple-600"
          />
        </div>

        {/* Events Table */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="px-8 py-6 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">Events</h2>
          </div>

          {loading ? (
            <div className="px-8 py-12 text-center text-gray-500">Loading events...</div>
          ) : events.length === 0 ? (
            <div className="px-8 py-12 text-center text-gray-500">No events found</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-8 py-4 text-left text-sm font-semibold text-gray-700">
                      Event
                    </th>
                    <th className="px-8 py-4 text-left text-sm font-semibold text-gray-700">
                      Department
                    </th>
                    <th className="px-8 py-4 text-left text-sm font-semibold text-gray-700">
                      Venue
                    </th>
                    <th className="px-8 py-4 text-left text-sm font-semibold text-gray-700">
                      Date
                    </th>
                    <th className="px-8 py-4 text-left text-sm font-semibold text-gray-700">
                      Status
                    </th>
                    <th className="px-8 py-4 text-left text-sm font-semibold text-gray-700">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {events.map((event) => (
                    <tr key={event.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-8 py-4">
                        <div className="font-medium text-gray-900">{event.title}</div>
                        <div className="text-sm text-gray-500">
                          {event.participantCount} participants
                        </div>
                      </td>
                      <td className="px-8 py-4 text-sm text-gray-600">{event.department}</td>
                      <td className="px-8 py-4 text-sm text-gray-600">
                        {event.venue?.name || 'Not assigned'}
                      </td>
                      <td className="px-8 py-4 text-sm text-gray-600">
                        {new Date(event.startTime).toLocaleDateString()}
                      </td>
                      <td className="px-8 py-4">
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(event.status)}`}>
                          {getStatusLabel(event.status)}
                        </span>
                      </td>
                      <td className="px-8 py-4 text-sm">
                        {canApprove(user?.role || '', event.status) && (
                          <div className="flex gap-2">
                            <button className="px-3 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200 transition-colors">
                              Approve
                            </button>
                            <button className="px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors">
                              Reject
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}

interface StatCardProps {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: string;
}

function StatCard({ title, value, icon, color }: StatCardProps) {
  return (
    <div className={`bg-gradient-to-br ${color} rounded-2xl shadow-lg p-6 text-white`}>
      <div className="flex justify-between items-start">
        <div>
          <p className="text-white/80 text-sm font-medium">{title}</p>
          <p className="text-4xl font-bold mt-2">{value}</p>
        </div>
        <div className="opacity-20">{icon}</div>
      </div>
    </div>
  );
}
