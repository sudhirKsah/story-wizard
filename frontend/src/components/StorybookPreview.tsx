import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, BookOpen } from 'lucide-react';
import { Scene, Story } from '../types';

interface StorybookPreviewProps {
  story: Story;
  scenes: Scene[];
}

export const StorybookPreview: React.FC<StorybookPreviewProps> = ({ story, scenes }) => {
  const [currentPage, setCurrentPage] = useState(0);

  const genreGradients = {
    fantasy: 'from-purple-600 via-pink-600 to-indigo-800',
    'sci-fi': 'from-cyan-600 via-blue-700 to-indigo-900',
    mystery: 'from-gray-700 via-slate-800 to-black',
    adventure: 'from-orange-600 via-red-700 to-yellow-600',
    romance: 'from-pink-600 via-rose-700 to-red-800',
    horror: 'from-red-800 via-purple-900 to-black',
    general: 'from-indigo-600 via-purple-700 to-pink-700',
  };

  const gradient = genreGradients[story.genre as keyof typeof genreGradients] || genreGradients.general;
  const pages = scenes.length > 0 ? scenes : [{ sceneNumber: 1, text: story.content || 'Your story will appear here...', imageUrl: null }];

  return (
    <div className={`h-full bg-gradient-to-br ${gradient} flex flex-col items-center justify-center p-12 relative overflow-hidden`}>
      <div className="absolute inset-0 bg-black/20" />
      
      <motion.div
        key={currentPage}
        initial={{ opacity: 0, scale: 0.9, rotateY: -15 }}
        animate={{ opacity: 1, scale: 1, rotateY: 0 }}
        exit={{ opacity: 0, scale: 0.9, rotateY: 15 }}
        transition={{ duration: 0.6, type: "spring" }}
        className="relative z-10 max-w-6xl w-full"
      >
        <div className="bg-white/10 backdrop-blur-2xl rounded-3xl shadow-4xl overflow-hidden border-4 border-white/30">
          <div className="grid md:grid-cols-2">
            {/* Illustration */}
            <div className="relative h-96 md:h-full min-h-96 bg-gradient-to-br from-black/40 to-transparent">
              {pages[currentPage].imageUrl ? (
                <img src={pages[currentPage].imageUrl} alt="Scene" className="w-full h-full object-cover" />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <BookOpen className="w-32 h-32 text-white/20" />
                </div>
              )}
              <div className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-black/80 to-transparent">
                <p className="text-white text-4xl font-bold drop-shadow-2xl">Scene {pages[currentPage].sceneNumber}</p>
              </div>
            </div>

            {/* Text */}
            <div className="p-12 md:p-16 flex flex-col justify-center bg-gradient-to-br from-white/5 to-transparent">
              {currentPage === 0 && scenes.length > 0 && (
                <h1 className="text-6xl font-bold text-white mb-8 drop-shadow-2xl">{story.title}</h1>
              )}
              <p className="text-2xl leading-relaxed text-white font-serif drop-shadow-lg">
                {pages[currentPage].text}
              </p>
              <div className="mt-12 text-white/70">
                <p className="text-sm">Page {currentPage + 1} of {pages.length}</p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Navigation */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-8">
        <motion.button
          whileHover={{ scale: 1.2 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
          disabled={currentPage === 0}
          className={`p-5 rounded-full bg-white/20 backdrop-blur-xl ${currentPage === 0 ? 'opacity-50' : 'hover:bg-white/40'}`}
        >
          <ChevronLeft className="w-8 h-8" />
        </motion.button>

        <div className="flex gap-3">
          {pages.map((_, i) => (
            <motion.div
              key={i}
              onClick={() => setCurrentPage(i)}
              className={`w-3 h-3 rounded-full cursor-pointer transition-all ${i === currentPage ? 'bg-white w-12' : 'bg-white/40'}`}
              whileHover={{ scale: 1.5 }}
            />
          ))}
        </div>

        <motion.button
          whileHover={{ scale: 1.2 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setCurrentPage(Math.min(pages.length - 1, currentPage + 1))}
          disabled={currentPage === pages.length - 1}
          className={`p-5 rounded-full bg-white/20 backdrop-blur-xl ${currentPage === pages.length - 1 ? 'opacity-50' : 'hover:bg-white/40'}`}
        >
          <ChevronRight className="w-8 h-8" />
        </motion.button>
      </div>
    </div>
  );
};