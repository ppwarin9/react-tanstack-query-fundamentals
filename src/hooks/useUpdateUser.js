// ─────────────────────────────────────────────────────────────────────────────
// TODO 4 — Update a user with useMutation + optimistic update
//
// Steps:
//   1. Import useMutation and useQueryClient from '@tanstack/react-query'
//   2. Import updateUser from '../api/usersApi'
//   3. Implement a basic mutation first (mutationFn + onSuccess invalidation)
//   4. Then upgrade to an OPTIMISTIC UPDATE:
//        onMutate: async (updatedUser) => {
//          - cancel in-flight queries for ['users']
//          - snapshot previous data with queryClient.getQueryData(['users'])
//          - optimistically update the cache with queryClient.setQueryData(...)
//          - return { previousUsers } as the rollback context
//        }
//        onError: (err, variables, context) => {
//          - restore previous data from context.previousUsers
//        }
//        onSettled: () => {
//          - always invalidate to sync with server truth
//        }
//
// Questions to answer before coding:
//   a) What is the difference between onSuccess and onSettled?
//   b) Why do we cancel queries inside onMutate?
//   c) What happens if we skip the rollback in onError?
// ─────────────────────────────────────────────────────────────────────────────

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateUser } from '../api/usersApi';

export function useUpdateUser() {
  // เรียกตู้เก่ามาก่อน
  const queryClient = useQueryClient();

  // เปิดตู้เช็คของ แล้วรอส่งตู้ใหม่กลับ
  const { mutate, isPending, isError, error } = useMutation({
    mutationFn: updateUser,
    onMutate: async (updatedUser) => {
      await queryClient.cancelQueries({ queryKey: ['users'] });

      const previousUsers = queryClient.getQueryData(['users']);

      queryClient.setQueryData(['users'], (oldData) => {
        if (!oldData) return [];
        return oldData.map((user) =>
          user.id === updatedUser.id ? updatedUser : user,
        );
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
