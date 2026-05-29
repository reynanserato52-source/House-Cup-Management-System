import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { eventsAPI } from '../utils/api';
import { Calendar, Clock, MapPin, Users, Trophy } from 'lucide-react';

const EventDetail = () => {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEvent();
  }, [id]);

  const fetchEvent = async () => {
    try {
      const response = await eventsAPI.getOne(id);
      setEvent(response.data.data);
    } catch (err) {
      console.error('Failed to fetch event:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      upcoming: 'bg-blue-100 text-blue-700',
      ongoing: 'bg-green-100 text-green-700',
      completed: 'bg-gray-100 text-gray-700',
      cancelled: 'bg-red-100 text-red-700'
    };
    return styles[status] || 'bg-gray-100 text-gray-700';
  };

  const getHouseColorClass = (color) => {
    const colors = {
      'blue': 'bg-house-blue',
      'green': 'bg-house-green',
      'yellow': 'bg-house-yellow',
      'orange': 'bg-house-orange',
      'red': 'bg-house-red'
    };
    return colors[color] || 'bg-gray-500';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Event not found</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="h-48 bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center">
          <Calendar className="w-20 h-20 text-white" />
        </div>
        <div className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusBadge(event.status)}`}>
              {event.status}
            </span>
            <span className="px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-700 capitalize">
              {event.category}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mb-4">{event.name}</h1>
          <p className="text-gray-600 mb-6">{event.description}</p>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
              <Clock className="w-5 h-5 text-gray-500" />
              <div>
                <p className="text-sm text-gray-500">Date</p>
                <p className="font-medium">{new Date(event.date).toLocaleDateString()}</p>
              </div>
            </div>
            {event.venue && (
              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                <MapPin className="w-5 h-5 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-500">Venue</p>
                  <p className="font-medium">{event.venue}</p>
                </div>
              </div>
            )}
          </div>

          {event.winner && event.winner.house && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
              <div className="flex items-center gap-3 mb-4">
                <Trophy className="w-8 h-8 text-yellow-600" />
                <h3 className="text-lg font-semibold text-gray-800">Winner</h3>
              </div>
              <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-white font-medium ${getHouseColorClass(event.winner.house.color)}`}>
                {event.winner.house.displayName}
              </div>
              {event.winner.description && (
                <p className="mt-3 text-gray-600">{event.winner.description}</p>
              )}
            </div>
          )}

          {event.rules && (
            <div className="mt-6">
              <h3 className="font-semibold text-gray-800 mb-2">Rules</h3>
              <p className="text-gray-600">{event.rules}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EventDetail;
