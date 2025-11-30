import Story from '../models/Story.js';
import Illustration from '../models/Illustration.js';
import axios from 'axios';
import crypto from 'crypto';

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

// Optional: Auto-generate illustrations after text generation
const AUTO_GENERATE_ILLUSTRATIONS = process.env.AUTO_GENERATE_ILLUSTRATIONS === 'true';

export const createStory = async (req, res, next) => {
  try {
    const { title, description, prompt, genre, ageGroup } = req.body;

    if (!title || !prompt) {
      return res.status(400).json({ message: 'Please provide title and prompt' });
    }

    const story = await Story.create({
      userId: req.user.id,
      title,
      description: description || '',
      prompt,
      genre: genre || 'general',
      ageGroup: ageGroup || 'all-ages',
      status: 'draft',
    });

    res.status(201).json({ success: true, story });
  } catch (error) {
    next(error);
  }
};

export const generateStoryText = async (req, res, next) => {
  try {
    const { storyId } = req.params;
    const story = await Story.findById(storyId);

    if (!story) return res.status(404).json({ message: 'Story not found' });
    if (story.userId.toString() !== req.user.id)
      return res.status(403).json({ message: 'Not authorized' });

    const response = await axios.post(`${AI_SERVICE_URL}/generate_text`, {
      prompt: story.prompt,
      genre: story.genre,
      ageGroup: story.ageGroup,
    });

    const { text, scenes } = response.data;

    story.content = text || '';
    story.scenes = scenes.map((scene) => ({
      sceneNumber: scene.sceneNumber,
      text: scene.text || '',
      imagePrompt: scene.imagePrompt || '',
      imageUrl: null,
    }));

    await story.save();

    // Auto-generate illustrations if enabled
    if (AUTO_GENERATE_ILLUSTRATIONS && scenes.length > 0) {
      for (const scene of story.scenes) {
        await generateSceneIllustration(storyId, scene.sceneNumber, scene.imagePrompt, req.user.id);
      }
      const populatedStory = await Story.findById(storyId).populate('illustrations');
      return res.status(200).json({ success: true, story: populatedStory });
    }

    res.status(200).json({ success: true, story });
  } catch (error) {
    console.error('Error generating story text:', error.response?.data || error.message);
    res.status(500).json({ message: 'Failed to generate story text' });
  }
};

// Reusable helper to generate a single illustration
const generateSceneIllustration = async (storyId, sceneNumber, imagePrompt, userId) => {
  if (!imagePrompt) return;

  try {
    const story = await Story.findById(storyId);
    if (!story || story.userId.toString() !== userId) return;

    const response = await axios.post(`${AI_SERVICE_URL}/generate_image`, {
      prompt: imagePrompt,
      style: 'vibrant digital illustration',
    });

    const { imageUrl, s3Key } = response.data;

    const illustration = await Illustration.create({
      storyId,
      sceneNumber: parseInt(sceneNumber),
      prompt: imagePrompt,
      imageUrl,
      s3Key,
      style: story.genre,
      status: 'generated',
    });

    story.illustrations.push(illustration._id);

    // Update scene's imageUrl
    const sceneIdx = story.scenes.findIndex((s) => s.sceneNumber === parseInt(sceneNumber));
    if (sceneIdx !== -1) story.scenes[sceneIdx].imageUrl = imageUrl;

    await story.save();
  } catch (err) {
    console.error(`Failed to generate image for scene ${sceneNumber}:`, err.message);
  }
};

export const generateIllustration = async (req, res, next) => {
  try {
    const { storyId, sceneNumber } = req.params;
    const { imagePrompt } = req.body;

    const story = await Story.findById(storyId);
    if (!story) return res.status(404).json({ message: 'Story not found' });
    if (story.userId.toString() !== req.user.id)
      return res.status(403).json({ message: 'Not authorized' });

    await generateSceneIllustration(storyId, sceneNumber, imagePrompt, req.user.id);

    const updatedStory = await Story.findById(storyId).populate('illustrations');
    res.status(200).json({ success: true, story: updatedStory });
  } catch (error) {
    console.error('Illustration generation failed:', error);
    res.status(500).json({ message: 'Failed to generate illustration' });
  }
};

export const editIllustration = async (req, res, next) => {
  try {
    const { storyId, sceneNumber } = req.params;
    const { imageUrl, prompt: newPrompt } = req.body;

    const story = await Story.findById(storyId);
    if (!story) return res.status(404).json({ message: 'Story not found' });
    if (story.userId.toString() !== req.user.id)
      return res.status(403).json({ message: 'Not authorized' });

    const response = await axios.post(`${AI_SERVICE_URL}/edit_image`, {
      imageUrl,
      prompt: newPrompt,
      style: 'vibrant digital illustration',
    });

    const { imageUrl: newImageUrl, s3Key } = response.data;

    // Update or create illustration
    let illustration = await Illustration.findOne({ storyId, sceneNumber });
    if (illustration) {
      illustration.imageUrl = newImageUrl;
      illustration.s3Key = s3Key;
      illustration.prompt = newPrompt;
      await illustration.save();
    } else {
      illustration = await Illustration.create({
        storyId,
        sceneNumber: parseInt(sceneNumber),
        prompt: newPrompt,
        imageUrl: newImageUrl,
        s3Key,
        status: 'generated',
      });
      story.illustrations.push(illustration._id);
    }

    // Update scene imageUrl
    const sceneIdx = story.scenes.findIndex((s) => s.sceneNumber === parseInt(sceneNumber));
    if (sceneIdx !== -1) story.scenes[sceneIdx].imageUrl = newImageUrl;

    await story.save();

    const updatedStory = await Story.findById(storyId).populate('illustrations');
    res.status(200).json({ success: true, story: updatedStory });
  } catch (error) {
    console.error('Image edit failed:', error);
    res.status(500). Wand2json({ message: 'Failed to edit image' });
  }
};

// New: Regenerate a specific scene (text and/or image)
export const regenerateScene = async (req, res, next) => {
  try {
    const { storyId, sceneNumber } = req.params;
    const { newTextPrompt, newImagePrompt, regenerateText = true, regenerateImage = true } = req.body;

    const story = await Story.findById(storyId);
    if (!story) return res.status(404).json({ message: 'Story not found' });
    if (story.userId.toString() !== req.user.id)
      return res.status(403).json({ message: 'Not authorized' });

    const sceneIdx = story.scenes.findIndex((s) => s.sceneNumber === parseInt(sceneNumber));
    if (sceneIdx === -1) return res.status(404).json({ message: 'Scene not found' });

    let currentScene = story.scenes[sceneIdx];

    if (regenerateText) {
      const response = await axios.post(`${AI_SERVICE_URL}/generate_text`, {
        prompt: newTextPrompt || currentScene.text,
        genre: story.genre,
        ageGroup: story.ageGroup,
        num_scenes: 1,
      });

      const newScene = response.data.scenes[0];
      currentScene.text = newScene.text;
      currentScene.imagePrompt = newImagePrompt || newScene.imagePrompt || currentScene.imagePrompt;
    } else if (newImagePrompt) {
      currentScene.imagePrompt = newImagePrompt;
    }

    if (regenerateImage) {
      await generateSceneIllustration(storyId, sceneNumber, currentScene.imagePrompt, req.user.id);
    }

    story.scenes[sceneIdx] = currentScene;
    await story.save();

    const updatedStory = await Story.findById(storyId).populate('illustrations');
    res.status(200).json({ success: true, story: updatedStory });
  } catch (error) {
    console.error('Scene regeneration failed:', error);
    res.status(500).json({ message: 'Failed to regenerate scene' });
  }
};

export const getStories = async (req, res, next) => {
  try {
    const stories = await Story.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, stories });
  } catch (error) {
    next(error);
  }
};

export const getStoryById = async (req, res, next) => {
  try {
    const story = await Story.findById(req.params.id)
      .populate('illustrations')
      .populate('userId', 'username avatar');

    if (!story) return res.status(404).json({ message: 'Story not found' });
    console.log("user id is ", req.user.id, 'story id is', story.userId.toString(), ' are they same ', story.userId.toString() === req.user.id)
    console.log("user id check ", story.userId.toString() !== req.user.id)
    console.log("story status check ", story.status !== 'published')
    if (story.userId._id.toString() !== req.user.id && story.status !== 'published'){
      return res.status(403).json({ message: 'Not authorized' });
    }
console.log("below log and story is ", story)
    res.status(200).json({ success: true, story });
  } catch (error) {
    next(error);
  }
};

export const updateStory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const story = await Story.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
    if (!story) return res.status(404).json({ message: 'Story not found' });

    res.status(200).json({ success: true, story });
  } catch (error) {
    next(error);
  }
};

export const publishStory = async (req, res, next) => {
  try {
    const { id } = req.params;
    let story = await Story.findById(id);

    if (!story) return res.status(404).json({ message: 'Story not found' });
    if (story.userId.toString() !== req.user.id)
      return res.status(403).json({ message: 'Not authorized' });

    story.isPublished = true;
    story.status = 'published';
    story.shareLink = crypto.randomBytes(16).toString('hex');
    await story.save();

    res.status(200).json({ success: true, story });
  } catch (error) {
    next(error);
  }
};

export const deleteStory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const story = await Story.findById(id);

    if (!story) return res.status(404).json({ message: 'Story not found' });
    if (story.userId.toString() !== req.user.id)
      return res.status(403).json({ message: 'Not authorized' });

    await Illustration.deleteMany({ storyId: id });
    await Story.findByIdAndDelete(id);

    res.status(200).json({ success: true, message: 'Story deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const getPublicStory = async (req, res, next) => {
  try {
    const { shareLink } = req.params;

    const story = await Story.findOne({ shareLink, isPublished: true })
      .populate('illustrations')
      .populate('userId', 'username avatar');

    if (!story) return res.status(404).json({ message: 'Story not found' });

    story.views += 1;
    await story.save();

    res.status(200).json({ success: true, story });
  } catch (error) {
    next(error);
  }
};