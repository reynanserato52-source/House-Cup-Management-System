import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dashboardAPI, housesAPI, eventsAPI, gamesAPI, newsAPI } from '../utils/api';
import {
  Trophy,
  Users,
  Calendar,
  Gamepad2,
  Clock,
  ChevronRight,
  Newspaper,
  Activity,
  BarChart3
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [overview, setOverview] = useState(null);
  const [rankings, setRankings] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [upcomingGames, setUpcomingGames] = useState([]);
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [overviewRes, rankingsRes, eventsRes, gamesRes, newsRes] = await Promise.all([
        dashboardAPI.getOverview(),
        housesAPI.getRankings(),
        eventsAPI.getAll({ upcoming: true }),
        gamesAPI.getAll({ upcoming: true }),
        newsAPI.getDashboard()
      ]);

      setOverview(overviewRes.data.data);
      setRankings(rankingsRes.data.data);
      setUpcomingEvents(eventsRes.data.data.slice(0, 3));
      setUpcomingGames(gamesRes.data.data.slice(0, 3));
      setNews(newsRes.data.data);
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">
          Welcome back, {user?.firstName}! 👋
        </h1>
        <p className="opacity-90">
          {user?.role === 'admin' && 'Manage the house cup competition from your dashboard'}
          {user?.role === 'student' && 'Track your house performance and upcoming events'}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Users}
          label="Total Students"
          value={overview?.statistics?.totalStudents || 0}
          color="blue"
        />
        <StatCard
          icon={Trophy}
          label="Houses"
          value={overview?.statistics?.totalHouses || 0}
          color="yellow"
        />
        <StatCard
          icon={Calendar}
          label="Events"
          value={overview?.statistics?.totalEvents || 0}
          color="green"
        />
        <StatCard
          icon={Gamepad2}
          label="Games"
          value={overview?.statistics?.totalGames || 0}
          color="purple"
        />
      </div>

      {/* Admin Quick Actions */}
      {user?.role === 'admin' && (
        <div className="grid md:grid-cols-3 gap-4">
          <Link to="/admin/houses" className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <Trophy className="w-6 h-6 text-yellow-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-800">Manage Houses</h3>
                <p className="text-sm text-gray-500">Add/manage houses and points</p>
              </div>
            </div>
          </Link>
          <Link to="/admin/games" className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Gamepad2 className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-800">Manage Games</h3>
                <p className="text-sm text-gray-500">Create/manages games and scores</p>
              </div>
            </div>
          </Link>
          <Link to="/admin/events" className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Calendar className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-800">Manage Events</h3>
                <p className="text-sm text-gray-500">Create and manage events</p>
              </div>
            </div>
          </Link>
        </div>
      )}

<div className="grid lg:grid-cols-2 gap-6">
        {/* House Rankings */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800">House Rankings</h2>
            <Link to="/houses" className="text-blue-600 text-sm hover:underline flex items-center gap-1">
              View All <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="space-y-3">
            {rankings.slice(0, 5).map((house, index) => (
              <div
                key={house._id}
                className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg"
              >
                <div className={`w-8 h-8 rounded-full ${getHouseColorClass(house.color)} flex items-center justify-center text-white font-bold`}>
                  {index + 1}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-800">{house.displayName}</p>
                  <p className="text-sm text-gray-500">{house.memberCount || 0} members</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-gray-800">{house.points}</p>
                  <p className="text-xs text-gray-500">points</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Events */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Upcoming Events</h2>
            <Link to="/events" className="text-blue-600 text-sm hover:underline flex items-center gap-1">
              View All <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="space-y-3">
            {upcomingEvents.map((event) => (
              <Link
                key={event._id}
                to={`/events/${event._id}`}
                className="block p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Calendar className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-800 truncate">{event.name}</p>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Clock className="w-4 h-4" />
                      <span>{new Date(event.date).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Upcoming Games */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Upcoming Games</h2>
            <Link to="/games" className="text-blue-600 text-sm hover:underline flex items-center gap-1">
              View All <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="space-y-3">
            {upcomingGames.map((game) => (
              <Link
                key={game._id}
                to={`/games/${game._id}`}
                className="block p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <Gamepad2 className="w-5 h-5 text-green-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-800 truncate">{game.name}</p>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Clock className="w-4 h-4" />
                      <span>{new Date(game.date).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Latest News */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Latest News</h2>
            <Link to="/news" className="text-blue-600 text-sm hover:underline flex items-center gap-1">
              View All <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="space-y-3">
            {news.slice(0, 3).map((item) => (
              <div key={item._id} className="p-3 bg-gray-50 rounded-lg">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                    <Newspaper className="w-5 h-5 text-yellow-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-800 truncate">{item.title}</p>
                    <p className="text-sm text-gray-500 line-clamp-2">{item.content}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ icon: Icon, label, value, color }) => {
  const colors = {
    blue: 'bg-blue-100 text-blue-600',
    yellow: 'bg-yellow-100 text-yellow-600',
    green: 'bg-green-100 text-green-600',
    purple: 'bg-purple-100 text-purple-600'
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-4">
      <div className="flex items-center gap-3">
        <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${colors[color]}`}>
          <Icon className="w-6 h-6" />
        </div>
        <div>
          <p className="text-2xl font-bold text-gray-800">{value}</p>
          <p className="text-sm text-gray-500">{label}</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
