export async function fetchSequential(api) {
  const posts = await api.fetchPosts();
  const users = await api.fetchUsers();
  return { posts, users };
}

export async function fetchParallel(api) {
  // Calling both functions starts the work. Promise.all waits for their results.
  const [posts, users] = await Promise.all([api.fetchPosts(), api.fetchUsers()]);
  return { posts, users };
}

export async function loadDashboard(api, onState = console.log) {
  const state = { loading: true, data: null, error: null };
  onState({ ...state });
  try {
    state.data = await fetchParallel(api);
  } catch (error) {
    state.error = error.message;
  } finally {
    state.loading = false;
    onState({ ...state });
  }
  return state;
}
