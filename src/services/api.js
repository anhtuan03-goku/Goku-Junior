// Public API: existing consumers keep importing from this module after refactoring.
export {
  fetchPostsPaged,
  fetchPosts,
  createPostApi,
  updatePostApi,
  deletePostApi,
} from './posts.js';
export { fetchUsers } from './users.js';
export { fetchPostComments } from './comments.js';
