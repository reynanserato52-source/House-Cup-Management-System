import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { gamesAPI } from '../utils/api';
import { Gamepad2, Clock, MapPin, Trophy } from 'lucide-react';

const GameDetail = () => {
  const { id } = useParams();
  const [game, setGame] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGame();
  }, [id]);

  const fetchGame = async () => {
    try {
      const response = await gamesAPI.getOne(id);
      setGame(response.data.data);
    } catch (err) {
      console.error('Failed to fetch game:', err);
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

  if (!game) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Game not found</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="h-48 bg-gradient-to-br from-green-500 to-green-700 flex items-center justify-center">
          <Gamepad2 className="w-20 h-20 text-white" />
        </div>
        <div className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusBadge(game.status)}`}>
              {game.status}
            </span>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getTypeBadge(game.type)}`}>
              {game.type}
            </span>
            <span className="px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-700 capitalize">
              {game.category}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mb-4">{game.name}</h1>
          <p className="text-gray-600 mb-6">{game.description}</p>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
              <Clock className="w-5 h-5 text-gray-500" />
              <div>
                <p className="text-sm text-gray-500">Date</p>
                <p className="font-medium">{new Date(game.date).toLocaleDateString()}</p>
              </div>
            </div>
            {game.venue && (
              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                <MapPin className="w-5 h-5 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-500">Venue</p>
                  <p className="font-medium">{game.venue}</p>
                </div>
              </div>
            )}
            {game.points > 0 && (
              <div className="col-span-2 flex items-center gap-3 p-4 bg-yellow-50 rounded-lg">
                <Trophy className="w-5 h-5 text-yellow-500" />
                <div>
                  <p className="text-sm text-gray-500">Points Awarded</p>
                  <p className="font-medium text-yellow-700">
                    {game.matches?.some(m => m.winner) ? 'Winner awarded' : 'Pending'}: {game.points} points
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Teams */}
          {game.teams && game.teams.length > 0 && (
            <div className="mb-6">
              <h3 className="font-semibold text-gray-800 mb-4">Participating Houses</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {game.teams.map((team, index) => (
                  <div
                    key={index}
                    className={`p-4 rounded-lg ${getHouseColorClass(team.house?.color)}`}
                  >
                    <p className="font-semibold text-white">{team.house?.displayName}</p>
                    {team.name && <p className="text-white/80 text-sm">{team.name}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Matches */}
          {game.matches && game.matches.length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-800 mb-4">Matches</h3>
              <div className="space-y-3">
                {game.matches.map((match, index) => (
                  <div key={index} className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getHouseColorClass(match.team1?.house?.color)} text-white`}>
                          {match.team1?.house?.name}
                        </span>
                        <span className="text-gray-500">vs</span>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getHouseColorClass(match.team2?.house?.color)} text-white`}>
                          {match.team2?.house?.name}
                        </span>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-gray-800">
                          {match.team1?.score ?? '-'} - {match.team2?.score ?? '-'}
                        </p>
                        {match.winner && (
                          <p className="text-sm text-green-600 flex items-center gap-1 justify-end">
                            <Trophy className="w-4 h-4" />
                            Winner
                          </p>
                        )}
                      </div>
                    </div>
                    {game.points > 0 && match.winner && (
                      <div className="mt-2 pt-2 border-t border-gray-200">
                        <p className="text-xs text-yellow-600">
                          <Trophy className="w-3 h-3 inline mr-1" />
                          Winner awarded {game.points} points
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {game.rules && (
            <div className="mt-6">
              <h3 className="font-semibold text-gray-800 mb-2">Rules</h3>
              <p className="text-gray-600">{game.rules}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GameDetail;
