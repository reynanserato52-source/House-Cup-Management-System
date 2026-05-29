import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { dashboardAPI, usersAPI } from '../../utils/api';
import { Users, Trophy, Calendar, Gamepad2, Clock, X, Plus, Edit, Trash, Mail } from 'lucide-react';

const HouseDashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [memberFormData, setMemberFormData] = useState({
    firstName: '',
    lastName: '',
    usn: '',
    email: '',
    password: '',
    role: 'student'
  });

  useEffect(() => {
    if (user?.house?._id) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    try {
      const [dashboardRes, membersRes] = await Promise.all([
        dashboardAPI.getHouseDashboard(user.house._id),
        usersAPI.getByHouse(user.house._id)
      ]);
      setData(dashboardRes.data.data);
      setMembers(membersRes.data.data);
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleMemberSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingMember) {
        await usersAPI.update(editingMember._id, memberFormData);
      } else {
        await usersAPI.create({ ...memberFormData, house: user.house._id, password: 'tempPassword123' });
      }
      fetchData();
      setShowMemberModal(false);
      setEditingMember(null);
      setMemberFormData({
        firstName: '',
        lastName: '',
        usn: '',
        email: '',
        role: 'student'
      });
    } catch (err) {
      console.error('Failed to save member:', err);
    }
  };

  const handleEditMember = (member) => {
    setEditingMember(member);
    setMemberFormData({
      firstName: member.firstName,
      lastName: member.lastName,
      usn: member.usn || '',
      email: member.email || '',
      role: member.role,
      password: ''
    });
    setShowMemberModal(true);
  };

  const handleDeleteMember = async (id) => {
    if (window.confirm('Are you sure you want to delete this member?')) {
      try {
        await usersAPI.delete(id);
        fetchData();
      } catch (err) {
        console.error('Failed to delete member:', err);
      }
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

  if (!user?.house) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">You are not assigned to any house yet.</p>
      </div>
    );
  }

  const house = data?.house;

  return (
    <div className="space-y-6">
      {/* House Header */}
      <div className={`bg-gradient-to-r ${getHouseColorClass(house?.color)} rounded-2xl p-8 text-white`}>
        <div>
          <h1 className="text-3xl font-bold mb-2">{house?.displayName} Dashboard</h1>
          <p className="opacity-90">House Information</p>
        </div>
        <div className="mt-6 flex gap-8">
          <div className="text-center">
            <p className="text-4xl font-bold">{house?.points || 0}</p>
            <p className="text-sm opacity-80">Points</p>
          </div>
          <div className="text-center">
            <p className="text-4xl font-bold">{members.length}</p>
            <p className="text-sm opacity-80">Members</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${getHouseColorClass(house?.color)}`}>
              <Trophy className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{house?.points || 0}</p>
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
              <p className="text-2xl font-bold text-gray-800">{members.length}</p>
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
              <p className="text-2xl font-bold text-gray-800">
                {data?.events?.length || 0}
              </p>
              <p className="text-sm text-gray-500">Events</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Gamepad2 className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">
                {data?.games?.length || 0}
              </p>
              <p className="text-sm text-gray-500">Games</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Upcoming Events */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Upcoming Events</h2>
          {data?.events && data.events.length > 0 ? (
            <div className="space-y-3">
              {data.events.map((event) => (
                <div key={event._id} className="p-3 bg-gray-50 rounded-lg">
                  <p className="font-medium text-gray-800">{event.name}</p>
                  <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                    <Clock className="w-4 h-4" />
                    <span>{new Date(event.date).toLocaleDateString()}</span>
                  </div>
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
          {data?.games && data.games.length > 0 ? (
            <div className="space-y-3">
              {data.games.map((game) => (
                <div key={game._id} className="p-3 bg-gray-50 rounded-lg">
                  <p className="font-medium text-gray-800">{game.name}</p>
                  <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                    <Clock className="w-4 h-4" />
                    <span>{new Date(game.date).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-4">No upcoming games</p>
          )}
        </div>
      </div>

      {/* Members List */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-800">House Members</h2>
          <button
            onClick={() => {
              setEditingMember(null);
              setMemberFormData({
                firstName: '',
                lastName: '',
                usn: '',
                email: '',
                role: 'student'
              });
              setShowMemberModal(true);
            }}
            className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
          >
            <Plus className="w-4 h-4" />
            Add Member
          </button>
        </div>
        {members.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {members.map((member) => (
              <div key={member._id} className="p-3 bg-gray-50 rounded-lg">
                <div className="flex justify-end gap-1 mb-2">
                  <button
                    onClick={() => handleEditMember(member)}
                    className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                    title="Edit"
                  >
                    <Edit className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => handleDeleteMember(member._id)}
                    className="p-1 text-red-600 hover:bg-red-50 rounded"
                    title="Delete"
                  >
                    <Trash className="w-3 h-3" />
                  </button>
                </div>
                <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-2">
                  <span className="font-medium text-gray-600">
                    {member.firstName.charAt(0)}{member.lastName.charAt(0)}
                  </span>
                </div>
                <p className="text-center font-medium text-gray-800 text-sm">
                  {member.firstName} {member.lastName}
                </p>
                {member.usn && (
                  <p className="text-center text-xs text-gray-500">{member.usn}</p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-4">No members found</p>
        )}
      </div>

      {/* Attendance Stats */}
      {data?.attendance && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Attendance Overview</h2>
          <div className="grid grid-cols-4 gap-4">
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <p className="text-2xl font-bold text-green-600">{data.attendance.present || 0}</p>
              <p className="text-sm text-gray-500">Present</p>
            </div>
            <div className="text-center p-4 bg-red-50 rounded-lg">
              <p className="text-2xl font-bold text-red-600">{data.attendance.absent || 0}</p>
              <p className="text-sm text-gray-500">Absent</p>
            </div>
            <div className="text-center p-4 bg-yellow-50 rounded-lg">
              <p className="text-2xl font-bold text-yellow-600">{data.attendance.late || 0}</p>
              <p className="text-sm text-gray-500">Late</p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <p className="text-2xl font-bold text-gray-600">{data.attendance.total || 0}</p>
              <p className="text-sm text-gray-500">Total</p>
            </div>
          </div>
        </div>
      )}

      {/* Member Modal */}
      {showMemberModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-800">
                {editingMember ? 'Edit Member' : 'Add New Member'}
              </h2>
              <button
                onClick={() => setShowMemberModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleMemberSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                  <input
                    type="text"
                    value={memberFormData.firstName}
                    onChange={(e) => setMemberFormData({ ...memberFormData, firstName: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                  <input
                    type="text"
                    value={memberFormData.lastName}
                    onChange={(e) => setMemberFormData({ ...memberFormData, lastName: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">USN</label>
                <input
                  type="text"
                  value={memberFormData.usn}
                  onChange={(e) => setMemberFormData({ ...memberFormData, usn: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  placeholder="Enter USN"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="email"
                    value={memberFormData.email}
                    onChange={(e) => setMemberFormData({ ...memberFormData, email: e.target.value })}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg"
                    placeholder="Enter email"
                    required
                  />
                </div>
              </div>
              {!editingMember && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                  <input
                    type="password"
                    value={memberFormData.password || ''}
                    onChange={(e) => setMemberFormData({ ...memberFormData, password: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    placeholder="Enter password"
                    required
                  />
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                <select
                  value={memberFormData.role}
                  onChange={(e) => setMemberFormData({ ...memberFormData, role: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="student">Student</option>
                </select>
              </div>
              <div className="flex gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => setShowMemberModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  {editingMember ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default HouseDashboard;