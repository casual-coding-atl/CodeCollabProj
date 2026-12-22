import { useMutation, useQueryClient, UseMutationResult } from '@tanstack/react-query';
import {
  commentsService,
  CreateCommentData,
  UpdateCommentData,
  DeleteCommentResponse,
} from '../../services/commentsService';
import { queryKeys, invalidateQueries } from '../../config/queryClient';
import type { Comment } from '../../types';

/**
 * Variables for updating a comment
 */
interface UpdateCommentVariables {
  commentId: string;
  commentData: UpdateCommentData;
}

/**
 * Variables for deleting a comment
 */
interface DeleteCommentVariables {
  commentId: string;
  projectId: string;
}

/**
 * Create comment hook
 */
export const useCreateComment = (): UseMutationResult<
  Comment,
  Error,
  CreateCommentData,
  unknown
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: commentsService.create,
    onSuccess: (data, variables) => {
      // Invalidate the comments list for the project
      if (variables.projectId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.comments.list(variables.projectId),
        });
      }

      // Invalidate all comments to be safe
      invalidateQueries.comments();
    },
    onError: (error) => {
      console.error('❌ Failed to create comment:', error);
    },
  });
};

/**
 * Update comment hook
 */
export const useUpdateComment = (): UseMutationResult<
  Comment,
  Error,
  UpdateCommentVariables,
  unknown
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ commentId, commentData }: UpdateCommentVariables) =>
      commentsService.update(commentId, commentData),
    onSuccess: (data, variables) => {
      // Invalidate the specific comment
      queryClient.invalidateQueries({
        queryKey: queryKeys.comments.detail(variables.commentId),
      });

      // Invalidate comments list if we know the project ID
      if (data.projectId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.comments.list(data.projectId),
        });
      }
    },
    onError: (error) => {
      console.error('❌ Failed to update comment:', error);
    },
  });
};

/**
 * Delete comment hook
 */
export const useDeleteComment = (): UseMutationResult<
  DeleteCommentResponse,
  Error,
  DeleteCommentVariables,
  unknown
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ commentId, projectId }: DeleteCommentVariables) =>
      commentsService.delete(commentId, projectId),
    onSuccess: (_data, variables) => {
      // Remove the comment from the cache
      queryClient.removeQueries({
        queryKey: queryKeys.comments.detail(variables.commentId),
      });

      // Invalidate comments list for the project
      if (variables.projectId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.comments.list(variables.projectId),
        });
      }

      // Invalidate all comments to be safe
      invalidateQueries.comments();
    },
    onError: (error) => {
      console.error('❌ Failed to delete comment:', error);
    },
  });
};
