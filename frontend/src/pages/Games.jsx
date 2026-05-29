import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { gamesAPI } from '../utils/api';
import { Gamepad2, Clock, Trophy } from 'lucide-react';

const Games = () => {
  const [games, setGames] = useState([]);
  const [categories, setCategories] = useState({ sports: [], eGames: [] });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchGames();
  }, [filter]);

  const fetchGames = async () => {
    try {
      const [gamesRes, categoriesRes] = await Promise.all([
        gamesAPI.getAll(filter === 'upcoming' ? { upcoming: true } : {}),
        gamesAPI.getCategories()
      ]);
      setGames(gamesRes.data.data);
      setCategories(categoriesRes.data.data);
    } catch (err) {
      console.error('Failed to fetch games:', err);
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

  const getTypeBadge = (type) => {
    const styles = {
      'sports': 'bg-orange-100 text-orange-700',
      'e-games': 'bg-purple-100 text-purple-700'
    };
    return styles[type] || 'bg-gray-100 text-gray-700';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Games</h1>
          <p className="text-gray-500">Sports and e-games competitions</p>
        </div>
        <div className="flex gap-2">
          {['all', 'upcoming'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filter === f
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Sports Categories */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
          <Trophy className="w-5 h-5 text-orange-500" />
          Sports
        </h3>
        <div className="flex flex-wrap gap-2">
          {categories.sports.map((sport) => (
            <span
              key={sport.value}
              className="px-3 py-1 bg-orange-50 text-orange-700 rounded-full text-sm"
            >
              {sport.label}
            </span>
          ))}
        </div>
      </div>

      {/* E-Games Categories */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
          <Gamepad2 className="w-5 h-5 text-purple-500" />
          E-Games
        </h3>
        <div className="flex flex-wrap gap-2">
          {categories.eGames.map((game) => (
            <span
              key={game.value}
              className="px-3 py-1 bg-purple-50 text-purple-700 rounded-full text-sm"
            >
              {game.label}
            </span>
          ))}
        </div>
      </div>

      {/* Games Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {games.map((game) => (
          <Link
            key={game._id}
            to={`/games/${game._id}`}
            className="bg-white rounded-xl shadow-sm overflow-hidden card-hover"
          >
            <div className="h-32 bg-gradient-to-br from-green-500 to-green-700 flex items-center justify-center">
              <Gamepad2 className="w-12 h-12 text-white" />
            </div>
            <div className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(game.status)}`}>
                  {game.status}
                </span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeBadge(game.type)}`}>
                  {game.type}
                </span>
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">{game.name}</h3>
              <p className="text-sm text-gray-500 line-clamp-2 mb-3">{game.description}</p>
              {game.points > 0 && (
                <p className="text-xs text-yellow-600 font-medium mb-2">
                  {game.matches?.some(m => m.winner) ? 'Winner awarded' : 'Pending'}: {game.points} points
                </p>
              )}
              <div className="flex items-center gap-1 text-sm text-gray-500">
                <Clock className="w-4 h-4" />
                <span>{new Date(game.date).toLocaleDateString()}</span>
              </div>
              {game.venue && (
                <p className="text-sm text-gray-500 mt-1">{game.venue}</p>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Games;
