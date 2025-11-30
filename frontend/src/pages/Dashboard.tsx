import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { storiesAPI } from '../utils/api';
import { Story } from '../types';
import { useNavigate, Link } from 'react-router-dom';
import { Plus, Trash2, Edit2, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

export const Dashboard: React.FC = () => {
  const { user, token } = useAuth();
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

    loadStories();
  }, [token]);

  const loadStories = async () => {
    try {
      const res = await storiesAPI.getAll(token!);
      setStories(res.stories);
    } catch (error) {
      console.error('Failed to load stories:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (storyId: string) => {
    if (!window.confirm('Are you sure you want to delete this story?')) return;

    try {
      await storiesAPI.delete(token!, storyId);
      setStories(stories.filter((s) => s._id !== storyId));
    } catch (error) {
      alert('Failed to delete story');
    }
  };

  const genreGradients: Record<string, string> = {
    fantasy: 'from-purple-400 to-indigo-600',
    'sci-fi': 'from-cyan-400 to-blue-600',
    mystery: 'from-slate-400 to-gray-600',
    adventure: 'from-orange-400 to-red-600',
    romance: 'from-pink-400 to-rose-600',
    horror: 'from-red-500 to-black',
    general: 'from-blue-400 to-blue-600',
  };

  const getGenreGradient = (genre: string) => {
    return genreGradients[genre] || genreGradients.general;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 py-12 px-4">
      {/* Animated Background Elements */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
        className="fixed -top-40 -right-40 w-80 h-80 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full opacity-10 blur-3xl"
      />
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 50, repeat: Infinity, ease: 'linear' }}
        className="fixed -bottom-40 -left-40 w-80 h-80 bg-gradient-to-r from-pink-500 to-red-600 rounded-full opacity-10 blur-3xl"
      />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-5xl font-bold text-white mb-2">My Stories</h1>
              <p className="text-gray-400">Welcome back, {user?.username}! 🎬</p>
            </div>
            <Link
              to="/create"
              className="bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white px-8 py-3 rounded-lg font-bold flex items-center gap-2 shadow-lg hover:shadow-2xl transition-all"
            >
              <Plus className="w-5 h-5" />
              <span>New Story</span>
            </Link>
          </div>
        </motion.div>

        {loading ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
              className="w-16 h-16 rounded-full border-4 border-purple-500 border-t-pink-500 mx-auto mb-4"
            />
            <p className="text-gray-300 text-lg">Loading your stories...</p>
          </motion.div>
        ) : stories.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-20"
          >
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-6xl mb-4 inline-block"
            >
              📚
            </motion.div>
            <p className="text-gray-300 text-xl mb-6">No stories yet. Create your first masterpiece!</p>
            <Link
              to="/create"
              className="bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white px-8 py-3 rounded-lg font-bold inline-flex items-center gap-2 shadow-lg hover:shadow-2xl transition-all"
            >
              <Sparkles className="w-5 h-5" />
              Create Story
            </Link>
          </motion.div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {stories.map((story, index) => (
              <motion.div
                key={story._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -5 }}
                className="group relative"
              >
                {/* Card with gradient border */}
                <div className={`relative bg-gradient-to-br ${getGenreGradient(story.genre)} p-0.5 rounded-2xl overflow-hidden`}>
                  <div className="bg-gray-900 rounded-2xl p-6 h-full relative overflow-hidden">
                    {/* Glow effect on hover */}
                    <motion.div
                      initial={{ opacity: 0 }}
                      whileHover={{ opacity: 1 }}
                      className={`absolute inset-0 bg-gradient-to-br ${getGenreGradient(story.genre)} opacity-0 group-hover:opacity-10 transition-opacity duration-300`}
                    />

                    {/* Header Background */}
                    <div
                      className={`absolute top-0 left-0 right-0 h-24 bg-gradient-to-br ${getGenreGradient(
                        story.genre
                      )} opacity-20`}
                    />

                    {/* Content */}
                    <div className="relative z-10">
                      {/* Genre Badge */}
                      <div className="flex items-center justify-between mb-3">
                        <span className={`text-xs px-3 py-1 rounded-full font-bold bg-gradient-to-r ${getGenreGradient(
                          story.genre
                        )} text-white`}>
                          {story.genre.toUpperCase()}
                        </span>
                        <span className={`text-xs px-3 py-1 rounded-full font-bold ${
                          story.status === 'published'
                            ? 'bg-green-500/20 text-green-300'
                            : 'bg-yellow-500/20 text-yellow-300'
                        }`}>
                          {story.status}
                        </span>
                      </div>

                      {/* Title */}
                      <h3 className="text-xl font-bold text-white mb-2 line-clamp-2 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-purple-400 group-hover:to-pink-600 transition-all">
                        {story.title}
                      </h3>

                      {/* Description */}
                      <p className="text-gray-400 text-sm mb-4 line-clamp-2">
                        {story.description || 'No description yet'}
                      </p>

                      {/* Stats */}
                      <div className="grid grid-cols-2 gap-3 mb-4 p-3 bg-gray-800/50 rounded-lg">
                        <div className="text-center">
                          <p className="text-2xl font-bold text-purple-400">{story.scenes?.length || 0}</p>
                          <p className="text-xs text-gray-400">Scenes</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-pink-400">{story.views || 0}</p>
                          <p className="text-xs text-gray-400">Views</p>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2">
                        <Link
                          to={`/edit/${story._id}`}
                          className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white px-3 py-2 rounded-lg font-bold flex items-center justify-center gap-1 transition-all transform hover:scale-105"
                        >
                          <Edit2 className="w-4 h-4" />
                          <span className="hidden sm:inline">Edit</span>
                        </Link>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleDelete(story._id)}
                          className="flex-1 bg-red-500/20 hover:bg-red-500/40 border border-red-500/50 text-red-300 hover:text-red-200 px-3 py-2 rounded-lg font-bold flex items-center justify-center gap-1 transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span className="hidden sm:inline">Delete</span>
                        </motion.button>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
