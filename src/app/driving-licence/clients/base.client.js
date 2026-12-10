const TIMEOUT_MS = 30_000; // keep this shorter than the progress button timeout (see partials/progress-button.html)

export const createBaseClient = (req) => {
  const sessionHeader = req.session.tokenId
    ? { session_id: req.session.tokenId }
    : {};

  return {
    get: (path, headers = {}) =>
      req.customFetch(path, {
        method: "GET",
        headers: { ...headers, ...sessionHeader },
        timeoutMs: TIMEOUT_MS
      }),

    post: (path, body, headers = {}) =>
      req.customFetch(path, {
        method: "POST",
        body,
        headers: {
          "Content-Type": "application/json",
          ...headers,
          ...sessionHeader
        },
        timeoutMs: TIMEOUT_MS
      })
  };
};
