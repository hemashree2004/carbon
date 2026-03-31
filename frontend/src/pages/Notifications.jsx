import React, { useEffect, useState } from 'react';
import { getNotifications, markNotificationAsRead, markAllNotificationsAsRead } from '../services/notificationService';
import { apiFetch } from '../utils/api';
import NotificationItem from '../components/NotificationItem';
import LoadingSpinner from '../components/LoadingSpinner';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);
  const [activeFilter, setActiveFilter] = useState('All');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const userData = await apiFetch("/api/users/me");
        setUser(userData);
        if (userData) {
          const data = await getNotifications(userData.id);
          setNotifications(data || []);
        }
      } catch (err) {
        setError(err.message || "Failed to load notifications.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      await markNotificationAsRead(id);
      setNotifications(prev => 
        prev.map(n => n.id === id ? { ...n, read: true, isRead: true } : n)
      );
    } catch (err) {
      console.error("Failed to mark as read", err);
    }
  };

  const handleMarkAllRead = async () => {
    if (!user) return;
    try {
      await markAllNotificationsAsRead(user.id);
      setNotifications(prev => prev.map(n => ({ ...n, read: true, isRead: true })));
    } catch (err) {
      console.error("Failed to mark all as read", err);
    }
  };

  const filters = ['All', 'Unread', 'Goals', 'Badges', 'Leaderboard', 'Emissions', 'Purchases'];

  const filteredNotifications = notifications.filter(n => {
    const isRead = n.read || n.isRead;
    if (activeFilter === 'All') return true;
    if (activeFilter === 'Unread') return !isRead;
    if (activeFilter === 'Goals') return n.type?.toUpperCase() === 'GOAL' || n.type?.toUpperCase() === 'SUCCESS';
    if (activeFilter === 'Badges') return n.type?.toUpperCase() === 'BADGE';
    if (activeFilter === 'Leaderboard') return n.type?.toUpperCase() === 'LEADERBOARD';
    if (activeFilter === 'Emissions') return n.type?.toUpperCase() === 'EMISSION';
    if (activeFilter === 'Purchases') return n.type?.toUpperCase() === 'PURCHASE' || n.title?.toLowerCase().includes('purchase');
    return true;
  });

  if (loading) return <LoadingSpinner message="Retrieving your updates..." />;

  const unreadCount = notifications.filter(n => !(n.read || n.isRead)).length;

  return (
    <div className="max-w-4xl mx-auto py-10 px-4">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-4xl font-black text-green-900 flex items-center gap-3">
            <span className="text-3xl">🔔</span> Notifications
          </h1>
          <p className="text-green-700 mt-1 font-medium italic opacity-80">Stay updated on your goals, badges, rankings, and eco marketplace activity.</p>
        </div>
        <div className="bg-green-600 text-white px-5 py-2 rounded-2xl shadow-lg flex items-center gap-2 font-bold animate-bounce">
          <span>{unreadCount} unread</span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8 bg-white/50 p-2 rounded-[24px] backdrop-blur-sm border border-green-100/50 shadow-sm">
        <div className="flex flex-wrap gap-2">
          {filters.map(filter => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`px-5 py-2 rounded-xl text-sm font-bold transition-all duration-300 ${
                activeFilter === filter 
                ? 'bg-green-700 text-white shadow-md scale-105' 
                : 'bg-white text-green-700 hover:bg-green-50'
              }`}
            >
              {filter === 'Unread' && <span className="mr-2 inline-block w-2 h-2 bg-red-400 rounded-full"></span>}
              {filter}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <button 
            onClick={handleMarkAllRead}
            className="text-xs font-bold text-green-800 hover:bg-green-100 px-3 py-2 rounded-lg border border-green-200 transition-colors"
          >
            ✓ Mark all read
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-2xl mb-8 border border-red-100 text-sm font-medium flex items-center gap-2">
          <span>⚠️</span> {error}
        </div>
      )}

      {/* Notifications List */}
      <div className="grid gap-4">
        {filteredNotifications.length === 0 ? (
          <div className="text-center py-24 bg-white/40 rounded-[40px] border-2 border-dashed border-green-200 shadow-inner">
            <span className="text-6xl block mb-4 animate-pulse">📪</span>
            <h3 className="text-xl font-bold text-green-800">No {activeFilter === 'All' ? '' : activeFilter.toLowerCase()} notifications</h3>
            <p className="text-green-600 mt-2">You're all caught up for now!</p>
          </div>
        ) : (
          filteredNotifications.map(n => (
            <NotificationItem 
              key={n.id} 
              notification={n} 
              onMarkAsRead={handleMarkAsRead} 
            />
          ))
        )}
      </div>
    </div>
  );
};

export default Notifications;
