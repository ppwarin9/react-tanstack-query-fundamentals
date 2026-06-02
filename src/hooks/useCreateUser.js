// ─────────────────────────────────────────────────────────────────────────────
// TODO 3 — Create a user with useMutation
//
// Steps:
//   1. Import useMutation and useQueryClient from '@tanstack/react-query'
//   2. Import createUser from '../api/usersApi'
//   3. Call useMutation with:
//        mutationFn: createUser
//        onSuccess: invalidate the ['users'] query so the list refreshes
//        onError:   (optional) log or surface the error
//   4. Return { mutate, isPending, isError, error }
//
// Questions to answer before coding:
//   a) What is the difference between mutate() and mutateAsync()?
//   b) Why do we call queryClient.invalidateQueries instead of manually
//      updating the cache with setQueryData?
//   c) What does "invalidating" a query actually do under the hood?
// ─────────────────────────────────────────────────────────────────────────────

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createUser } from '../api/usersApi';

export function useCreateUser() {
  const queryClient = useQueryClient();

  const { mutate, isPending, isError, error } = useMutation({
    mutationFn: createUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });

  return {
    mutate,
    isPending,
    isError,
    error,
  };
}
