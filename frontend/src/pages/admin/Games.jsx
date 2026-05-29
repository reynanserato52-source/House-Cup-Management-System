import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { gamesAPI, gamesAPI as gamesApi } from '../../utils/api';
import { Gamepad2, Plus, Edit, Trash, Trophy, X } from 'lucide-react';

const AdminGames = () => {
  const { user } = useAuth();
  const [games, setGames] = useState([]);
  const [categories, setCategories] = useState({ sports: [], eGames: [] });
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingGame, setEditingGame] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: 'sports',
    category: 'basketball',
    date: '',
    venue: '',
    status: 'upcoming',
    points: 0
  });
  const [showScoreModal, setShowScoreModal] = useState(false);
  const [scoreModalGame, setScoreModalGame] = useState(null);
  const [matchScores, setMatchScores] = useState({});

  const isAdmin = user?.role === 'admin';

  const fetchData = async () => {
    try {
      const [gamesRes, categoriesRes] = await Promise.all([
        gamesAPI.getAll(),
        gamesApi.getCategories()
      ]);
      setGames(gamesRes.data.data);
      setCategories(categoriesRes.data.data);
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingGame) {
        await gamesAPI.update(editingGame._id, formData);
      } else {
        await gamesAPI.create(formData);
      }
      fetchData();
      setShowModal(false);
      resetForm();
    } catch (err) {
      console.error('Failed to save game:', err);
    }
  };

  const handleEdit = (game) => {
    setEditingGame(game);
    setFormData({
      name: game.name,
      description: game.description,
      type: game.type,
      category: game.category,
      date: game.date.split('T')[0],
      venue: game.venue,
      status: game.status,
      points: game.points || 0
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this game?')) {
      try {
        await gamesAPI.delete(id);
        fetchData();
      } catch (err) {
        console.error('Failed to delete game:', err);
      }
    }
  };

  const resetForm = () => {
    setEditingGame(null);
    setFormData({
      name: '',
      description: '',
      type: 'sports',
      category: 'basketball',
      date: '',
      venue: '',
      status: 'upcoming',
      points: 0
    });
  };

  const handleManageScores = (game) => {
    setScoreModalGame(game);
    const initialScores = {};
    game.matches.forEach(match => {
      const winnerId = match.winner?._id || match.winner || null;
      initialScores[match._id] = {
        team1Score: match.team1.score || '',
        team2Score: match.team2.score || '',
        status: match.status || 'pending',
        winnerId: winnerId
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
      fetchData();
      setShowScoreModal(false);
    } catch (err) {
      console.error('Failed to update match scores:', err);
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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const allCategories = [...(categories.sports || []), ...(categories.eGames || [])];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Game Management</h1>
          <p className="text-gray-500">Manage sports and e-games competitions</p>
        </div>
        {isAdmin && (
          <button
            onClick={() => {
              resetForm();
              setShowModal(true);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <Plus className="w-5 h-5" />
            Add Game
          </button>
        )}
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {games.map((game) => (
          <div key={game._id} className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="h-24 bg-gradient-to-br from-green-500 to-green-700 flex items-center justify-center">
              <Gamepad2 className="w-12 h-12 text-white" />
            </div>
            <div className="p-4">
              <div className="flex items-start justify-between mb-2">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(game.status)}`}>
                  {game.status}
                </span>
                <div className="flex gap-1">
                  {isAdmin && (
                    <>
                      <button onClick={() => handleEdit(game)} className="p-1 text-blue-600 hover:bg-blue-50 rounded">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(game._id)} className="p-1 text-red-600 hover:bg-red-50 rounded">
                        <Trash className="w-4 h-4" />
                      </button>
                    </>
                  )}
                  <button 
                    onClick={() => handleManageScores(game)} 
                    className="p-1 text-yellow-600 hover:bg-yellow-50 rounded"
                    title="Manage Scores"
                  >
                    <Trophy className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <h3 className="font-bold text-gray-800 mb-1">{game.name}</h3>
              <p className="text-sm text-gray-500 capitalize">{game.type} - {game.category?.replace('_', ' ')}</p>
              <p className="text-sm text-gray-500">{new Date(game.date).toLocaleDateString()}</p>
              {game.points > 0 && (
                <p className="text-xs text-yellow-600 font-medium mt-1">
                  {game.matches.some(m => m.winner) ? 'Winner awarded' : 'Pending'}: {game.points} points
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              {editingGame ? 'Edit Game' : 'Add New Game'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="sports">Sports</option>
                    <option value="e-games">E-Games</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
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
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="upcoming">Upcoming</option>
                    <option value="ongoing">Ongoing</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Venue</label>
                <input
                  type="text"
                  value={formData.venue}
                  onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Points Awarded to Winner</label>
                <input
                  type="number"
                  value={formData.points}
                  onChange={(e) => setFormData({ ...formData, points: parseInt(e.target.value) || 0 })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  min="0"
                />
              </div>
              <div className="flex gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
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
      
      {showScoreModal && scoreModalGame && isAdmin && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-bold text-gray-800">
                  Manage Scores: {scoreModalGame.name}
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  Points awarded to winner: <span className="font-bold text-yellow-600">{scoreModalGame.points}</span>
                </p>
              </div>
              <button
                onClick={() => setShowScoreModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleUpdateMatchScores} className="space-y-4">
              {scoreModalGame.matches.map((match, index) => (
                <div key={match._id} className="border rounded-lg p-4 mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-bold text-gray-800">
                      Match {index + 1}
                    </h3>
                    {match.winner && (
                      <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-medium">
                        Winner: {match.winner?.displayName || match.winner?.name}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mb-3">
                    Points awarded to winner: <span className="font-bold">{scoreModalGame.points}</span>
                  </p>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="text-center">
                      <p className="text-sm font-medium text-gray-700 mb-2">
                        {match.team1?.house?.displayName || match.team1?.name || 'Team 1'}
                      </p>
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
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg text-center text-2xl font-bold"
                        disabled={!isAdmin}
                      />
                      {match.team1?.house?.colorCode && (
                        <div 
                          className="w-8 h-8 rounded-full mx-auto mt-2"
                          style={{ backgroundColor: match.team1.house.colorCode }}
                        ></div>
                      )}
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-medium text-gray-700 mb-2">
                        {match.team2?.house?.displayName || match.team2?.name || 'Team 2'}
                      </p>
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
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg text-center text-2xl font-bold"
                        disabled={!isAdmin}
                      />
                      {match.team2?.house?.colorCode && (
                        <div 
                          className="w-8 h-8 rounded-full mx-auto mt-2"
                          style={{ backgroundColor: match.team2.house.colorCode }}
                        ></div>
                      )}
                    </div>
                  </div>
                  <div>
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
                      disabled={!isAdmin}
                    >
                      <option value="pending">Pending</option>
                      <option value="ongoing">Ongoing</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                  {isAdmin && (
                    <div className="mt-4">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Declare Winner</label>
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
                      >
                        <option value="">No winner yet</option>
                        <option value={match.team1?.house?._id}>
                          {match.team1?.house?.displayName || 'Team 1'}
                        </option>
                        <option value={match.team2?.house?._id}>
                          {match.team2?.house?.displayName || 'Team 2'}
                        </option>
                      </select>
                    </div>
                  )}
                </div>
              ))}
              <div className="flex gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => setShowScoreModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Close
                </button>
                {isAdmin && (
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

export default AdminGames;