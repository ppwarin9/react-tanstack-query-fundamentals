// ─────────────────────────────────────────────────────────────────────────────
// TODO 5 — Delete a user with useMutation
//
// Steps:
//   1. Import useMutation and useQueryClient from '@tanstack/react-query'
//   2. Import deleteUser from '../api/usersApi'
//   3. Call useMutation with:
//        mutationFn: deleteUser            (receives userId)
//        onSuccess:  invalidate ['users']
//   4. Return { mutate, isPending, isError, error }
//
// Challenge (optional):
//   After the basic version works, add an optimistic delete:
//   Remove the user from the cache immediately in onMutate,
//   and restore on error — same pattern as useUpdateUser.
// ─────────────────────────────────────────────────────────────────────────────

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deleteUser } from '../api/usersApi';

export function useDeleteUser() {
  const queryClient = useQueryClient();
  const { mutate, isPending, isError, error } = useMutation({
    mutationFn: deleteUser,
    onMutate: async (userId) => {
      await queryClient.cancelQueries({ queryKey: ['users'] });

      const previousUsers = queryClient.getQueryData(['users']);

      queryClient.setQueryData(['users'], (oldData) => {
        if (!oldData) return [];

        return oldData.filter((user) => user.id !== userId);
      });

      return { previousUsers };
    },
    onError: (err, variables, context) => {
      if (context?.previousUsers) {
        queryClient.setQueryData(['users'], context.previousUsers);
      }
    },

    onSettled: () => {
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
