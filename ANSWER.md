# TanStack Query — Answers & Review

---

## TODO 1 — QueryProvider: QueryClient outside the component

**Q: ทำไมต้องสร้าง QueryClient ไว้นอก component body?**

QueryClient คือตัวเก็บ cache ทั้งหมดของ app  
ถ้าสร้างไว้ข้างใน component จะถูก recreate ทุก render → cache reset ทุกครั้ง → ข้อมูลหายหมด

สร้างนอก component = อยู่ได้ตลอด app lifecycle, ไม่ถูก GC จนกว่า app จะปิด

---

## TODO 2 — useUsers: useQuery

**a) queryKey คืออะไร ทำไมต้องเป็น array?**

queryKey คือ unique identifier ของ query ใช้สำหรับ cache lookup, invalidation, และ refetch

ต้องเป็น array เพราะรองรับ hierarchical structure:
- `['users']` → list ทั้งหมด
- `['users', 1]` → user id 1

การ invalidate `['users']` จะครอบคลุม `['users', 1]`, `['users', 2]` ด้วยโดยอัตโนมัติ (prefix matching)

**b) TanStack Query cache อะไรระหว่าง first และ second call?**

Cache เก็บ response data จาก queryFn ใน memory โดยใช้ queryKey เป็น key  
เมื่อ component re-mount หรือ component อื่นเรียก key เดิม จะได้ cached data ทันทีโดยไม่ต้อง network request ใหม่ (ถ้าข้อมูลยังไม่ stale)

**c) อะไร trigger background refetch เมื่อกลับมาที่ page?**

`windowFocusRefetching` — เมื่อ user กลับมา focus ที่ browser window (เช่น switch tab)  
TanStack Query จะ check ว่า data เป็น stale หรือไม่ ถ้าใช่จะ refetch ใน background  
UI แสดง cached data ก่อน แล้ว update เมื่อ fresh data มาถึง (ไม่มี loading flash)

---

## TODO 3 — useCreateUser: useMutation

**a) ความต่างระหว่าง `mutate()` และ `mutateAsync()`?**

| | `mutate()` | `mutateAsync()` |
|---|---|---|
| Return | void | Promise |
| Error handling | callback (onError) | try/catch |
| Throws on error | ไม่ throw | throw |
| เหมาะกับ | event handler ทั่วไป | ต้อง chain async หลาย step |

```js
// mutate — ใช้ callback
mutation.mutate(data, { onSuccess: () => {} })

// mutateAsync — ใช้ await
try {
  const result = await mutation.mutateAsync(data)
  // chain ต่อได้
} catch (err) {}
```

**b) ทำไมใช้ `invalidateQueries` แทน `setQueryData` ตรงๆ สำหรับ create?**

เพราะไม่รู้ id ของ record ใหม่จนกว่า server จะตอบกลับ  
Server เป็นคนกำหนด id (auto-increment, uuid, timestamp ฯลฯ)  
`invalidateQueries` → fetch ใหม่ → ได้ข้อมูลที่ถูกต้องทั้งหมดจาก server รวมถึง id จริง

**c) "invalidating" a query ทำอะไร under the hood?**

1. Mark query ว่า stale ทันที
2. ถ้ามี component กำลัง subscribe (active observer) → trigger refetch ใน background ทันที
3. ถ้าไม่มี observer → แค่ mark stale ไว้ รอให้ component mount แล้วค่อย fetch

---

## TODO 4 — useUpdateUser: Optimistic Update

**a) ความต่างระหว่าง `onSuccess` และ `onSettled`?**

| | `onSuccess` | `onSettled` |
|---|---|---|
| รันเมื่อ | mutation สำเร็จเท่านั้น | ทุกกรณี (success + error) |
| เหมือน | `.then()` | `finally` |
| เหมาะกับ | action เฉพาะตอนสำเร็จ | cleanup / sync กับ server เสมอ |

สำหรับ optimistic update ใช้ `onSettled` invalidate เพราะต้องการ sync กับ server ทั้ง success และ error

**b) ทำไมต้อง `cancelQueries` ใน `onMutate`?**

ป้องกัน race condition:

```
เวลา →  [fetch in-flight] ----response มาทีหลัง--→ overwrite optimistic update ❌
        [optimistic setQueryData]
```

`cancelQueries` หยุด request ที่กำลังบินอยู่ก่อน แล้วค่อย setQueryData  
ทำให้ optimistic state ไม่ถูก overwrite โดย stale response

**c) ถ้าข้าม rollback ใน `onError` จะเกิดอะไร?**

UI จะแสดงข้อมูลที่ผิด (optimistic state ที่ server reject) ไปเรื่อยๆ  
จนกว่า `onSettled` จะ invalidate และ refetch มาแก้  
ในช่วงนั้น user เห็นข้อมูลที่ไม่ตรงกับ server — UX แย่มาก

---

## TODO 7 — UsersPage: Wire Hooks

**a) ทำไม list re-render อัตโนมัติหลัง `mutate(id)` โดยไม่ต้อง `setUsers()`?**

TanStack Query ใช้ reactive cache แบบ observer pattern  
Component ที่ใช้ `useQuery(['users'])` subscribe กับ cache key นั้นอยู่  
เมื่อ cache ถูก update ไม่ว่าจาก `invalidateQueries` (refetch) หรือ `setQueryData` (optimistic)  
ทุก component ที่ subscribe จะ re-render อัตโนมัติ เหมือน Zustand / Redux store

**b) `isLoading` กับ `isPending` render อะไร?**

- `isLoading = true` → แสดง `<LoadingSpinner>` (ครั้งแรกที่ fetch, ยังไม่มี cached data)
- `isPending = true` (mutation) → disable submit button / แสดง "Saving…" ใน form

**c) ความต่างระหว่าง `isLoading` และ `isFetching`?**

| | `isLoading` | `isFetching` |
|---|---|---|
| true เมื่อ | fetch ครั้งแรก + ไม่มี cache | ทุกครั้งที่มี network request |
| มี cache อยู่แล้ว | false | true (background refetch) |
| ใช้แสดง | full-page spinner | subtle indicator (เช่น top loading bar) |

```
ครั้งแรก:    isLoading=true,  isFetching=true   → แสดง spinner
Refetch:     isLoading=false, isFetching=true   → แสดงข้อมูลเก่า + subtle update
```

---

## Interview Review

### Q1: useEffect vs TanStack Query — ต่างกันยังไง?

| | `useEffect + fetch` | TanStack Query |
|---|---|---|
| Cache | ไม่มี — fetch ทุกครั้ง | มี — share ระหว่าง component |
| Loading state | เขียนเอง | built-in |
| Error handling | เขียนเอง | built-in |
| Background refetch | เขียนเอง | อัตโนมัติ (window focus, interval) |
| Race condition | ต้อง handle เอง (cleanup) | จัดการให้ |
| Stale data | ต้องคิดเอง | staleTime config |

```js
// useEffect — เขียนเยอะ ยังไม่ครบ
useEffect(() => {
  let cancelled = false
  setLoading(true)
  fetch('/api/users')
    .then(r => r.json())
    .then(data => { if (!cancelled) setUsers(data) })
    .catch(err => { if (!cancelled) setError(err) })
    .finally(() => { if (!cancelled) setLoading(false) })
  return () => { cancelled = true }
}, [])

// TanStack Query — ครบ ใช้แค่นี้
const { data, isLoading, isError } = useQuery({
  queryKey: ['users'],
  queryFn: getUsers,
})
```

---

### Q2: `staleTime` vs `gcTime` — ต่างกันยังไง?

```
fetch → data เข้า cache → [fresh ช่วง staleTime] → [stale] → component unmount → [gcTime นับถอยหลัง] → ลบออก
```

| | `staleTime` | `gcTime` |
|---|---|---|
| หน้าที่ | กำหนดว่า data "สด" นานแค่ไหน | กำหนดว่า cache อยู่ได้นานแค่ไหนหลัง ไม่มี subscriber |
| Default | 0 (stale ทันที) | 5 นาที |
| หมดแล้ว | trigger background refetch | ลบ data ออกจาก memory |

**Project นี้ตั้ง `staleTime: 5 นาที`** → ถ้า switch tab กลับมาใน 5 นาที จะไม่ refetch

---

### Q3: Optimistic Update Rollback — สถานการณ์ที่ต้อง rollback

1. **Network error** — ไม่มี internet, server down
2. **Validation error (400)** — server reject เพราะข้อมูลไม่ถูกต้อง
3. **Authorization error (403)** — user ไม่มีสิทธิ์
4. **Conflict (409)** — ข้อมูลถูกแก้โดยคนอื่นพร้อมกัน

Pattern ที่ใช้ในโปรเจกต์นี้:
```js
onMutate: async (data) => {
  await queryClient.cancelQueries({ queryKey: ['users'] }) // 1. หยุด in-flight
  const snapshot = queryClient.getQueryData(['users'])     // 2. snapshot
  queryClient.setQueryData(['users'], /* optimistic */)    // 3. update ทันที
  return { snapshot }                                      // 4. เก็บ snapshot ไว้
},
onError: (err, vars, context) => {
  queryClient.setQueryData(['users'], context.snapshot)    // 5. rollback
},
onSettled: () => {
  queryClient.invalidateQueries({ queryKey: ['users'] })  // 6. sync จาก server
},
```

---

### Q4: Cache Invalidation Strategy — เลือกยังไง?

| Strategy | เหมาะกับ | ตัวอย่าง |
|---|---|---|
| `invalidateQueries` | ไม่รู้ shape ของ response ใหม่ | create, delete |
| `setQueryData` (optimistic) | รู้ข้อมูลล่วงหน้า, ต้องการ UX เร็ว | update, reorder |
| `setQueryData` หลัง mutation | server ตอบกลับ data ที่ update แล้ว | ประหยัด 1 round-trip |
| ไม่ invalidate | mock API หรือ local-only state | - |

**Tip:** สำหรับ create ทำ optimistic ได้ แต่ซับซ้อนกว่า เพราะต้องใช้ temporary id (`crypto.randomUUID()`) แล้ว replace ด้วย id จริงจาก server

---

## คำแนะนำ

### สิ่งที่ทำได้ดี
- Optimistic update pattern ใน `useUpdateUser` และ `useDeleteUser` เขียนถูกต้องและครบ
- แยก hook ออกจาก UI component ชัดเจน — testable และ reusable
- `queryClient` อยู่นอก component — ถูกต้อง
- ใช้ `deleteUserMutation.variables` track ว่า card ไหนกำลัง delete — production-ready

### สิ่งที่ควรเพิ่มต่อ
1. **Error toast** — ตอนนี้ error ของ mutation ไม่แสดงต่อ user เลย ควรเพิ่ม `onError` callback หรือ toast library
2. **Optimistic create** — ลองทำ optimistic create พร้อม temp id เป็น challenge ขั้นต่อไป
3. **`select` option ใน useQuery** — ใช้ transform data ใน hook แทนใน component
4. **React Query Devtools** — เพิ่ม `@tanstack/react-query-devtools` เพื่อ debug cache ได้ real-time
5. **`staleTime` per-query** — query บางตัวอาจต้องการ staleTime ต่างกัน เช่น user profile (นานขึ้น) vs notifications (สั้นลง)
