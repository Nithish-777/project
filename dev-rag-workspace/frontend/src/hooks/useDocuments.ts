import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../api';

export function useDocuments() {
  return useQuery({
    queryKey: ['documents'],
    queryFn: async () => {
      const response = await api.getDocuments();
      return response.data.documents;
    },
    staleTime: 30000, // 30 seconds
    retry: 1,
  });
}

export function useUploadDocument() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File) => api.uploadDocument(file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
    },
  });
}

export function useDeleteDocument() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (filename: string) => api.deleteDocument(filename),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
    },
  });
}

export function useReindex() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => api.reindex(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
    },
  });
}

export function useTraces() {
  return useQuery({
    queryKey: ['traces'],
    queryFn: async () => {
      const response = await api.getTraces();
      return response.data;
    },
    staleTime: 5000, // 5 seconds
    refetchInterval: 5000, // Auto-refresh every 5 seconds
    retry: 1,
  });
}

export function useHealth() {
  return useQuery({
    queryKey: ['health'],
    queryFn: async () => {
      const response = await api.getHealth();
      return response.data;
    },
    staleTime: 10000,
    refetchInterval: 10000,
    retry: 1,
  });
}
