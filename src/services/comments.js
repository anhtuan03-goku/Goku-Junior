import { request } from './http.js';

export const fetchPostComments = async (postId) => {
  try {
    const response = await request(`/posts/${postId}/comments`, 'Failed to fetch comments');
    return await response.json();
  } catch (error) {
    console.error('API Error (fetchPostComments):', error);
    return [];
  }
};
