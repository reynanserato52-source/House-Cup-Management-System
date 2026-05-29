import { useState, useEffect } from 'react';
import { eventsAPI, housesAPI } from '../../utils/api';
import { Calendar, Plus, Edit, Trash, Trophy } from 'lucide-react';

const AdminEvents = () => {
  const [events, setEvents] = useState([]);
  const [houses, setHouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: 'cultural',
    category: 'other',
    date: '',
    venue: '',
    status: 'upcoming'
  });
  // Winner management state
  const [showWinnerModal, setShowWinnerModal] = useState(false);
  const [winnerModalEvent, setWinnerModalEvent] = useState(null);
  const [winnerFormData, setWinnerFormData] = useState({
    houseId: '',
    participants: [],
    description: '',
    points: 0
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [eventsRes, housesRes] = await Promise.all([
        eventsAPI.getAll(),
        housesAPI.getAll()
      ]);
      setEvents(eventsRes.data.data);
      setHouses(housesRes.data.data);
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingEvent) {
        await eventsAPI.update(editingEvent._id, formData);
      } else {
        await eventsAPI.create(formData);
      }
      fetchData();
      setShowModal(false);
      resetForm();
    } catch (err) {
      console.error('Failed to save event:', err);
    }
  };

  const handleEdit = (event) => {
    setEditingEvent(event);
    setFormData({
      name: event.name,
      description: event.description,
      type: event.type,
      category: event.category,
      date: event.date.split('T')[0],
      venue: event.venue,
      status: event.status
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      try {
        await eventsAPI.delete(id);
        fetchData();
      } catch (err) {
        console.error('Failed to delete event:', err);
      }
    }
  };

  const resetForm = () => {
    setEditingEvent(null);
    setFormData({
      name: '',
      description: '',
      type: 'cultural',
      category: 'other',
      date: '',
      venue: '',
      status: 'upcoming'
    });
  };

  const handleResetWinnerForm = () => {
    setWinnerFormData({
      houseId: '',
      participants: [],
      description: '',
      points: 0
    });
  };

  const handleSetWinner = async (e) => {
    e.preventDefault();
    try {
      await eventsAPI.setWinner(winnerModalEvent._id, winnerFormData);
      fetchData();
      setShowWinnerModal(false);
      handleResetWinnerForm();
    } catch (err) {
      console.error('Failed to set winner:', err);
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Event Management</h1>
          <p className="text-gray-500">Manage events (Mr. & Ms. ACLC, dance troupes, etc.)</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Plus className="w-5 h-5" />
          Add Event
        </button>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {events.map((event) => (
          <div key={event._id} className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="h-24 bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center">
              <Calendar className="w-12 h-12 text-white" />
            </div>
            <div className="p-4">
              <div className="flex items-start justify-between mb-2">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(event.status)}`}>
                  {event.status}
                </span>
                <div className="flex gap-1">
                   <button onClick={() => handleEdit(event)} className="p-1 text-blue-600 hover:bg-blue-50 rounded">
                     <Edit className="w-4 h-4" />
                   </button>
                   <button onClick={() => {
                         // Find the house for this event's winner if exists
                         const winnerHouseId = event.winner?.house?._id || '';
                         const winnerParticipants = event.winner?.participants || [];
                         setWinnerFormData({
                           houseId: winnerHouseId,
                           participants: winnerParticipants,
                           description: event.winner?.description || '',
                           points: event.points || 0
                         });
                         setWinnerModalEvent(event);
                         setShowWinnerModal(true);
                       }} className="p-1 text-yellow-600 hover:bg-yellow-50 rounded">
                     <Trophy className="w-4 h-4" />
                   </button>
                   <button onClick={() => handleDelete(event._id)} className="p-1 text-red-600 hover:bg-red-50 rounded">
                     <Trash className="w-4 h-4" />
                   </button>
                 </div>
              </div>
              <h3 className="font-bold text-gray-800 mb-1">{event.name}</h3>
              <p className="text-sm text-gray-500 line-clamp-2 mb-2">{event.description}</p>
              <p className="text-sm text-gray-500">{new Date(event.date).toLocaleDateString()}</p>
            </div>
          </div>
        ))}
      </div>

       {showModal && (
         <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
           <div className="bg-white rounded-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
             <h2 className="text-xl font-bold text-gray-800 mb-4">
               {editingEvent ? 'Edit Event' : 'Add New Event'}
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
                     <option value="cultural">Cultural</option>
                     <option value="sports">Sports</option>
                     <option value="academic">Academic</option>
                     <option value="special">Special</option>
                     <option value="other">Other</option>
                   </select>
                 </div>
                 <div>
                   <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                   <select
                     value={formData.category}
                     onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                     className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                   >
                     <option value="mr_ms">Mr. & Ms. ACLC</option>
                     <option value="dance">Dance</option>
                     <option value="singing">Singing</option>
                     <option value="pageant">Pageant</option>
                     <option value="other">Other</option>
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
                   {editingEvent ? 'Update' : 'Create'}
                 </button>
               </div>
             </form>
           </div>
         </div>
       )}
       
       {showWinnerModal && (
         <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
           <div className="bg-white rounded-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
             <h2 className="text-xl font-bold text-gray-800 mb-4">
               Set Winner for {winnerModalEvent.name}
             </h2>
             <form onSubmit={handleSetWinner} className="space-y-4">
               <div>
                 <label className="block text-sm font-medium text-gray-700 mb-1">Winning House</label>
                 <select
                   value={winnerFormData.houseId}
                   onChange={(e) => setWinnerFormData({ ...winnerFormData, houseId: e.target.value })}
                   className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                   required
                 >
<option value="">Select a house</option>
                    {houses.map(house => (
                      <option key={house._id} value={house._id}>
                        {house.displayName} ({house.name})
                      </option>
                    ))}
                 </select>
               </div>
               <div>
                 <label className="block text-sm font-medium text-gray-700 mb-1">Participants</label>
                 <textarea
                   value={winnerFormData.participants.join(', ')}
                   onChange={(e) => {
                     const participants = e.target.value
                       .split(',')
                       .map(p => p.trim())
                       .filter(p => p.length > 0);
                     setWinnerFormData({ ...winnerFormData, participants });
                   }}
                   className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                   rows={3}
                   placeholder="Enter participant names separated by commas"
                 />
               </div>
               <div>
                 <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                 <textarea
                   value={winnerFormData.description}
                   onChange={(e) => setWinnerFormData({ ...winnerFormData, description: e.target.value })}
                   className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                   rows={3}
                 />
               </div>
               <div>
                 <label className="block text-sm font-medium text-gray-700 mb-1">Points Awarded</label>
                 <input
                   type="number"
                   value={winnerFormData.points}
                   onChange={(e) => setWinnerFormData({ ...winnerFormData, points: parseInt(e.target.value) || 0 })}
                   className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                   min="0"
                 />
               </div>
               <div className="flex gap-2 pt-4">
                 <button
                   type="button"
                   onClick={() => {
                     setShowWinnerModal(false);
                     handleResetWinnerForm();
                   }}
                   className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                 >
                   Cancel
                 </button>
                 <button
                   type="submit"
                   className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                 >
                   Set Winner
                 </button>
               </div>
             </form>
           </div>
         </div>
       )}
    </div>
  );
};

export default AdminEvents;
