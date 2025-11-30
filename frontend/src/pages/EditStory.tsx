import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { storiesAPI, exportsAPI } from '../utils/api';
import { Story } from '../types';
import { motion } from 'framer-motion';
import { Save, Share2, ArrowLeft, Download, Eye } from 'lucide-react';
import { StoryEditor } from '../components/StoryEditor';
import { pdf } from '@react-pdf/renderer';
import { StorybookPDF } from '../components/StoryBookPDF';
import { StorybookPreview } from '../components/StorybookPreview';

export const EditStory: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { token } = useAuth();
  const navigate = useNavigate();
  const [story, setStory] = useState<Story | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [previewMode, setPreviewMode] = useState<'split' | 'full'>('split');

  useEffect(() => {
    console.log("on edit story page")
    loadStory();
  }, [id, token]);

  useEffect(() => {
    if (story && !story.content && !generating && !loading) {
      handleGenerateText();
    }
  }, [story, loading]);

  const loadStory = async () => {
    try {
      const res = await storiesAPI.getById(token!, id!);
      setStory(res.story);
    } catch (error) {
      console.error('Failed to load story:', error);
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateText = async () => {
    if (!story) return;
    setGenerating(true);

    try {
      const res = await storiesAPI.generateText(token!, story._id);
      setStory(res.story);
    } catch (error) {
      alert('Failed to generate story text');
    } finally {
      setGenerating(false);
    }
  };

  const handleGenerateIllustration = async (sceneNumber: number, imagePrompt: string) => {
    if (!story) return;

    try {
      await storiesAPI.generateIllustration(token!, story._id, sceneNumber, imagePrompt);
      loadStory();
    } catch (error) {
      console.error('Failed to generate illustration:', error);
      throw error;
    }
  };

  const handleEditIllustration = async (sceneNumber: number, imageUrl: string, editPrompt: string) => {
    if (!story) return;

    try {
      await storiesAPI.editIllustration(token!, story._id, sceneNumber, imageUrl, editPrompt);
      loadStory();
    } catch (error) {
      console.error('Failed to edit illustration:', error);
      throw error;
    }
  };

  const handleRegenerateScene = async (
    sceneNumber: number,
    data: {
      newTextPrompt?: string;
      newImagePrompt?: string;
      regenerateText?: boolean;
      regenerateImage?: boolean;
    }
  ) => {
    if (!story) return;

    try {
      await storiesAPI.regenerateScene(token!, story._id, sceneNumber, data);
      loadStory();
    } catch (error) {
      console.error('Failed to regenerate scene:', error);
      throw error;
    }
  };

  const handleUpdate = async (updatedStory: Partial<Story>) => {
    if (!story) return;
    setSaving(true);

    try {
      const res = await storiesAPI.update(token!, story._id, updatedStory);
      setStory(res.story);
    } catch (error) {
      alert('Failed to update story');
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!story) return;

    try {
      const res = await storiesAPI.publish(token!, story._id);
      setStory(res.story);
      const shareUrl = `${window.location.origin}/view/${res.story.shareLink}`;
      navigator.clipboard.writeText(shareUrl);
      alert(`Story published! Share link copied: ${shareUrl}`);
    } catch (error) {
      alert('Failed to publish story');
    }
  };

  if (loading || !story) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-16 h-16 border-4 border-t-transparent border-white rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 text-white overflow-hidden">
      {/* Header */}
      <motion.div
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="fixed top-0 left-0 right-0 h-16 bg-black/50 backdrop-blur-md z-50 flex items-center px-6 justify-between border-b border-white/10"
      >
        <div className="flex items-center gap-4">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/dashboard')}
            className="text-white hover:text-purple-300"
          >
            <ArrowLeft className="w-6 h-6" />
          </motion.button>
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-500">
            {story.title || 'Untitled Story'}
          </h1>
        </div>
        <div className="flex items-center gap-4">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setPreviewMode(previewMode === 'split' ? 'full' : 'split')}
            className="px-4 py-2 bg-purple-500/20 hover:bg-purple-500/30 rounded-lg flex items-center gap-2"
          >
            <Eye className="w-5 h-5" />
            {previewMode === 'split' ? 'Full Preview' : 'Split View'}
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            disabled={saving}
            onClick={() => handleUpdate(story)}
            className={`px-4 py-2 bg-blue-500 hover:bg-blue-600 rounded-lg flex items-center gap-2 ${saving ? 'opacity-50' : ''}`}
          >
            <Save className="w-5 h-5" />
            Save
          </motion.button>
          {!story.isPublished ? (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handlePublish}
              className="px-4 py-2 bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 rounded-lg flex items-center gap-2"
            >
              <Share2 className="w-5 h-5" />
              Publish & Share
            </motion.button>
          ) : (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                const shareUrl = `${window.location.origin}/view/${story.shareLink}`;
                navigator.clipboard.writeText(shareUrl);
                alert('Share link copied!');
              }}
              className="px-4 py-2 bg-green-500 hover:bg-green-600 rounded-lg flex items-center gap-2"
            >
              <Share2 className="w-5 h-5" />
              Copy Share Link
            </motion.button>
          )}
          {/* <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={async () => {
              try {
                const res = await exportsAPI.exportPDF(token!, story._id);
                window.open(res.export.fileUrl || res.export.fileURL, '_blank');
              } catch (err) {
                alert('Failed to export PDF');
              }
            }}
            className="px-4 py-2 bg-yellow-500 hover:bg-yellow-600 rounded-lg flex items-center gap-2"
          >
            <Download className="w-5 h-5" />
            Export PDF
          </motion.button> */}
          <motion.button
  whileHover={{ scale: 1.05 }}
  whileTap={{ scale: 0.95 }}
  onClick={async () => {
    if (!story) return;

    try {
      const blob = await pdf(<StorybookPDF story={story} user={{ username: user?.username || 'Story Wizard' }} />).toBlob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${story.title.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'my_story'}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      alert('PDF generation failed. Please try again.');
      console.error(err);
    }
  }}
  className="px-6 py-3 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 rounded-xl flex items-center gap-3 text-white font-bold shadow-lg"
>
  <Download className="w-6 h-6" />
  Export as Beautiful PDF
</motion.button>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="flex h-screen pt-16">
        {previewMode === 'split' ? (
          <div className="flex w-full">
            {/* Left: Editor */}
            <div className="w-1/2 overflow-y-auto bg-black/30 backdrop-blur-md border-r border-white/10 p-6">
              <StoryEditor
                story={story}
                onUpdate={handleUpdate}
                onGenerateText={handleGenerateText}
                onGenerateIllustration={handleGenerateIllustration}
                onEditIllustration={handleEditIllustration}
                onRegenerateScene={handleRegenerateScene}
                isGenerating={generating}
                onLoadStory={loadStory}
              />
            </div>

            {/* Right: Preview */}
            <div className="w-1/2 overflow-hidden">
              <StorybookPreview story={story} scenes={story.scenes || []} />
            </div>
          </div>
        ) : (
          <div className="w-full overflow-hidden">
            <StorybookPreview story={story} scenes={story.scenes || []} />
          </div>
        )}
      </div>
    </div>
  );
};