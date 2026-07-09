const API_BASE = '/api';

function getHeaders(token?: string | null): HeadersInit {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  const activeToken = token || localStorage.getItem('novacart_token');
  if (activeToken) {
    headers['Authorization'] = `Bearer ${activeToken}`;
  }
  return headers;
}

async function handleResponse<T>(res: Response): Promise<T> {
  const contentType = res.headers.get('content-type') || '';
  if (res.status === 401) {
    localStorage.removeItem('novacart_token');
    window.dispatchEvent(new CustomEvent('auth-unauthorized'));
  }
  if (!res.ok) {
    let errMsg = `HTTP error! status: ${res.status}`;
    if (contentType.includes('application/json')) {
      const errData = await res.json().catch(() => ({}));
      if (typeof errData.error === 'string') {
        errMsg = errData.error;
      } else if (errData.detail) {
        errMsg = errData.detail;
      } else if (typeof errData === 'object' && errData !== null) {
        const keys = Object.keys(errData);
        if (keys.length > 0) {
          const firstKey = keys[0];
          const firstVal = errData[firstKey];
          if (Array.isArray(firstVal)) {
            errMsg = `${firstKey}: ${firstVal[0]}`;
          } else if (typeof firstVal === 'string') {
            errMsg = `${firstKey}: ${firstVal}`;
          } else {
            errMsg = JSON.stringify(errData);
          }
        }
      }
    }
    throw new Error(errMsg);
  }
  if (!contentType.includes('application/json')) {
    throw new Error(`Expected JSON response, but got status ${res.status} and content-type: "${contentType}"`);
  }
  return res.json() as Promise<T>;
}

// Helper to execute fetch with retry on transient server startup errors
async function fetchWithRetry(url: string, init?: RequestInit, retries = 5, delay = 800): Promise<Response> {
  try {
    const res = await fetch(url, init);
    // 502 Bad Gateway means Django proxy is not up yet, 503 Service Unavailable, 504 Gateway Timeout
    if ((res.status === 502 || res.status === 503 || res.status === 504) && retries > 0) {
      console.warn(`Transient status ${res.status} from ${url}. Retrying in ${delay}ms... (${retries} retries left)`);
      await new Promise((resolve) => setTimeout(resolve, delay));
      return fetchWithRetry(url, init, retries - 1, delay * 1.5);
    }
    return res;
  } catch (err) {
    if (retries > 0) {
      console.warn(`Fetch connection error for ${url}. Django might be starting up. Retrying in ${delay}ms... (${retries} retries left)`, err);
      await new Promise((resolve) => setTimeout(resolve, delay));
      return fetchWithRetry(url, init, retries - 1, delay * 1.5);
    }
    throw err;
  }
}

export const api = {
  // GET helper
  async get<T>(path: string): Promise<T> {
    const res = await fetchWithRetry(`${API_BASE}${path}`, {
      method: 'GET',
      headers: getHeaders(),
    });
    return handleResponse<T>(res);
  },

  // POST helper
  async post<T>(path: string, body: any): Promise<T> {
    const res = await fetchWithRetry(`${API_BASE}${path}`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(body),
    });
    return handleResponse<T>(res);
  },

  // PUT helper
  async put<T>(path: string, body: any): Promise<T> {
    const res = await fetchWithRetry(`${API_BASE}${path}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(body),
    });
    return handleResponse<T>(res);
  },

  // DELETE helper
  async delete<T>(path: string): Promise<T> {
    const res = await fetchWithRetry(`${API_BASE}${path}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    return handleResponse<T>(res);
  },
};
