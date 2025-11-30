const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const apiCall = async (
  endpoint: string,
  options: RequestInit & { token?: string } = {}
) => {
  const { token, ...fetchOptions } = options;
  console.log("inside api call ", endpoint, options)

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(fetchOptions.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...fetchOptions,
    headers,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'API Error');
  }

  return response.json();
};

export const authAPI = {
  register: (username: string, email: string, password: string, passwordConfirm: string) =>
    apiCall('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, email, password, passwordConfirm }),
    }),

  login: (email: string, password: string) =>
    apiCall('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  getMe: (token: string) => apiCall('/auth/me', { token }),

  updateProfile: (token: string, data: any) =>
    apiCall('/auth/profile', {
      method: 'PUT',
      token,
      body: JSON.stringify(data),
    }),

  resetPassword: (token: string, currentPassword: string, newPassword: string, confirmPassword: string) =>
    apiCall('/auth/reset-password', {
      method: 'PUT',
      token,
      body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
    }),
};

export const storiesAPI = {
  create: (token: string, data: any) =>
    apiCall('/stories', {
      method: 'POST',
      token,
      body: JSON.stringify(data),
    }),

  getAll: (token: string) => apiCall('/stories', { token }),

  getById: (token: string, id: string) => apiCall(`/stories/${id}`, { token }),

  update: (token: string, id: string, data: any) =>
    apiCall(`/stories/${id}`, {
      method: 'PUT',
      token,
      body: JSON.stringify(data),
    }),

  generateText: (token: string, storyId: string) =>
    apiCall(`/stories/${storyId}/generate-text`, {
      method: 'POST',
      token,
    }),

  generateIllustration: (token: string, storyId: string, sceneNumber: number, imagePrompt: string) =>
    apiCall(`/stories/${storyId}/illustrations/${sceneNumber}`, {
      method: 'POST',
      token,
      body: JSON.stringify({ imagePrompt }),
    }),

  editIllustration: (token: string, storyId: string, sceneNumber: number, imageUrl: string, editPrompt: string) =>
    apiCall(`/stories/${storyId}/illustrations/${sceneNumber}/edit`, {
      method: 'POST',
      token,
      body: JSON.stringify({ imageUrl, prompt: editPrompt }),
    }),

  regenerateScene: (token: string, storyId: string, sceneNumber: number, data: {
    newTextPrompt?: string;
    newImagePrompt?: string;
    regenerateText?: boolean;
    regenerateImage?: boolean;
  }) =>
    apiCall(`/stories/${storyId}/scenes/${sceneNumber}/regenerate`, {
      method: 'POST',
      token,
      body: JSON.stringify(data),
    }),

  publish: (token: string, id: string) =>
    apiCall(`/stories/${id}/publish`, {
      method: 'POST',
      token,
    }),

  delete: (token: string, id: string) =>
    apiCall(`/stories/${id}`, {
      method: 'DELETE',
      token,
    }),

  getPublic: (shareLink: string) => apiCall(`/stories/public/${shareLink}`),
};

export const exportsAPI = {
  exportPDF: (token: string, storyId: string) =>
    apiCall(`/exports/${storyId}/pdf`, {
      method: 'POST',
      token,
    }),

  getAll: (token: string) => apiCall('/exports', { token }),

  delete: (token: string, exportId: string) =>
    apiCall(`/exports/${exportId}`, {
      method: 'DELETE',
      token,
    }),
};

export const adminAPI = {
  getUsers: (token: string, page: number = 1, limit: number = 10) =>
    apiCall(`/admin/users?page=${page}&limit=${limit}`, { token }),

  blockUser: (token: string, userId: string) =>
    apiCall(`/admin/users/${userId}/block`, {
      method: 'POST',
      token,
    }),

  unblockUser: (token: string, userId: string) =>
    apiCall(`/admin/users/${userId}/unblock`, {
      method: 'POST',
      token,
    }),

  deleteUser: (token: string, userId: string) =>
    apiCall(`/admin/users/${userId}`, {
      method: 'DELETE',
      token,
    }),

  deleteStory: (token: string, storyId: string) =>
    apiCall(`/admin/stories/${storyId}`, {
      method: 'DELETE',
      token,
    }),

  getDashboardStats: (token: string) => apiCall('/admin/stats', { token }),
};