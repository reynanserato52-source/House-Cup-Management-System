import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { housesAPI } from '../../utils/api';
import { Trophy, Plus, Edit, Trash, Minus } from 'lucide-react';

const AdminHouses = () => {
  const { user } = useAuth();
  const [houses, setHouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingHouse, setEditingHouse] = useState(null);
  const [pointsHouseId, setPointsHouseId] = useState(null);
  const [mode, setMode] = useState('house'); // 'house' or 'points'
  const [formData, setFormData] = useState({
    name: '',
    displayName: '',
    color: 'blue',
    colorCode: '#3B82F6',
    description: '',
    pointsToAdd: 0,
    pointsToSet: 0,
    reason: ''
  });

  const isAdmin = user?.role === 'admin';
  const isHouseMeister = user?.role === 'houseMeister';

  useEffect(() => {
    fetchHouses();
  }, []);

  const fetchHouses = async () => {
    try {
      const response = await housesAPI.getAll();
      let allHouses = response.data.data;
      
      // If houseMeister, only show their house
      if (isHouseMeister && user?.house?._id) {
        allHouses = allHouses.filter(house => house._id === user.house._id);
      }
      
      setHouses(allHouses);
    } catch (err) {
      console.error('Failed to fetch houses:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (mode === 'points') {
        if (pointsHouseId) {
          await housesAPI.addPoints(pointsHouseId, { points: formData.pointsToAdd, reason: formData.reason });
        }
      } else if (mode === 'setpoints') {
        if (pointsHouseId) {
          await housesAPI.updatePoints(pointsHouseId, { points: formData.pointsToSet, reason: formData.reason });
        }
      } else if (mode === 'removepoints') {
        if (pointsHouseId) {
          await housesAPI.deletePoints(pointsHouseId, { points: formData.pointsToAdd, reason: formData.reason });
        }
      } else {
        if (editingHouse) {
          await housesAPI.update(editingHouse._id, formData);
        } else {
          await housesAPI.create(formData);
        }
      }
      fetchHouses();
      setShowModal(false);
      resetForm();
    } catch (err) {
      console.error('Failed to save:', err);
    }
  };

  const handleInitialize = async () => {
    if (window.confirm('This will create all 5 default houses. Continue?')) {
      try {
        await housesAPI.initialize();
        fetchHouses();
      } catch (err) {
        console.error('Failed to initialize houses:', err);
      }
    }
  };

  const handleEdit = (house) => {
    setEditingHouse(house);
    setFormData({
      name: house.name,
      displayName: house.displayName,
      color: house.color,
      colorCode: house.colorCode,
      description: house.description,
      pointsToAdd: 0,
      pointsToSet: 0,
      reason: ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this house?')) {
      try {
        await housesAPI.delete(id);
        fetchHouses();
      } catch (err) {
        console.error('Failed to delete house:', err);
      }
    }
  };

  const resetForm = () => {
    setEditingHouse(null);
    setPointsHouseId(null);
    setMode('house');
    setFormData({
      name: '',
      displayName: '',
      color: 'blue',
      colorCode: '#3B82F6',
      description: '',
      pointsToAdd: 0,
      pointsToSet: 0,
      reason: ''
    });
  };

  const handleSetPoints = (house) => {
    setPointsHouseId(house._id);
    setFormData({ ...formData, pointsToSet: house.points, pointsToAdd: 0, reason: '' });
    setMode('setpoints');
    setShowModal(true);
  };

  const handleRemovePoints = (house) => {
    setPointsHouseId(house._id);
    setFormData({ ...formData, pointsToAdd: 0, pointsToSet: 0, reason: '' });
    setMode('removepoints');
    setShowModal(true);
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            {isHouseMeister ? 'My House Management' : 'House Management'}
          </h1>
          <p className="text-gray-500">
            {isHouseMeister ? 'Manage points for your house' : 'Manage all houses in the system'}
          </p>
        </div>
        {isAdmin && (
          <div className="flex gap-2">
            {houses.length === 0 && (
              <button
                onClick={handleInitialize}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                <Trophy className="w-5 h-5" />
                Initialize Houses
              </button>
            )}
            <button
              onClick={() => {
                resetForm();
                setShowModal(true);
              }}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Plus className="w-5 h-5" />
              Add House
            </button>
          </div>
        )}
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {houses.map((house) => (
          <div key={house._id} className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className={`h-24 ${getHouseColorClass(house.color)}`} />
            <div className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-lg text-gray-800">{house.displayName}</h3>
                  <p className="text-sm text-gray-500">{house.description}</p>
                </div>
                <div className="flex gap-1">
                  {isAdmin && (
                    <button
                      onClick={() => handleEdit(house)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                      title="Edit House"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={() => {
                      setPointsHouseId(house._id);
                      setMode('points');
                      setFormData(prev => ({ ...prev, pointsToAdd: 0, reason: '' }));
                      setShowModal(true);
                    }}
                    className="p-2 text-green-600 hover:bg-green-50 rounded-lg"
                    title="Add Points"
                  >
                    <Trophy className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleSetPoints(house)}
                    className="p-2 text-yellow-600 hover:bg-yellow-50 rounded-lg"
                    title="Set/Edit Points"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleRemovePoints(house)}
                    className="p-2 text-orange-600 hover:bg-orange-50 rounded-lg"
                    title="Remove Points"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  {isAdmin && (
                    <button
                      onClick={() => handleDelete(house._id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                      title="Delete House"
                    >
                      <Trash className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-2xl font-bold text-gray-800">{house.points}</span>
                <span className="text-sm text-gray-500">points</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              {mode === 'points' ? 'Add Points to House' : mode === 'setpoints' ? 'Set House Points' : mode === 'removepoints' ? 'Remove Points from House' : editingHouse ? 'Edit House' : 'Add New House'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'points' || mode === 'setpoints' || mode === 'removepoints' ? (
                <>
                  {mode === 'points' || mode === 'removepoints' ? (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {mode === 'points' ? 'Points to Add' : 'Points to Remove'}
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
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Set Points To
                      </label>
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
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Reason
                    </label>
                    <input
                      type="text"
                      value={formData.reason}
                      onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                      placeholder="Optional reason"
                    />
                  </div>
                </>
              ) : (
                <>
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
                    <label className="block text-sm font-medium text-gray-700 mb-1">Display Name</label>
                    <input
                      type="text"
                      value={formData.displayName}
                      onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Color</label>
                    <select
                      value={formData.color}
                      onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    >
                      <option value="blue">Blue</option>
                      <option value="green">Green</option>
                      <option value="yellow">Yellow</option>
                      <option value="orange">Orange</option>
                      <option value="red">Red</option>
                    </select>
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
                </>
              )}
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
                  {mode === 'points' ? 'Add Points' : mode === 'setpoints' ? 'Set Points' : mode === 'removepoints' ? 'Remove Points' : editingHouse ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminHouses;
