import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Wand2, Edit2, Plus, Palette, RefreshCw } from 'lucide-react';
import SceneEditor from './SceneEditor';
import { Scene, Story } from '../types';

interface StoryEditorProps {
  story: Story;
  onUpdate: (updatedStory: Partial<Story>) => void;
  onGenerateText: () => void;
  onGenerateIllustration: (sceneNumber: number, prompt: string) => void;
  onEditIllustration: (sceneNumber: number, imageUrl: string, editPrompt: string) => void;
  onRegenerateScene: (
    sceneNumber: number,
    data: { newTextPrompt?: string; newImagePrompt?: string; regenerateText?: boolean; regenerateImage?: boolean }
  ) => void;
  isGenerating: boolean;
  onLoadStory: () => void;
}

export const StoryEditor: React.FC<StoryEditorProps> = ({
  story,
  onUpdate,
  onGenerateText,
  onGenerateIllustration,
  onEditIllustration,
  onRegenerateScene,
  isGenerating,
  onLoadStory,
}) => {
  const [activeTab, setActiveTab] = useState<'details' | 'content' | 'scenes' | 'theme'>('details');
  const [sceneImagePrompts, setSceneImagePrompts] = useState<Record<number, string>>({});
  const [sceneEditPrompts, setSceneEditPrompts] = useState<Record<number, string>>({});
  const [sceneTextPrompts, setSceneTextPrompts] = useState<Record<number, string>>({});
  const [generatingScene, setGeneratingScene] = useState<number | null>(null);

  const tabs = [
    { id: 'details', label: 'Story Details', icon: Edit2 },
    { id: 'content', label: 'Full Story', icon: Wand2 },
    { id: 'scenes', label: 'Scenes Editor', icon: Plus },
    { id: 'theme', label: 'Theme & Colors', icon: Palette },
  ];

  const genreColors = {
    fantasy: { gradient: 'from-purple-500 to-pink-600', light: 'bg-purple-50', text: 'text-purple-700' },
    'sci-fi': { gradient: 'from-cyan-400 to-blue-600', light: 'bg-cyan-50', text: 'text-cyan-700' },
    mystery: { gradient: 'from-gray-600 to-slate-800', light: 'bg-gray-100', text: 'text-gray-700' },
    adventure: { gradient: 'from-orange-500 to-red-600', light: 'bg-orange-50', text: 'text-orange-700' },
    romance: { gradient: 'from-pink-500 to-rose-600', light: 'bg-pink-50', text: 'text-pink-700' },
    horror: { gradient: 'from-red-700 to-black', light: 'bg-red-50', text: 'text-red-800' },
    general: { gradient: 'from-indigo-500 to-purple-600', light: 'bg-indigo-50', text: 'text-indigo-700' },
  };

  const colors = genreColors[story.genre as keyof typeof genreColors] || genreColors.general;

  useEffect(() => {
  if (story.scenes && story.scenes.length > 0) {
    const initialPrompts: Record<number, string> = {};
    story.scenes.forEach(scene => {
      if (scene.imagePrompt && !sceneImagePrompts[scene.sceneNumber]) {
        initialPrompts[scene.sceneNumber] = scene.imagePrompt;
      }
    });
    if (Object.keys(initialPrompts).length > 0) {
      setSceneImagePrompts(prev => ({ ...initialPrompts, ...prev }));
    }
  }
}, [story.scenes]);

  const handleChange = (field: keyof Story, value: any) => {
    onUpdate({ [field]: value });
  };

  const handleGenerateSceneImage = async (sceneNumber: number) => {
    const prompt = sceneImagePrompts[sceneNumber] || '';
    if (!prompt.trim()) return alert('Enter an image prompt!');

    setGeneratingScene(sceneNumber);
    try {
      await onGenerateIllustration(sceneNumber, prompt);
      setSceneImagePrompts(prev => ({ ...prev, [sceneNumber]: '' }));
      onLoadStory();
    } finally {
      setGeneratingScene(null);
    }
  };

  const handleEditSceneImage = async (sceneNumber: number) => {
    const editPrompt = sceneEditPrompts[sceneNumber] || '';
    const scene = story.scenes.find(s => s.sceneNumber === sceneNumber);
    if (!editPrompt || !scene?.imageUrl) return alert('Add edit prompt and ensure image exists');

    setGeneratingScene(sceneNumber);
    try {
      await onEditIllustration(sceneNumber, scene.imageUrl, editPrompt);
      setSceneEditPrompts(prev => ({ ...prev, [sceneNumber]: '' }));
      onLoadStory();
    } finally {
      setGeneratingScene(null);
    }
  };

  const handleRegenerateText = async (sceneNumber: number) => {
    const prompt = sceneTextPrompts[sceneNumber];
    if (!prompt) return alert('Write a new text prompt');

    setGeneratingScene(sceneNumber);
    try {
      await onRegenerateScene(sceneNumber, { newTextPrompt: prompt, regenerateText: true });
      setSceneTextPrompts(prev => ({ ...prev, [sceneNumber]: '' }));
      onLoadStory();
    } finally {
      setGeneratingScene(null);
    }
  };

  const handleRegenerateImage = async (sceneNumber: number) => {
    const prompt = sceneImagePrompts[sceneNumber];
    if (!prompt) return alert('Write a new image prompt');

    setGeneratingScene(sceneNumber);
    try {
      await onRegenerateScene(sceneNumber, { newImagePrompt: prompt, regenerateImage: true });
      setSceneImagePrompts(prev => ({ ...prev, [sceneNumber]: '' }));
      onLoadStory();
    } finally {
      setGeneratingScene(null);
    }
  };

  return (
    <div className="h-full flex flex-col bg-gradient-to-br from-purple-900 via-pink-900 to-indigo-900 text-white">
      {/* Vibrant Tab Bar */}
      <div className="flex bg-black/40 backdrop-blur-xl border-b border-white/10">
        {tabs.map((tab) => (
          <motion.button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex-1 py-5 px-8 font-bold text-lg transition-all relative overflow-hidden ${
              activeTab === tab.id ? 'text-white' : 'text-white/60 hover:text-white'
            }`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
          >
            <tab.icon className="inline-block w-5 h-5 mr-3" />
            {tab.label}
            {activeTab === tab.id && (
              <motion.div
                layoutId="activeTab"
                className={`absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r ${colors.gradient}`}
              />
            )}
          </motion.button>
        ))}
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-8">
        <AnimatePresence mode="wait">
          {activeTab === 'details' && (
            <motion.div key="details" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-8">
              <input
                value={story.title}
                onChange={e => handleChange('title', e.target.value)}
                className="w-full text-4xl font-bold bg-transparent border-0 outline-none placeholder-white/50"
                placeholder="Enter magical story title..."
              />
              <textarea
                value={story.description}
                onChange={e => handleChange('description', e.target.value)}
                rows={3}
                className="w-full text-lg bg-white/10 backdrop-blur-md rounded-2xl p-6 resize-none outline-none"
                placeholder="A short captivating description..."
              />
              <div className="grid grid-cols-2 gap-6">
                <select value={story.genre} onChange={e => handleChange('genre', e.target.value)} className="p-5 rounded-2xl bg-white/10 backdrop-blur-md text-lg">
                  {Object.keys(genreColors).map(g => <option key={g} value={g} className="capitalize">{g}</option>)}
                </select>
                <select value={story.ageGroup} onChange={e => handleChange('ageGroup', e.target.value)} className="p-5 rounded-2xl bg-white/10 backdrop-blur-md text-lg">
                  <option value="all-ages">All Ages</option>
                  <option value="kids">Kids (5-10)</option>
                  <option value="teen">Teens</option>
                  <option value="adult">Adults</option>
                </select>
              </div>
              {!story.content && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={onGenerateText}
                  disabled={isGenerating}
                  className="w-full py-6 bg-gradient-to-r from-pink-500 to-purple-600 rounded-3xl font-bold text-2xl shadow-2xl"
                >
                  {isGenerating ? '✨ Generating Magic...' : 'Generate Full Story ✨'}
                </motion.button>
              )}
            </motion.div>
          )}

          {activeTab === 'content' && (
            <motion.div key="content" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              <textarea
                value={story.content}
                onChange={e => handleChange('content', e.target.value)}
                rows={20}
                className="w-full p-8 bg-white/10 backdrop-blur-xl rounded-3xl font-serif text-lg leading-relaxed outline-none"
              />
              <motion.button
                whileHover={{ scale: 1.05 }}
                onClick={onGenerateText}
                className="w-full py-5 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl font-bold text-xl"
              >
                <RefreshCw className="inline mr-3" /> Regenerate Entire Story
              </motion.button>
            </motion.div>
          )}

          {activeTab === 'scenes' && (
            <motion.div key="scenes" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
              {story.scenes?.length > 0 ? (
                story.scenes.map(scene => (
                  <SceneEditor
                    key={scene.sceneNumber}
                    scene={scene}
                    genreGradient={colors.gradient}
                    textPrompt={sceneTextPrompts[scene.sceneNumber] || ''}
                    imagePrompt={sceneImagePrompts[scene.sceneNumber] || scene.imagePrompt || ''}
                    editPrompt={sceneEditPrompts[scene.sceneNumber] || ''}
                    onChangeTextPrompt={(n, v) => setSceneTextPrompts(prev => ({ ...prev, [n]: v }))}
                    onChangeImagePrompt={(n, v) => setSceneImagePrompts(prev => ({ ...prev, [n]: v }))}
                    onChangeEditPrompt={(n, v) => setSceneEditPrompts(prev => ({ ...prev, [n]: v }))}
                    onRegenerateText={handleRegenerateText}
                    onRegenerateImage={handleRegenerateImage}
                    onGenerateImage={handleGenerateSceneImage}
                    onEditImage={handleEditSceneImage}
                    isProcessing={generatingScene === scene.sceneNumber}
                  />
                ))
              ) : (
                <div className="text-center py-20 text-white/60">
                  <Wand2 className="w-24 h-24 mx-auto mb-6 opacity-30" />
                  <p className="text-2xl">Generate the story first to edit scenes!</p>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'theme' && (
            <motion.div key="theme" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20">
              <Palette className="w-32 h-32 mx-auto mb-8 text-white/30" />
              <h2 className="text-4xl font-bold mb-4">Custom Themes Coming Soon!</h2>
              <p className="text-xl text-white/70">Choose colors, fonts, borders, and magical effects</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};