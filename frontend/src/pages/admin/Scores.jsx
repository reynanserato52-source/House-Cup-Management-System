import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { gamesAPI, housesAPI } from '../../utils/api';
import { Trophy, Medal, Gamepad2, Loader2, Plus, Edit, Trash, X } from 'lucide-react';

const AdminScores = () => {
  const { user } = useAuth();
  const [games, setGames] = useState([]);
  const [houses, setHouses] = useState([]);
  const [categories, setCategories] = useState({ sports: [], eGames: [] });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('games');

  const [showGameModal, setShowGameModal] = useState(false);
  const [editingGame, setEditingGame] = useState(null);
  const [gameFormData, setGameFormData] = useState({
    name: '',
    description: '',
    type: 'sports',
    category: 'basketball',
    date: '',
    venue: '',
    points: 0,
    status: 'upcoming'
  });

  const [showScoreModal, setShowScoreModal] = useState(false);
  const [scoreModalGame, setScoreModalGame] = useState(null);
  const [matchScores, setMatchScores] = useState({});

  const isHouseMeister = user?.role === 'houseMeister';
  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    const loadAllData = async () => {
      setLoading(true);
      try {
        const [gamesRes, housesRes, categoriesRes] = await Promise.all([
          gamesAPI.getAll(),
          housesAPI.getRankings(),
          gamesAPI.getCategories()
        ]);
        let gameList = gamesRes.data.data;
        
        // If houseMeister, only show games with their house
        if (isHouseMeister && user?.house?._id) {
          gameList = gamesRes.data.data.filter(game => 
            game.teams?.some(team => team.house?._id === user.house._id || team.house === user.house._id)
          );
        }
        
        const populatedGames = await Promise.all(
          gameList.map(async (game) => {
            const fullGame = await gamesAPI.getOne(game._id);
            return fullGame.data.data;
          })
        );
        setGames(populatedGames);
        setHouses(housesRes.data.data);
        setCategories(categoriesRes.data.data);
      } catch (err) {
        console.error('Failed to fetch data:', err);
      } finally {
        setLoading(false);
      }
    };
    loadAllData();
  }, [user]);

  const refreshData = async () => {
    const [gamesRes, housesRes] = await Promise.all([
      gamesAPI.getAll(),
      housesAPI.getRankings()
    ]);
    let gameList = gamesRes.data.data;
    
    // If houseMeister, only show games with their house
    if (isHouseMeister && user?.house?._id) {
      gameList = gamesRes.data.data.filter(game => 
        game.teams?.some(team => team.house?._id === user.house._id || team.house === user.house._id)
      );
    }
    
    const populatedGames = await Promise.all(
      gameList.map(async (game) => {
        const fullGame = await gamesAPI.getOne(game._id);
        return fullGame.data.data;
      })
    );
    setGames(populatedGames);
    setHouses(housesRes.data.data);
  };

  const handleGameSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingGame) {
        await gamesAPI.update(editingGame._id, gameFormData);
      } else {
        await gamesAPI.create(gameFormData);
      }
      await refreshData();
      setShowGameModal(false);
      setEditingGame(null);
      setGameFormData({
        name: '',
        description: '',
        type: 'sports',
        category: 'basketball',
        date: '',
        venue: '',
        points: 0,
        status: 'upcoming'
      });
    } catch (err) {
      console.error('Failed to save game:', err);
    }
  };

  const handleEditGame = (game) => {
    setEditingGame(game);
    setGameFormData({
      name: game.name,
      description: game.description || '',
      type: game.type,
      category: game.category,
      date: game.date.split('T')[0],
      venue: game.venue || '',
      points: game.points || 0,
      status: game.status
    });
    setShowGameModal(true);
  };

  const handleDeleteGame = async (id) => {
    if (window.confirm('Are you sure you want to delete this game?')) {
      try {
        await gamesAPI.delete(id);
        await refreshData();
      } catch (err) {
        console.error('Failed to delete game:', err);
      }
    }
  };

  const handleManageScores = (game) => {
    setScoreModalGame(game);
    const initialScores = {};
    game.matches.forEach(match => {
      initialScores[match._id] = {
        team1Score: match.team1?.score ?? '',
        team2Score: match.team2?.score ?? '',
        status: match.status || 'pending',
        winnerId: match.winner?._id || match.winner || null
      };
    });
    setMatchScores(initialScores);
    setShowScoreModal(true);
  };

  const handleUpdateMatchScores = async (e) => {
    e.preventDefault();
    try {
      for (const [matchId, scores] of Object.entries(matchScores)) {
        await gamesAPI.updateMatch(scoreModalGame._id, matchId, {
          team1Score: scores.team1Score,
          team2Score: scores.team2Score,
          status: scores.status,
          winnerId: scores.winnerId
        });
      }
      await refreshData();
      setShowScoreModal(false);
    } catch (err) {
      console.error('Failed to update match scores:', err);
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

  const getRankBadge = (index) => {
    if (index === 0) return 'bg-yellow-400';
    if (index === 1) return 'bg-gray-300';
    if (index === 2) return 'bg-amber-600';
    return 'bg-gray-100';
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

  const allCategories = [...(categories.sports || []), ...(categories.eGames || [])];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-12 h-12 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Scores & Points</h1>
          <p className="text-gray-500">View game scores and house points</p>
        </div>
      </div>

      <div className="flex gap-2 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('games')}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'games'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <Gamepad2 className="w-4 h-4 inline mr-2" />
          Game Scores
        </button>
        <button
          onClick={() => setActiveTab('points')}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'points'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <Trophy className="w-4 h-4 inline mr-2" />
          House Points
        </button>
      </div>

      {activeTab === 'games' && (
        <>
          {isAdmin && (
            <div className="flex justify-end">
              <button
                onClick={() => {
                  setEditingGame(null);
                  setGameFormData({
                    name: '',
                    description: '',
                    type: 'sports',
                    category: 'basketball',
                    date: '',
                    venue: '',
                    points: 0,
                    status: 'upcoming'
                  });
                  setShowGameModal(true);
                }}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                <Plus className="w-4 h-4" />
                Add Game
              </button>
            </div>
          )}

          <div className="space-y-6">
            {games.length === 0 ? (
              <div className="bg-white rounded-xl shadow-sm p-12 text-center">
                <Gamepad2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No games found</p>
              </div>
            ) : (
              games.map((game) => (
                <div key={game._id} className="bg-white rounded-xl shadow-sm p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <h3 className="font-bold text-lg text-gray-800">{game.name}</h3>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(game.status)}`}>
                        {game.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-500">
                        {new Date(game.date).toLocaleDateString()}
                      </span>
                      {isAdmin && (
                        <>
                          <button
                            onClick={() => handleEditGame(game)}
                            className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                            title="Edit Game"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteGame(game._id)}
                            className="p-1 text-red-600 hover:bg-red-50 rounded"
                            title="Delete Game"
                          >
                            <Trash className="w-4 h-4" />
                          </button>
                        </>
                      )}
                      {/* Game management - admin only */}
                <button
                  onClick={() => handleManageScores(game)}
                  className={`p-1 ${isAdmin || isHouseMeister ? (isAdmin ? 'text-yellow-600 hover:bg-yellow-50' : 'text-yellow-600 hover:bg-yellow-50') : 'text-gray-500 cursor-default'}`}
                  title={isAdmin || isHouseMeister ? 'Manage Scores' : 'View Scores'}
                >
                  <Trophy className="w-4 h-4" />
                </button>
                    </div>
                  </div>

                  <p className="text-sm text-gray-500 capitalize mb-4">
                    {game.type} - {game.category?.replace('_', ' ')}
                  </p>

                  {game.points > 0 && (
                    <p className="text-xs text-yellow-600 font-medium mb-2">
                      {game.matches?.some(m => m.winner && m.status === 'completed') ? 'Winner awarded' : 'Pending'}: {game.points} points
                    </p>
                  )}

                  {game.matches && game.matches.length > 0 ? (
                    <div className="space-y-2">
                      {game.matches.map((match, idx) => (
                        <div key={match._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-medium text-gray-500">Match {idx + 1}</span>
                            <div className="flex items-center gap-2">
                              {match.team1?.house && (
                                <span className={`px-2 py-1 rounded-full text-xs font-medium text-white ${getHouseColorClass(match.team1.house.color)}`}>
                                  {match.team1.house.displayName}
                                </span>
                              )}
                              <span className="font-bold">{match.team1?.score ?? '-'}</span>
                            </div>
                            <span className="text-gray-400">vs</span>
                            <div className="flex items-center gap-2">
                              <span className="font-bold">{match.team2?.score ?? '-'}</span>
                              {match.team2?.house && (
                                <span className={`px-2 py-1 rounded-full text-xs font-medium text-white ${getHouseColorClass(match.team2.house.color)}`}>
                                  {match.team2.house.displayName}
                                </span>
                              )}
                            </div>
                          </div>
                          {match.winner && (
                            <div className="flex items-center gap-1 text-green-600">
                              <Trophy className="w-4 h-4" />
                              <span className="text-sm font-medium">
                                {match.winner.displayName}
                              </span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              ))
            )}
          </div>
        </>
      )}

      {activeTab === 'points' && (
        <>
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-500" />
              Total House Points Summary
            </h2>
            <div className="grid grid-cols-4 gap-4 mb-6">
              <div className="bg-yellow-50 rounded-lg p-4 text-center">
                <p className="text-2xl font-bold text-yellow-600">
                  {houses.reduce((total, house) => total + (house.points || 0), 0)}
                </p>
                <p className="text-sm text-gray-500">Total House Points</p>
              </div>
              <div className="bg-green-50 rounded-lg p-4 text-center">
                <p className="text-2xl font-bold text-green-600">
                  {houses.filter(h => h.points > 0).length}
                </p>
                <p className="text-sm text-gray-500">Houses with Points</p>
              </div>
              <div className="bg-blue-50 rounded-lg p-4 text-center">
                <p className="text-2xl font-bold text-blue-600">
                  {houses.length}
                </p>
                <p className="text-sm text-gray-500">Total Houses</p>
              </div>
              <div className="bg-purple-50 rounded-lg p-4 text-center">
                <p className="text-2xl font-bold text-purple-600">
                  {games.reduce((total, game) => total + (game.points || 0), 0)}
                </p>
                <p className="text-sm text-gray-500">Total Game Points</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">House Rankings</h2>
            <div className="space-y-3">
              {houses.map((house, index) => (
                <div key={house._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 ${getRankBadge(index)} rounded-full flex items-center justify-center`}>
                      {index < 3 ? (
                        <Medal className="w-5 h-5 text-white" />
                      ) : (
                        <span className="font-bold text-gray-600">{index + 1}</span>
                      )}
                    </div>
                    <div className={`w-8 h-8 ${getHouseColorClass(house.color)} rounded`} />
                    <div>
                      <p className="font-semibold text-gray-800">{house.displayName}</p>
                      <p className="text-sm text-gray-500">{house.name}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-right">
                      <p className="text-2xl font-bold text-gray-800">{house.points}</p>
                      <p className="text-sm text-gray-500">points</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {showGameModal && isAdmin && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              {editingGame ? 'Edit Game' : 'Add New Game'}
            </h2>
            <form onSubmit={handleGameSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  value={gameFormData.name}
                  onChange={(e) => setGameFormData({ ...gameFormData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={gameFormData.description}
                  onChange={(e) => setGameFormData({ ...gameFormData, description: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                  <select
                    value={gameFormData.type}
                    onChange={(e) => setGameFormData({ ...gameFormData, type: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="sports">Sports</option>
                    <option value="e-games">E-Games</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <select
                    value={gameFormData.category}
                    onChange={(e) => setGameFormData({ ...gameFormData, category: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  >
                    {allCategories.map((cat) => (
                      <option key={cat.value} value={cat.value}>{cat.label}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                  <input
                    type="date"
                    value={gameFormData.date}
                    onChange={(e) => setGameFormData({ ...gameFormData, date: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Points</label>
                  <input
                    type="number"
                    value={gameFormData.points}
                    onChange={(e) => setGameFormData({ ...gameFormData, points: parseInt(e.target.value) || 0 })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    min="0"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Venue</label>
                <input
                  type="text"
                  value={gameFormData.venue}
                  onChange={(e) => setGameFormData({ ...gameFormData, venue: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  value={gameFormData.status}
                  onChange={(e) => setGameFormData({ ...gameFormData, status: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="upcoming">Upcoming</option>
                  <option value="ongoing">Ongoing</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              <div className="flex gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => setShowGameModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  {editingGame ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showScoreModal && scoreModalGame && (isAdmin || isHouseMeister) && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-800">
                Manage Scores: {scoreModalGame.name}
              </h2>
              <button
                onClick={() => setShowScoreModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleUpdateMatchScores} className="space-y-4">
              {scoreModalGame.matches.map((match) => {
                const isMyHouseMatch = match.team1?.house?._id === user?.house?._id || match.team2?.house?._id === user?.house?._id;
                const canEdit = isAdmin || (isHouseMeister && isMyHouseMatch);
                return (
                <div key={match._id} className="border rounded-lg p-4 mb-4">
                  <h3 className="text-lg font-bold text-gray-800 mb-2">
                    Match {match._id.slice(-6)}
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Team 1 Score
                      </label>
                      <input
                        type="number"
                        value={matchScores[match._id]?.team1Score ?? ''}
                        onChange={(e) => {
                          setMatchScores(prev => ({
                            ...prev,
                            [match._id]: {
                              ...prev[match._id],
                              team1Score: e.target.value === '' ? null : parseInt(e.target.value) || 0
                            }
                          }));
                        }}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                        disabled={!canEdit}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Team 2 Score
                      </label>
                      <input
                        type="number"
                        value={matchScores[match._id]?.team2Score ?? ''}
                        onChange={(e) => {
                          setMatchScores(prev => ({
                            ...prev,
                            [match._id]: {
                              ...prev[match._id],
                              team2Score: e.target.value === '' ? null : parseInt(e.target.value) || 0
                            }
                          }));
                        }}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                        disabled={!canEdit}
                      />
                    </div>
                  </div>
                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                    <select
                      value={matchScores[match._id]?.status || 'pending'}
                      onChange={(e) => {
                        setMatchScores(prev => ({
                          ...prev,
                          [match._id]: {
                            ...prev[match._id],
                            status: e.target.value
                          }
                        }));
                      }}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                      disabled={!canEdit}
                    >
                      <option value="pending">Pending</option>
                      <option value="ongoing">Ongoing</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Winner</label>
                    <select
                      value={matchScores[match._id]?.winnerId || ''}
                      onChange={(e) => {
                        setMatchScores(prev => ({
                          ...prev,
                          [match._id]: {
                            ...prev[match._id],
                            winnerId: e.target.value || null
                          }
                        }));
                      }}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                      disabled={!canEdit}
                    >
                      <option value="">No Winner</option>
                      {match.team1?.house && (
                        <option value={match.team1.house._id}>
                          {match.team1.house.displayName}
                        </option>
                      )}
                      {match.team2?.house && (
                        <option value={match.team2.house._id}>
                          {match.team2.house.displayName}
                        </option>
                      )}
                    </select>
                  </div>
                </div>
                )
              })}
              <div className="flex gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => setShowScoreModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Close
                </button>
                {(isAdmin || isHouseMeister) && (
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Update Scores
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminScores;