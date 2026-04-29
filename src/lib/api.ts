import axios, { AxiosRequestConfig } from 'axios';
import { loadCredentials, saveCredentials, clearCredentials } from './auth';

const BASE_URL = process.env.INSIGHTA_API_URL || 'http://localhost:8000';

const client = axios.create({ baseURL: BASE_URL });

export async function apiCall<T = any>(
  method: 'get' | 'post' | 'delete',
  path: string,
  data?: any,
  config?: AxiosRequestConfig,
): Promise<T> {
  const creds = loadCredentials();
  if (!creds) {
    console.error('Not logged in. Run: insighta login');
    process.exit(1);
  }

  const headers: Record<string, string> = {
    Authorization: `Bearer ${creds.access_token}`,
    'X-API-Version': '1',
    'Content-Type': 'application/json',
    ...((config?.headers as Record<string, string>) || {}),
  };

  try {
    const res = await client.request<T>({ method, url: path, data, headers, ...config });
    return res.data;
  } catch (err: any) {
    if (err.response?.status === 401) {
      try {
        const refreshRes = await client.post('/auth/refresh', {
          refresh_token: creds.refresh_token,
        });
        const { access_token, refresh_token } = refreshRes.data;
        saveCredentials({ ...creds, access_token, refresh_token });

        // Retry original request with new token
        const retryRes = await client.request<T>({
          method,
          url: path,
          data,
          headers: { ...headers, Authorization: `Bearer ${access_token}` },
          ...config,
        });
        return retryRes.data;
      } catch {
        clearCredentials();
        console.error('Session expired. Please run: insighta login');
        process.exit(1);
      }
    }

    const message = err.response?.data?.message || err.message || 'Request failed';
    console.error(`Error: ${message}`);
    process.exit(1);
  }
}