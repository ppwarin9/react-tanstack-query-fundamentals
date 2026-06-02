// ─────────────────────────────────────────────────────────────────────────────
// TODO 2 — Fetch the users list with useQuery
//
// Steps:
//   1. Import useQuery from '@tanstack/react-query'
//   2. Import getUsers from '../api/usersApi'
//   3. Call useQuery with:
//        queryKey: ['users']
//        queryFn:  getUsers
//   4. Return the full result object { data, isLoading, isError, error, refetch }
//
// Questions to answer before coding:
//   a) What is a queryKey? Why does it need to be an array?
//   b) What does TanStack Query cache between the first and second call?
//   c) What triggers a background refetch when you revisit the page?
// ─────────────────────────────────────────────────────────────────────────────

import { useQuery } from '@tanstack/react-query';
import { getUsers } from '../api/usersApi';

export function useUsers() {
  // แกะของจาก useQuery ออกมาเป็นตัวแปรย่อยๆ ทันที
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['users'],
    queryFn: getUsers,
  });

  // ในเมื่อชื่อตัวแปรเหมือนกับชื่อ Key ใน Object แล้ว ยุบเหลือพิมพ์คำเดียวสั้นๆ
  return {
    data,
    isLoading,
    isError,
    error,
    refetch,
  };
}
