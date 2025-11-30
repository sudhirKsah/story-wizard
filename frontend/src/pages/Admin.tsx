import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { adminAPI } from '../utils/api';
import { useNavigate } from 'react-router-dom';
import { Users, BookOpen, Ban, Trash2 } from 'lucide-react';

interface UserData {
  _id: string;
  username: string;
  email: string;
  role: string;
  isBlocked: boolean;
}

export const Admin: React.FC = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState<UserData[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'stats' | 'users'>('stats');

  useEffect(() => {
    if (user?.role !== 'admin') {
      navigate('/');
      return;
    }

    loadData();
  }, [user, token]);

  const loadData = async () => {
    try {
      const [usersRes, statsRes] = await Promise.all([
        adminAPI.getUsers(token!, 1, 20),
        adminAPI.getDashboardStats(token!),
      ]);

      setUsers(usersRes.users);
      setStats(statsRes.stats);
    } catch (error) {
      console.error('Failed to load admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBlockUser = async (userId: string) => {
    try {
      await adminAPI.blockUser(token!, userId);
      setUsers(users.map((u) => (u._id === userId ? { ...u, isBlocked: true } : u)));
    } catch (error) {
      alert('Failed to block user');
    }
  };

  const handleUnblockUser = async (userId: string) => {
    try {
      await adminAPI.unblockUser(token!, userId);
      setUsers(users.map((u) => (u._id === userId ? { ...u, isBlocked: false } : u)));
    } catch (error) {
      alert('Failed to unblock user');
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!window.confirm('Are you sure you want to delete this user and all their stories?')) return;

    try {
      await adminAPI.deleteUser(token!, userId);
      setUsers(users.filter((u) => u._id !== userId));
    } catch (error) {
      alert('Failed to delete user');
    }
  };

  if (loading) {
    return <div className="text-center py-20">Loading...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Admin Dashboard</h1>

      <div className="flex space-x-2 mb-8">
        <button
          onClick={() => setTab('stats')}
          className={`px-4 py-2 rounded-lg font-semibold ${
            tab === 'stats'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
          }`}
        >
          Statistics
        </button>
        <button
          onClick={() => setTab('users')}
          className={`px-4 py-2 rounded-lg font-semibold ${
            tab === 'users'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
          }`}
        >
          Users
        </button>
      </div>

      {tab === 'stats' && stats && (
        <div className="grid md:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <Users className="w-8 h-8 text-blue-600 mb-2" />
            <h3 className="text-gray-600 text-sm mb-1">Total Users</h3>
            <p className="text-3xl font-bold text-gray-900">{stats.totalUsers}</p>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <Ban className="w-8 h-8 text-red-600 mb-2" />
            <h3 className="text-gray-600 text-sm mb-1">Blocked Users</h3>
            <p className="text-3xl font-bold text-gray-900">{stats.blockedUsers}</p>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <BookOpen className="w-8 h-8 text-green-600 mb-2" />
            <h3 className="text-gray-600 text-sm mb-1">Total Stories</h3>
            <p className="text-3xl font-bold text-gray-900">{stats.totalStories}</p>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <BookOpen className="w-8 h-8 text-purple-600 mb-2" />
            <h3 className="text-gray-600 text-sm mb-1">Published Stories</h3>
            <p className="text-3xl font-bold text-gray-900">{stats.publishedStories}</p>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Username
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Role
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-gray-900">{u.username}</td>
                  <td className="px-6 py-4 text-gray-600">{u.email}</td>
                  <td className="px-6 py-4">
                    <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded">
                      {u.role}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`text-xs px-2 py-1 rounded ${
                        u.isBlocked
                          ? 'bg-red-100 text-red-800'
                          : 'bg-green-100 text-green-800'
                      }`}
                    >
                      {u.isBlocked ? 'Blocked' : 'Active'}
                    </span>
                  </td>
                  <td className="px-6 py-4 space-x-2">
                    {u.isBlocked ? (
                      <button
                        onClick={() => handleUnblockUser(u._id)}
                        className="text-xs bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
                      >
                        Unblock
                      </button>
                    ) : (
                      <button
                        onClick={() => handleBlockUser(u._id)}
                        className="text-xs bg-yellow-600 text-white px-3 py-1 rounded hover:bg-yellow-700"
                      >
                        Block
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteUser(u._id)}
                      className="text-xs bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
