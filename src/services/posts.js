import { request } from './http.js';

export const fetchPostsPaged = async (page = 1, limit = 9) => {
  try {
    const response = await request(
      `/posts?_page=${page}&_limit=${limit}`,
      'Failed to fetch articles',
    );
    const posts = await response.json();
    const totalCount = Number(response.headers.get('x-total-count') || 100);
    return { posts, totalCount, page, limit, totalPages: Math.ceil(totalCount / limit) };
  } catch (error) {
    console.error('API Error (fetchPostsPaged):', error);
    throw error;
  }
};

export const fetchPosts = async () => {
  try {
    const response = await request('/posts', 'Failed to fetch all articles');
    return await response.json();
  } catch (error) {
    console.error('API Error (fetchPosts):', error);
    throw error;
  }
};

export const createPostApi = async (newPost) => {
  try {
    const response = await request('/posts', 'Failed to create article', {
      method: 'POST',
      body: JSON.stringify(newPost),
      headers: { 'Content-Type': 'application/json; charset=UTF-8' },
    });
    return await response.json();
  } catch (error) {
    console.error('API Error (createPostApi):', error);
    throw error;
  }
};

export const updatePostApi = async (updatedPost) => {
  try {
    const response = await request(`/posts/${updatedPost.id}`, 'Failed to update article', {
      method: 'PUT',
      body: JSON.stringify(updatedPost),
      headers: { 'Content-Type': 'application/json; charset=UTF-8' },
    });
    return await response.json();
  } catch (error) {
    console.error('API Error (updatePostApi):', error);
    throw error;
  }
};

export const deletePostApi = async (postId) => {
  try {
    await request(`/posts/${postId}`, 'Failed to delete article', { method: 'DELETE' });
    return { id: postId, success: true };
  } catch (error) {
    console.error('API Error (deletePostApi):', error);
    throw error;
  }
};
