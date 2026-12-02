import data from './data.js';

// Each API instance closes over its own latency and failure configuration.
export function createMockApi({ delay = 150, failResource = null } = {}) {
  function fetchResource(resource) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (resource === failResource) {
          reject(new Error(`Mock API: failed to fetch ${resource}`));
          return;
        }
        resolve(structuredClone(data[resource]));
      }, delay);
    });
  }

  return {
    fetchPosts: () => fetchResource('posts'),
    fetchUsers: () => fetchResource('users'),
  };
}
