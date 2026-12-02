import { request } from './http.js';

export const fetchUsers = async () => {
  try {
    const response = await request('/users', 'Failed to fetch authors');
    return await response.json();
  } catch (error) {
    console.error('API Error (fetchUsers):', error);
    return [];
  }
};
