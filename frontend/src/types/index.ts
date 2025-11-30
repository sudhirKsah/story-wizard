export interface User {
  id: string;
  username: string;
  email: string;
  role: 'user' | 'admin';
  avatar?: string;
  bio?: string;
  isBlocked?: boolean;
}

export interface Scene {
  sceneNumber: number;
  title?: string;
  text?: string;
  imageUrl?: string;
  imagePrompt?: string;
}

export interface Illustration {
  _id: string;
  storyId: string;
  sceneNumber: number;
  prompt: string;
  imageUrl: string;
  s3Key: string;
  style: string;
  status: 'pending' | 'generated' | 'failed';
  createdAt: string;
}

export interface Story {
  _id: string;
  userId: string | User;
  title: string;
  description: string;
  prompt: string;
  content: string;
  status: 'draft' | 'published' | 'archived';
  illustrations: Illustration[];
  scenes: Scene[];
  genre: string;
  ageGroup: 'all-ages' | 'teen' | 'adult';
  tags: string[];
  views: number;
  isPublished: boolean;
  shareLink?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Export {
  _id: string;
  storyId: string;
  userId: string;
  format: 'pdf' | 'epub' | 'txt';
  fileUrl: string;
  s3Key: string;
  fileSize: number;
  status: 'processing' | 'completed' | 'failed';
  createdAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}
