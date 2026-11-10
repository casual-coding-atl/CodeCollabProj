import { useQuery, UseQueryOptions, UseQueryResult } from '@tanstack/react-query';
import { usersService, UserSearchParams } from '../../services/usersService';
import { queryKeys } from '../../config/queryClient';
import type { User } from '../../types';

/**
 * Query options type for users list hook
 */
type UsersQueryOptions = Omit<UseQueryOptions<User[], Error>, 'queryKey' | 'queryFn'>;

/**
 * Query options type for single user hook
 */
type UserQueryOptions = Omit<UseQueryOptions<User, Error>, 'queryKey' | 'queryFn' | 'enabled'>;

/**
 * Hook for fetching all users
 * @param options - Additional query options
 */
export const useUsers = (options: UsersQueryOptions = {}): UseQueryResult<User[], Error> => {
  return useQuery({
    queryKey: queryKeys.users.lists(),
    queryFn: usersService.getAll,
    staleTime: 5 * 60 * 1000, // Consider fresh for 5 minutes
    gcTime: 10 * 60 * 1000, // Keep in cache for 10 minutes
    ...options,
  });
};

/**
 * Hook for fetching a single user by ID
 * @param userId - The user ID to fetch
 * @param options - Additional query options
 */
export const useUser = (
  userId: string | undefined,
  options: UserQueryOptions = {}
): UseQueryResult<User, Error> => {
  return useQuery({
    queryKey: queryKeys.users.detail(userId ?? ''),
    queryFn: () => usersService.getById(userId as string),
    enabled: !!userId, // Only run if userId exists
    staleTime: 5 * 60 * 1000, // Consider fresh for 5 minutes
    gcTime: 10 * 60 * 1000, // Keep in cache for 10 minutes
    ...options,
  });
};

/**
 * Hook for searching users
 * @param searchParams - Search parameters (query, skills, etc.)
 * @param options - Additional query options
 */
export const useUserSearch = (
  searchParams: UserSearchParams = {},
  options: Omit<UseQueryOptions<User[], Error>, 'queryKey' | 'queryFn' | 'enabled'> = {}
): UseQueryResult<User[], Error> => {
  return useQuery({
    queryKey: queryKeys.users.search(searchParams.search ?? ''),
    queryFn: () => usersService.search(searchParams),
    enabled: !!searchParams.search, // Only run if there's a search query
    staleTime: 2 * 60 * 1000, // Consider fresh for 2 minutes
    gcTime: 5 * 60 * 1000, // Keep in cache for 5 minutes
    ...options,
  });
};

/**
 * Hook for fetching current user's profile
 * @param options - Additional query options
 */
export const useMyProfile = (
  options: Omit<UseQueryOptions<User, Error>, 'queryKey' | 'queryFn'> = {}
): UseQueryResult<User, Error> => {
  return useQuery({
    queryKey: queryKeys.users.profile(),
    queryFn: usersService.getMyProfile,
    staleTime: 3 * 60 * 1000, // Consider fresh for 3 minutes
    gcTime: 10 * 60 * 1000, // Keep in cache for 10 minutes
    ...options,
  });
};
