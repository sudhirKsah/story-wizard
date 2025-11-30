import React from 'react';
import { motion } from 'framer-motion';
import { Image, Edit3, Zap, RefreshCw, Type } from 'lucide-react';
import { Scene } from '../types';

interface SceneEditorProps {
  scene: Scene;
  genreGradient: string;
  textPrompt: string;
  imagePrompt: string;
  editPrompt: string;
  onChangeTextPrompt: (n: number, v: string) => void;
  onChangeImagePrompt: (n: number, v: string) => void;
  onChangeEditPrompt: (n: number, v: string) => void;
  onRegenerateText: (n: number) => void;
  onRegenerateImage: (n: number) => void;
  onGenerateImage: (n: number) => void;
  onEditImage: (n: number) => void;
  isProcessing?: boolean;
}

const SceneEditor: React.FC<SceneEditorProps> = ({
  scene,
  genreGradient,
  textPrompt,
  imagePrompt,
  editPrompt,
  onChangeTextPrompt,
  onChangeImagePrompt,
  onChangeEditPrompt,
  onRegenerateText,
  onRegenerateImage,
  onGenerateImage,
  onEditImage,
  isProcessing,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/10 backdrop-blur-2xl rounded-3xl overflow-hidden shadow-2xl border border-white/20"
    >
      <div className={`h-4 bg-gradient-to-r ${genreGradient}`} />
      <div className="p-8">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h3 className="text-3xl font-bold text-white">Scene {scene.sceneNumber}</h3>
            <p className="text-white/70 mt-1">Craft the perfect moment</p>
          </div>
          {scene.imageUrl ? (
            <img src={scene.imageUrl} alt="Scene" className="w-32 h-32 object-cover rounded-2xl shadow-xl" />
          ) : (
            <div className="w-32 h-32 bg-white/10 rounded-2xl flex items-center justify-center">
              <Image className="w-16 h-16 text-white/30" />
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div>
            <label className="text-sm font-bold text-white/80 flex items-center gap-2 mb-3">
              <Type className="w-5 h-5" /> Scene Text
            </label>
            <p className="p-6 bg-black/30 rounded-2xl text-lg font-serif leading-relaxed">{scene.text}</p>
          </div>

          <div>
            <label className="text-sm font-bold text-white/80 flex items-center gap-2 mb-3">
              <RefreshCw className="w-5 h-5" /> Regenerate Text
            </label>
            <div className="flex gap-3">
              <input
                value={textPrompt}
                onChange={e => onChangeTextPrompt(scene.sceneNumber, e.target.value)}
                placeholder="e.g., Make it more dramatic with thunder and rain..."
                className="flex-1 px-6 py-4 bg-white/10 rounded-2xl outline-none placeholder-white/40"
              />
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => onRegenerateText(scene.sceneNumber)}
                disabled={isProcessing}
                className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl font-bold"
              >
                <Zap className="inline w-5 h-5" /> Regenerate
              </motion.button>
            </div>
          </div>

          <div>
            <label className="text-sm font-bold text-white/80 flex items-center gap-2 mb-3">
              <Image className="w-5 h-5" /> New Illustration Prompt
            </label>
            <div className="flex gap-3">
              <textarea
                value={imagePrompt}
                onChange={e => onChangeImagePrompt(scene.sceneNumber, e.target.value)}
                rows={2}
                placeholder="A golden castle floating in pink clouds, vibrant colors, detailed..."
                className="flex-1 px-6 py-4 bg-white/10 rounded-2xl outline-none resize-none placeholder-white/40"
              />
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => onGenerateImage(scene.sceneNumber)}
                disabled={isProcessing}
                className="px-8 py-4 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl font-bold"
              >
                <Zap className="inline w-5 h-5" /> Generate
              </motion.button>
            </div>
          </div>

          {scene.imageUrl && (
            <>
              <div>
                <label className="text-sm font-bold text-white/80 flex items-center gap-2 mb-3">
                  <Edit3 className="w-5 h-5" /> Edit Existing Image
                </label>
                <div className="flex gap-3">
                  <input
                    value={editPrompt}
                    onChange={e => onChangeEditPrompt(scene.sceneNumber, e.target.value)}
                    placeholder="Add a rainbow, make it night time..."
                    className="flex-1 px-6 py-4 bg-white/10 rounded-2xl outline-none placeholder-white/40"
                  />
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => onEditImage(scene.sceneNumber)}
                    disabled={isProcessing}
                    className="px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-600 rounded-2xl font-bold"
                  >
                    <Edit3 className="inline w-5 h-5" /> Edit
                  </motion.button>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => onRegenerateImage(scene.sceneNumber)}
                disabled={isProcessing}
                className="w-full py-5 bg-gradient-to-r from-orange-500 to-red-600 rounded-2xl font-bold text-xl"
              >
                <RefreshCw className="inline mr-3" /> Completely New Image
              </motion.button>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default SceneEditor;