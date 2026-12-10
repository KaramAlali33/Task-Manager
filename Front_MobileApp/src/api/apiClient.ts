import axios from 'axios';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

const FALLBACK_LAN_API_URL = 'http://192.168.100.12:5226/api';

function isIpv4Address(value: string): boolean {
  return /^\d{1,3}(\.\d{1,3}){3}$/.test(value);
}

function resolveBaseUrl(): string {
  const extraUrl = Constants.expoConfig?.extra?.apiUrl;
  if (typeof extraUrl === 'string' && extraUrl.trim()) {
    return extraUrl.trim().replace(/\/+$/, '');
  }

  // When running in Expo Go on LAN, hostUri holds <PC_LAN_IP>:8081.
  // When using --tunnel, hostUri is *.exp.direct, so fall back to LAN IP.
  const hostUri = Constants.expoConfig?.hostUri;
  const host = hostUri ? hostUri.split(':')[0] : null;

  if (host && isIpv4Address(host) && host !== '127.0.0.1') {
    return `http://${host}:5226/api`;
  }

  if (host && host.endsWith('.exp.direct')) {
    return FALLBACK_LAN_API_URL;
  }

  return Platform.OS === 'android'
    ? 'http://10.0.2.2:5226/api'
    : 'http://localhost:5226/api';
}

export const apiClient = axios.create({
  baseURL: resolveBaseUrl(),
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { title?: string; message?: string; errors?: Record<string, string[]> }
      | string
      | undefined;

    if (typeof data === 'string' && data.trim()) {
      return data;
    }

    if (data && typeof data === 'object') {
      if (data.errors) {
        const firstError = Object.values(data.errors).flat()[0];
        if (firstError) {
          return firstError;
        }
      }
      if (data.message) {
        return data.message;
      }
      if (data.title) {
        return data.title;
      }
    }

    if (error.message) {
      return error.message;
    }
  }

  return fallback;
}
