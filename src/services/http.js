const BASE_URL = 'https://jsonplaceholder.typicode.com';

// Keep response headers available for pagination; services decide how to read the body.
export async function request(path, failureMessage, options) {
  const response = await fetch(`${BASE_URL}${path}`, options);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${failureMessage}`);
  }
  return response;
}
