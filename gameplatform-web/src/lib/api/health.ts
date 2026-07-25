import { apiClient } from './client';

export async function getHealth(): Promise<string> {
  const { data } = await apiClient.get<string>('/health');
  return data;
}
