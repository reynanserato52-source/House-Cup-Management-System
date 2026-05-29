import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { housesAPI } from '../utils/api';
import { Trophy, Users, ChevronRight } from 'lucide-react';

const Houses = () => {
  const [houses, setHouses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHouses();
  }, []);

  const fetchHouses = async () => {
    try {
      const response = await housesAPI.getRankings();
      setHouses(response.data.data);
    } catch (err) {
      console.error('Failed to fetch houses:', err);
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

  const getHouseBorderClass = (color) => {
    const colors = {
      'blue': 'border-house-blue',
      'green': 'border-house-green',
      'yellow': 'border-house-yellow',
      'orange': 'border-house-orange',
      'red': 'border-house-red'
    };
    return colors[color] || 'border-gray-300';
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
          <h1 className="text-2xl font-bold text-gray-800">Houses</h1>
          <p className="text-gray-500">All five competing houses</p>
        </div>
      </div>

      {/* House Rankings */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="p-4 border-b bg-gray-50">
          <h2 className="font-semibold text-gray-800 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-500" />
            House Rankings
          </h2>
        </div>
        <div className="divide-y">
          {houses.map((house, index) => (
            <Link
              key={house._id}
              to={`/houses/${house._id}`}
              className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors"
            >
              <div className={`w-10 h-10 rounded-full ${getHouseColorClass(house.color)} flex items-center justify-center text-white font-bold`}>
                {index + 1}
              </div>
              <div className={`w-16 h-16 rounded-xl ${getHouseColorClass(house.color)} flex items-center justify-center`}>
                <span className="text-white text-2xl font-bold">
                  {house.name.charAt(0)}
                </span>
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-800">{house.displayName}</h3>
                <p className="text-sm text-gray-500">{house.description || `${house.memberCount || 0} members`}</p>
              </div>
              <div className="text-center px-4">
                <p className={`text-2xl font-bold ${getHouseTextColorClass(house.color)}`}>
                  {house.points}
                </p>
                <p className="text-xs text-gray-500">points</p>
              </div>
              <div className="flex items-center gap-2 text-gray-400">
                <Users className="w-5 h-5" />
                <span className="text-sm">{house.memberCount || 0}</span>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </Link>
          ))}
        </div>
      </div>

      {/* House Cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {houses.map((house, index) => (
          <Link
            key={house._id}
            to={`/houses/${house._id}`}
            className={`bg-white rounded-xl shadow-sm overflow-hidden border-t-4 ${getHouseBorderClass(house.color)} card-hover`}
          >
            <div className={`h-24 ${getHouseColorClass(house.color)} flex items-center justify-center`}>
              <span className="text-white text-4xl font-bold">{house.name.charAt(0)}</span>
            </div>
            <div className="p-4">
              <h3 className="font-bold text-lg text-gray-800 mb-1">{house.displayName}</h3>
              <p className="text-sm text-gray-500 mb-4">{house.description}</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-gray-600">
                  <Users className="w-4 h-4" />
                  <span className="text-sm">{house.memberCount || 0} members</span>
                </div>
                <div className="text-right">
                  <p className={`font-bold text-lg ${getHouseTextColorClass(house.color)}`}>
                    {house.points}
                  </p>
                  <p className="text-xs text-gray-500">points</p>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Houses;
