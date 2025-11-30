import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { storiesAPI } from '../utils/api';
import { useNavigate } from 'react-router-dom';
import { Wand2, Sparkles, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

export const CreateStory: React.FC = () => {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    prompt: '',
    genre: 'general',
    ageGroup: 'all-ages',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const genreGradients: Record<string, string> = {
    general: 'from-blue-400 to-blue-600',
    fantasy: 'from-purple-400 to-indigo-600',
    'sci-fi': 'from-cyan-400 to-blue-600',
    mystery: 'from-slate-400 to-gray-600',
    adventure: 'from-orange-400 to-red-600',
    romance: 'from-pink-400 to-rose-600',
    horror: 'from-red-500 to-black',
  };

  const currentGradient = genreGradients[formData.genre] || genreGradients.general;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await storiesAPI.create(token!, formData);
      navigate(`/edit/${res.story._id}`);
    } catch (err: any) {
      setError(err.message || 'Failed to create story');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 py-12 px-4">
      {/* Animated Background Elements */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
        className="fixed -top-40 -right-40 w-80 h-80 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full opacity-10 blur-3xl"
      />
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
        className="fixed -bottom-40 -left-40 w-80 h-80 bg-gradient-to-r from-pink-500 to-red-600 rounded-full opacity-10 blur-3xl"
      />

      <div className="max-w-4xl mx-auto relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <button
            onClick={() => navigate('/dashboard')}
            className="mb-6 flex items-center gap-2 text-white/70 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Dashboard</span>
          </button>

          <div className="text-center">
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="inline-block mb-4"
            >
              <Sparkles className="w-12 h-12 text-yellow-400" />
            </motion.div>
            <h1 className="text-5xl font-bold text-white mb-3">Create Your Story</h1>
            <p className="text-xl text-gray-300">
              Let AI magic bring your imagination to life
            </p>
          </div>
        </motion.div>

        {/* Main Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="relative"
        >
          {/* Form Container with gradient border */}
          <div className={`relative bg-gradient-to-br ${currentGradient} p-1 rounded-2xl transition-all duration-500`}>
            <form
              onSubmit={handleSubmit}
              className="bg-gray-900 rounded-2xl p-8 space-y-6 backdrop-blur-xl"
            >
              {/* Error Message */}
              {error && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-red-500/20 border-2 border-red-500 text-red-200 p-4 rounded-lg flex items-start gap-3"
                >
                  <span className="text-xl">⚠️</span>
                  <span>{error}</span>
                </motion.div>
              )}

              {/* Story Title */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <label className="block text-lg font-bold text-white mb-3 flex items-center gap-2">
                  <span className="text-2xl">📖</span>
                  Story Title
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Give your story a captivating title..."
                  className="w-full px-4 py-3 bg-gray-800/50 border-2 border-gray-700 hover:border-gray-600 focus:border-purple-500 focus:outline-none rounded-xl text-white placeholder-gray-500 transition-all"
                  required
                />
              </motion.div>

              {/* Description */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
              >
                <label className="block text-lg font-bold text-white mb-3 flex items-center gap-2">
                  <span className="text-2xl">💭</span>
                  Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Briefly describe what your story is about..."
                  rows={3}
                  className="w-full px-4 py-3 bg-gray-800/50 border-2 border-gray-700 hover:border-gray-600 focus:border-purple-500 focus:outline-none rounded-xl text-white placeholder-gray-500 transition-all resize-none"
                />
              </motion.div>

              {/* Story Prompt */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <label className="block text-lg font-bold text-white mb-3 flex items-center gap-2">
                  <span className="text-2xl">✨</span>
                  Story Prompt
                </label>
                <textarea
                  name="prompt"
                  value={formData.prompt}
                  onChange={handleChange}
                  placeholder="Describe the story you want to create. Be as detailed and creative as possible..."
                  rows={5}
                  className="w-full px-4 py-3 bg-gray-800/50 border-2 border-gray-700 hover:border-gray-600 focus:border-purple-500 focus:outline-none rounded-xl text-white placeholder-gray-500 transition-all resize-none"
                  required
                />
                <p className="text-sm text-gray-400 mt-2 flex items-center gap-2">
                  <span>💡</span>
                  Tip: The more detailed your prompt, the better your story!
                </p>
              </motion.div>

              {/* Genre and Age Group */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45 }}
                className="grid md:grid-cols-2 gap-6"
              >
                <div>
                  <label className="block text-lg font-bold text-white mb-3 flex items-center gap-2">
                    <span className="text-2xl">🎭</span>
                    Genre
                  </label>
                  <select
                    name="genre"
                    value={formData.genre}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-800/50 border-2 border-gray-700 hover:border-gray-600 focus:border-purple-500 focus:outline-none rounded-xl text-white transition-all appearance-none cursor-pointer"
                  >
                    <option value="general">🌍 General</option>
                    <option value="fantasy">🧙 Fantasy</option>
                    <option value="sci-fi">🚀 Sci-Fi</option>
                    <option value="mystery">🔍 Mystery</option>
                    <option value="adventure">⛰️ Adventure</option>
                    <option value="romance">💕 Romance</option>
                    <option value="horror">👻 Horror</option>
                  </select>
                </div>

                <div>
                  <label className="block text-lg font-bold text-white mb-3 flex items-center gap-2">
                    <span className="text-2xl">👨‍👩‍👧</span>
                    Age Group
                  </label>
                  <select
                    name="ageGroup"
                    value={formData.ageGroup}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-800/50 border-2 border-gray-700 hover:border-gray-600 focus:border-purple-500 focus:outline-none rounded-xl text-white transition-all appearance-none cursor-pointer"
                  >
                    <option value="all-ages">👶 All Ages</option>
                    <option value="teen">👦 Teen (13+)</option>
                    <option value="adult">👨 Adult</option>
                  </select>
                </div>
              </motion.div>

              {/* Submit Button */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <motion.button
                  whileHover={{ scale: 1.02, boxShadow: '0 0 30px rgba(168, 85, 247, 0.5)' }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={loading}
                  className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all ${
                    loading
                      ? 'bg-gray-600 cursor-not-allowed opacity-50'
                      : `bg-gradient-to-r ${currentGradient} text-white hover:shadow-2xl shadow-lg`
                  }`}
                >
                  {loading ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                      />
                      <span>Creating Your Story...</span>
                    </>
                  ) : (
                    <>
                      <Wand2 className="w-6 h-6" />
                      <span>Create Story with AI</span>
                    </>
                  )}
                </motion.button>
              </motion.div>
            </form>
          </div>

          {/* Decorative Cards */}
          <div className="grid md:grid-cols-3 gap-4 mt-12">
            {[
              {
                icon: '⚡',
                title: 'Fast Generation',
                desc: 'Get your story in seconds',
              },
              {
                icon: '🎨',
                title: 'AI Illustrations',
                desc: 'Beautiful scene by scene images',
              },
              {
                icon: '📚',
                title: 'Your Library',
                desc: 'Build your personal storybook',
              },
            ].map((card, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 + i * 0.1 }}
                className="bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 rounded-xl p-6 text-center hover:border-purple-500 transition-all"
              >
                <div className="text-4xl mb-3">{card.icon}</div>
                <h3 className="text-white font-bold mb-1">{card.title}</h3>
                <p className="text-gray-400 text-sm">{card.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};
