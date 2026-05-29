import { useState, useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { housesAPI } from '../utils/api';
import { Users, Trophy, Calendar, TrendingUp } from 'lucide-react';

const HouseDetail = () => {
  const { id } = useParams();
  const [house, setHouse] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHouse();
  }, [id]);

  const fetchHouse = async () => {
    try {
      const response = await housesAPI.getOne(id);
      setHouse(response.data.data);
    } catch (err) {
      console.error('Failed to fetch house:', err);
    } finally {
      setLoading(false);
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

  const getHouseTextColorClass = (color) => {
    const colors = {
      'blue': 'text-house-blue',
      'green': 'text-house-green',
      'yellow': 'text-house-yellow',
      'orange': 'text-house-orange',
      'red': 'text-house-red'
    };
    return colors[color] || 'text-gray-500';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!house) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">House not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className={`bg-gradient-to-r ${getHouseColorClass(house.color)} rounded-2xl p-8 text-white`}>
        <div className="flex items-center gap-6">
          <div className="w-24 h-24 bg-white/20 rounded-2xl flex items-center justify-center">
            <span className="text-5xl font-bold">{house.name.charAt(0)}</span>
          </div>
          <div>
            <h1 className="text-3xl font-bold">{house.displayName}</h1>
            <p className="opacity-90">{house.description}</p>
          </div>
        </div>
        <div className="mt-6 flex gap-8">
          <div className="text-center">
            <p className="text-4xl font-bold">{house.points}</p>
            <p className="text-sm opacity-80">Points</p>
          </div>
          <div className="text-center">
            <p className="text-4xl font-bold">{house.memberCount || house.members?.length || 0}</p>
            <p className="text-sm opacity-80">Members</p>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${getHouseColorClass(house.color)}`}>
              <Trophy className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{house.points}</p>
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
              <p className="text-2xl font-bold text-gray-800">{house.memberCount || house.members?.length || 0}</p>
              <p className="text-sm text-gray-500">Members</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">#1</p>
              <p className="text-sm text-gray-500">Rank</p>
            </div>
          </div>
        </div>
      </div>

      {/* Members */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">House Members</h2>
        {house.members && house.members.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {house.members.map((member) => (
              <div key={member._id} className="p-4 bg-gray-50 rounded-lg">
                <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center mx-auto mb-2">
                  <span className="font-semibold text-gray-600">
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
           <p className="text-gray-500 text-center py-8">No members found</p>
         )}
       </div>
     </div>
   );
};

export default HouseDetail;
