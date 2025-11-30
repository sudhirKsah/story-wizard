import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { storiesAPI } from '../utils/api';
import { Story } from '../types';
import { Heart, Share2 } from 'lucide-react';

export const ViewStory: React.FC = () => {
  const { shareLink } = useParams<{ shareLink: string }>();
  const [story, setStory] = useState<Story | null>(null);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);

  useEffect(() => {
    loadStory();
  }, [shareLink]);

  const loadStory = async () => {
    try {
      const res = await storiesAPI.getPublic(shareLink!);
      setStory(res.story);
    } catch (error) {
      console.error('Failed to load story:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleShare = () => {
    const url = `${window.location.origin}/view/${story?.shareLink}`;
    navigator.clipboard.writeText(url);
    alert('Share link copied to clipboard!');
  };

  if (loading) {
    return <div className="text-center py-20">Loading...</div>;
  }

  if (!story) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-600 mb-4">Story not found</p>
      </div>
    );
  }

  const author = typeof story.userId === 'object' ? story.userId : null;

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="bg-gradient-to-br from-blue-400 to-blue-600 h-64"></div>

        <div className="p-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">{story.title}</h1>

          <div className="flex justify-between items-center mb-8">
            <div>
              {author && (
                <p className="text-gray-600">
                  By <span className="font-semibold">{author.username}</span>
                </p>
              )}
              <p className="text-sm text-gray-500">
                {story.views} views
              </p>
            </div>

            <div className="flex space-x-2">
              <button
                onClick={() => setLiked(!liked)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-semibold ${
                  liked
                    ? 'bg-red-100 text-red-600'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <Heart className={`w-5 h-5 ${liked ? 'fill-current' : ''}`} />
                <span>{liked ? 'Liked' : 'Like'}</span>
              </button>

              <button
                onClick={handleShare}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"
              >
                <Share2 className="w-5 h-5" />
                <span>Share</span>
              </button>
            </div>
          </div>

          {story.description && (
            <p className="text-lg text-gray-700 mb-8">{story.description}</p>
          )}

          <div className="prose max-w-none mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Story</h2>
            <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
              {story.content}
            </p>
          </div>

          {story.scenes && story.scenes.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Scenes</h2>
              <div className="grid md:grid-cols-2 gap-6">
                {story.scenes.map((scene, index) => (
                  <div key={index} className="bg-gray-50 rounded-lg overflow-hidden">
                    {scene.imageUrl && (
                      <img
                        src={scene.imageUrl}
                        alt={`Scene ${scene.sceneNumber}`}
                        className="w-full h-64 object-cover"
                      />
                    )}
                    <div className="p-4">
                      <h3 className="font-bold text-gray-900 mb-2">
                        Scene {scene.sceneNumber || index + 1}
                      </h3>
                      <p className="text-gray-700 text-sm">{scene.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8 pt-8 border-t flex space-x-3">
            {story.tags && story.tags.length > 0 && (
              <div>
                <p className="text-sm text-gray-600 mb-2">Tags:</p>
                <div className="flex flex-wrap gap-2">
                  {story.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-block bg-blue-100 text-blue-800 text-xs px-3 py-1 rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
