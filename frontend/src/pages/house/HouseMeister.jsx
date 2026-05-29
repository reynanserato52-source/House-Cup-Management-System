import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { housesAPI, eventsAPI, gamesAPI, newsAPI } from '../../utils/api';
import { Trophy, Plus, Edit, Trash, Minus, Calendar, Gamepad2, Newspaper, Users } from 'lucide-react';

const HouseMeister = () => {
  const { user } = useAuth();
  const [myHouse, setMyHouse] = useState(null);
  const [events, setEvents] = useState([]);
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showPointsModal, setShowPointsModal] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add', 'set', 'remove'
  const [formData, setFormData] = useState({
    pointsToAdd: 0,
    pointsToSet: 0,
    reason: ''
  });

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      const [houseRes, eventsRes, gamesRes] = await Promise.all([
        housesAPI.getMyHouse(),
        eventsAPI.getAll({ status: 'upcoming' }),
        gamesAPI.getAll({ status: 'upcoming' })
      ]);
      setMyHouse(houseRes.data.data);
      setEvents(eventsRes.data.data);
      setGames(gamesRes.data.data);
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyHouse = async () => {
    try {
      const response = await housesAPI.getMyHouse();
      setMyHouse(response.data.data);
    } catch (err) {
      console.error('Failed to fetch house:', err);
    }
  };

  const handlePointsSubmit = async (e) => {
    e.preventDefault();
    try {
      if (!myHouse) return;
      
      if (modalMode === 'add') {
        await housesAPI.addPoints(myHouse._id, { points: formData.pointsToAdd, reason: formData.reason });
      } else if (modalMode === 'set') {
        await housesAPI.updatePoints(myHouse._id, { points: formData.pointsToSet, reason: formData.reason });
      } else if (modalMode === 'remove') {
        await housesAPI.deletePoints(myHouse._id, { points: formData.pointsToAdd, reason: formData.reason });
      }
      fetchMyHouse();
      setShowPointsModal(false);
    } catch (err) {
      console.error('Failed to update points:', err);
    }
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

  if (!myHouse) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">You are not assigned as a House Meister to any house.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">House Meister Dashboard</h1>
          <p className="text-gray-500">Manage your house: {myHouse.displayName}</p>
        </div>
      </div>

      {/* My House Stats */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-start gap-4">
          <div className={`w-20 h-20 rounded-xl ${getHouseColorClass(myHouse.color)} flex items-center justify-center`}>
            <span className="text-white text-4xl font-bold">{myHouse.name.charAt(0)}</span>
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold text-gray-800">{myHouse.displayName}</h2>
            <p className="text-gray-500">{myHouse.description}</p>
            <div className="mt-4 flex gap-4">
              <div>
                <p className="text-3xl font-bold text-gray-800">{myHouse.points}</p>
                <p className="text-sm text-gray-500">Total Points</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="mt-6 flex gap-2 flex-wrap">
          <button
            onClick={() => {
              setModalMode('add');
              setFormData({ pointsToAdd: 0, pointsToSet: 0, reason: '' });
              setShowPointsModal(true);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            <Trophy className="w-4 h-4" />
            Add Points
          </button>
          <button
            onClick={() => {
              setModalMode('set');
              setFormData({ pointsToAdd: 0, pointsToSet: myHouse.points, reason: '' });
              setShowPointsModal(true);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700"
          >
            <Edit className="w-4 h-4" />
            Set Points
          </button>
          <button
            onClick={() => {
              setModalMode('remove');
              setFormData({ pointsToAdd: 0, pointsToSet: 0, reason: '' });
              setShowPointsModal(true);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
          >
            <Minus className="w-4 h-4" />
            Remove Points
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${getHouseColorClass(myHouse.color)}`}>
              <Trophy className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{myHouse.points}</p>
              <p className="text-sm text-gray-500">Total Points</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{myHouse.memberCount || 0}</p>
              <p className="text-sm text-gray-500">Members</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Calendar className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{events.length}</p>
              <p className="text-sm text-gray-500">Upcoming Events</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Gamepad2 className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{games.length}</p>
              <p className="text-sm text-gray-500">Upcoming Games</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Upcoming Events */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Upcoming Events</h2>
          {events.length > 0 ? (
            <div className="space-y-3">
              {events.map((event) => (
                <div key={event._id} className="p-3 bg-gray-50 rounded-lg">
                  <p className="font-medium text-gray-800">{event.name}</p>
                  <p className="text-sm text-gray-500">{new Date(event.date).toLocaleDateString()}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-4">No upcoming events</p>
          )}
        </div>

        {/* Upcoming Games */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Upcoming Games</h2>
          {games.length > 0 ? (
            <div className="space-y-3">
              {games.map((game) => (
                <div key={game._id} className="p-3 bg-gray-50 rounded-lg">
                  <p className="font-medium text-gray-800">{game.name}</p>
                  <p className="text-sm text-gray-500 capitalize">{game.category?.replace('_', ' ')}</p>
                  <p className="text-xs text-gray-400">{new Date(game.date).toLocaleDateString()}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-4">No upcoming games</p>
          )}
        </div>
      </div>

      {/* Points Modal */}
      {showPointsModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              {modalMode === 'add' ? 'Add Points to House' : modalMode === 'set' ? 'Set House Points' : 'Remove Points from House'}
            </h2>
            <form onSubmit={handlePointsSubmit} className="space-y-4">
              {modalMode === 'add' || modalMode === 'remove' ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {modalMode === 'add' ? 'Points to Add' : 'Points to Remove'}
                  </label>
                  <input
                    type="number"
                    value={formData.pointsToAdd}
                    onChange={(e) => setFormData({ ...formData, pointsToAdd: parseInt(e.target.value) || 0 })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    required
                    min="1"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Set Points To</label>
                  <input
                    type="number"
                    value={formData.pointsToSet}
                    onChange={(e) => setFormData({ ...formData, pointsToSet: parseInt(e.target.value) || 0 })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    required
                    min="0"
                  />
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Reason</label>
                <input
                  type="text"
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  placeholder="Optional reason"
                />
              </div>
              <div className="flex gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => setShowPointsModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  {modalMode === 'add' ? 'Add Points' : modalMode === 'set' ? 'Set Points' : 'Remove Points'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default HouseMeister;