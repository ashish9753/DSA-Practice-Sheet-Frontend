const RAW_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'https://api-gateway-2b5x.onrender.com';

export const API_BASE_URL = RAW_BASE_URL.replace(/\/+$/, '');
export const EUREKA_URL = (
  import.meta.env.VITE_EUREKA_URL || 'https://eureka-server-y5gp.onrender.com'
).replace(/\/+$/, '');
const REQUEST_BASE_URL = import.meta.env.DEV ? '' : API_BASE_URL;

const TOKEN_KEY = 'dsa_auth_token';

let onUnauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  onUnauthorizedHandler = handler;
}

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }
}

export function decodeToken(token) {
  if (!token) return null;
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const json = atob(padded);
    const payload = JSON.parse(json);
    return {
      userId: payload.sub ? Number(payload.sub) : null,
      email: payload.email || '',
      role: payload.role || 'USER',
      exp: payload.exp || 0,
      iat: payload.iat || 0,
    };
  } catch {
    return null;
  }
}

export function isTokenExpired(decoded) {
  if (!decoded || !decoded.exp) return true;
  return decoded.exp * 1000 <= Date.now();
}

export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = {
    Accept: 'application/json, text/plain, */*',
  };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (auth) {
    const token = getStoredToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  let response;
  try {
    response = await fetch(`${REQUEST_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      'Unable to reach the API Gateway. Render free instances may be waking up—please retry in a few seconds.',
      0
    );
  }

  if (response.status === 401 && auth) {
    if (onUnauthorizedHandler) {
      onUnauthorizedHandler();
    }
    throw new ApiError('Your session has expired. Please sign in again.', 401);
  }

  const contentType = response.headers.get('content-type') || '';
  const text = await response.text();
  let data = null;
  if (text) {
    if (contentType.includes('application/json')) {
      try {
        data = JSON.parse(text);
      } catch {
        data = text;
      }
    } else {
      try {
        data = JSON.parse(text);
      } catch {
        data = text;
      }
    }
  }

  if (!response.ok) {
    const message =
      (data && typeof data === 'object' && (data.message || data.error)) ||
      (typeof data === 'string' && data.trim()) ||
      getDefaultErrorMessage(response.status);
    throw new ApiError(message, response.status);
  }

  return data;
}

function getDefaultErrorMessage(status) {
  switch (status) {
    case 400:
      return 'Invalid request. Please check your input.';
    case 401:
      return 'Invalid credentials or missing session.';
    case 403:
      return 'You do not have permission to perform this action.';
    case 404:
      return 'Requested resource was not found.';
    case 409:
      return 'An account with this email already exists.';
    case 503:
      return 'Service is temporarily unavailable. Please try again.';
    default:
      return `Request failed (${status}).`;
  }
}

export const userApi = {
  register: (payload) =>
    request('/user-service/api/v1/user/register', {
      method: 'POST',
      body: payload,
      auth: false,
    }),
  login: (payload) =>
    request('/user-service/api/v1/user/login', {
      method: 'POST',
      body: payload,
      auth: false,
    }),
  getAllUsers: () => request('/user-service/api/v1/user/getusers'),
  getUser: (id) => request(`/user-service/api/v1/user/getuser/${id}`),
  updateUser: (id, payload) =>
    request(`/user-service/api/v1/user/updateuser/${id}`, {
      method: 'PATCH',
      body: payload,
    }),
  deleteUser: (id) =>
    request(`/user-service/api/v1/user/deleteuser/${id}`, {
      method: 'DELETE',
    }),
};

export const dsaApi = {
  getAllQuestions: () => request('/dsa-service/api/v1/dsa/getallquestions'),
  getQuestion: (id) => request(`/dsa-service/api/v1/dsa/getquestion/${id}`),
  filterQuestions: ({ topic, difficulty } = {}) => {
    const params = new URLSearchParams();
    if (topic) params.set('topic', topic);
    if (difficulty) params.set('difficulty', difficulty);
    const qs = params.toString();
    return request(`/dsa-service/api/v1/dsa/filter${qs ? `?${qs}` : ''}`);
  },
  addQuestion: (payload) =>
    request('/dsa-service/api/v1/dsa/addquestion', {
      method: 'POST',
      body: payload,
    }),
  updateQuestion: (id, payload) =>
    request(`/dsa-service/api/v1/dsa/updateQuestion/${id}`, {
      method: 'PATCH',
      body: payload,
    }),
  deleteQuestion: (id) =>
    request(`/dsa-service/api/v1/dsa/delete/${id}`, {
      method: 'DELETE',
    }),
};

export const progressApi = {
  getAllProgress: () => request('/progress-service/api/v1/progress/getprogress'),
  getProgress: (id) => request(`/progress-service/api/v1/progress/getprogress/${id}`),
  addProgress: (payload) =>
    request('/progress-service/api/v1/progress/addprogress', {
      method: 'POST',
      body: payload,
    }),
  updateProgress: (id, payload) =>
    request(`/progress-service/api/v1/progress/Updateprogress/${id}`, {
      method: 'PATCH',
      body: payload,
    }),
  deleteProgress: (id) =>
    request(`/progress-service/api/v1/progress/delete/${id}`, {
      method: 'DELETE',
    }),
  getSolvedCount: (userId) =>
    request(`/progress-service/api/v1/progress/solvedcount/${userId}`),
};

export const reviewApi = {
  getAllReviews: () => request('/review-service/api/v1/review/getallreviews'),
  getReview: (id) => request(`/review-service/api/v1/review/getreview/${id}`),
  getByQuestion: (questionId) =>
    request(`/review-service/api/v1/review/getreviewbyQuestion/${questionId}`),
  getAverageRating: (questionId) =>
    request(`/review-service/api/v1/review/averagerating/${questionId}`),
  addReview: (payload) =>
    request('/review-service/api/v1/review/addreview', {
      method: 'POST',
      body: payload,
    }),
  updateReview: (id, payload) =>
    request(`/review-service/api/v1/review/updatereview/${id}`, {
      method: 'PATCH',
      body: payload,
    }),
  deleteReview: (id) =>
    request(`/review-service/api/v1/review/deletereview/${id}`, {
      method: 'DELETE',
    }),
};

export const leaderboardApi = {
  getLeaderboard: (limit = 100) =>
    request(`/leaderboard-service/api/v1/leaderboard?limit=${limit}`),
};

export const adminApi = {
  getHealth: () => request('/admin-service/api/v1/admin/health'),
  getServices: () => request('/admin-service/api/v1/admin/services'),
};

const KEEP_ALIVE_PATHS = [
  '/user-service/api/v1/user/getusers',
  '/dsa-service/api/v1/dsa/getallquestions',
  '/progress-service/api/v1/progress/getprogress',
  '/review-service/api/v1/review/getallreviews',
  '/leaderboard-service/api/v1/leaderboard?limit=1',
  '/admin-service/api/v1/admin/health',
];

/**
 * Lightweight fire-and-forget GET pings to keep Render free-tier services awake.
 * Ignores response data and errors intentionally.
 */
export function keepAliveAllServices() {
  const token = getStoredToken();
  const headers = token ? { Authorization: `Bearer ${token}` } : {};

  for (const path of KEEP_ALIVE_PATHS) {
    fetch(`${REQUEST_BASE_URL}${path}`, {
      method: 'GET',
      headers,
      cache: 'no-store',
    }).catch(() => {});
  }

  if (EUREKA_URL) {
    fetch(`${EUREKA_URL}/`, {
      method: 'GET',
      mode: 'no-cors',
      cache: 'no-store',
    }).catch(() => {});
  }
}
