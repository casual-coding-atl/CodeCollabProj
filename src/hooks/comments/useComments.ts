import { useQuery, UseQueryOptions, UseQueryResult } from '@tanstack/react-query';
import { commentsService } from '../../services/commentsService';
import { queryKeys } from '../../config/queryClient';
import type { Comment } from '../../types';

/**
 * Query options type for comments hooks
 */
type CommentsQueryOptions = Omit<
  UseQueryOptions<Comment[], Error>,
  'queryKey' | 'queryFn' | 'enabled'
>;

/**
 * Hook for fetching comments for a specific project
 * @param projectId - The project ID to fetch comments for
 * @param options - Additional query options
 */
export const useComments = (
  projectId: string | undefined,
  options: CommentsQueryOptions = {}
): UseQueryResult<Comment[], Error> => {
  return useQuery({
    queryKey: queryKeys.comments.list(projectId ?? ''),
    queryFn: () => commentsService.getByProjectId(projectId as string),
    enabled: !!projectId, // Only run if projectId exists
    staleTime: 2 * 60 * 1000, // Consider fresh for 2 minutes
    gcTime: 5 * 60 * 1000, // Keep in cache for 5 minutes
    ...options,
  });
};
