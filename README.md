# React Phase 3 — TanStack Query Training

โปรเจกต์นี้เป็น **training project** สำหรับเรียนรู้ TanStack Query (React Query v5)
ผ่านการ refactor จาก useEffect → TanStack Query แบบ step-by-step

---

## Tech Stack

| เครื่องมือ | เวอร์ชัน |
|---|---|
| Vite | 8.x |
| React | 19.x |
| Tailwind CSS | 4.x |
| Axios | 1.x |
| @tanstack/react-query | 5.x |

Mock API: [JSONPlaceholder](https://jsonplaceholder.typicode.com/users)

---

## วิธีติดตั้งและรัน

```bash
# ติดตั้ง dependencies
pnpm install

# รัน dev server
pnpm dev
```

เปิดบราวเซอร์ที่ `http://localhost:5173`

---

## วิธีเล่น / ลำดับการเรียน

ทำ TODO ตามลำดับ อย่าข้ามขั้น — แต่ละขั้นสร้างต่อกัน

### TODO 1 — ตั้งค่า QueryClientProvider
ไฟล์: `src/providers/QueryProvider.jsx`

ก่อน code ให้ตอบคำถามนี้ก่อน:
> _ทำไม QueryClient ต้องสร้างนอก component body?_

แล้วจึง implement:
1. import `QueryClient`, `QueryClientProvider` จาก `@tanstack/react-query`
2. สร้าง `QueryClient` พร้อม `defaultOptions` (staleTime 5 นาที, retry 1)
3. wrap `{children}` ด้วย `<QueryClientProvider client={queryClient}>`

---

### TODO 2 — ดึงข้อมูล Users ด้วย useQuery
ไฟล์: `src/hooks/useUsers.js`

ก่อน code ให้ตอบคำถามนี้ก่อน:
> _queryKey คืออะไร? ทำไมต้องเป็น array?_

แล้วจึง implement:
1. import `useQuery` + `getUsers`
2. เรียก `useQuery({ queryKey: ['users'], queryFn: getUsers })`
3. return `{ data, isLoading, isError, error, refetch }`

---

### TODO 3 — สร้าง User ด้วย useMutation
ไฟล์: `src/hooks/useCreateUser.js`

ก่อน code ให้ตอบคำถามนี้ก่อน:
> _ต่างกันอย่างไรระหว่าง `mutate()` กับ `mutateAsync()`?_

แล้วจึง implement:
1. import `useMutation`, `useQueryClient`
2. `mutationFn: createUser`
3. `onSuccess` → `invalidateQueries({ queryKey: ['users'] })`

---

### TODO 4 — แก้ไข User + Optimistic Update
ไฟล์: `src/hooks/useUpdateUser.js`

ทำ 2 รอบ:
- **รอบแรก:** basic mutation + invalidation
- **รอบสอง:** เพิ่ม optimistic update ด้วย `onMutate` / `onError` rollback / `onSettled`

ก่อน code ให้ตอบคำถามนี้ก่อน:
> _ทำไมต้อง cancelQueries ก่อน update cache ใน onMutate?_

---

### TODO 5 — ลบ User ด้วย useMutation
ไฟล์: `src/hooks/useDeleteUser.js`

Basic version ก่อน จากนั้น challenge ตัวเองด้วย optimistic delete
(ลบออกจาก cache ทันที แล้ว restore ถ้า error)

---

### TODO 6 — ส่ง isPending ไปให้ UserCard
ไฟล์: `src/components/UserCard.jsx`

ให้ปุ่ม Delete disabled ระหว่าง `isPending === true`
(ต้อง implement TODO 5 ก่อน)

---

### TODO 7 — เชื่อมต่อทุก Hook เข้า UsersPage
ไฟล์: `src/pages/UsersPage.jsx`

> **สำคัญ:** ในไฟล์มี STUBS (ค่า placeholder ชั่วคราว) — เป้าหมายคือ **แทนที่ด้วย hook calls จริง** ไม่ใช่แค่ลบหรือ comment ทิ้ง

ขั้นตอน:

1. **Import hooks ทั้ง 4 ตัว** ที่ด้านบนไฟล์
2. **Call hooks ใน component body** แล้ว destructure ผลลัพธ์ออกมา
   - `useUsers()` → ได้ `users` (จาก `data`), `isLoading`, `isError`, `error`, `refetch`
   - `useCreateUser()` → ได้ mutation object ที่มี `.mutate()` และ `.isPending`
   - เช่นเดียวกันกับ `useUpdateUser()` และ `useDeleteUser()`

   ```js
   // ❌ ผิด — hooks ไม่ใช่ object ที่เรียกตรงๆ ได้
   useCreateUser.mutate(formData)

   // ✅ ถูก — call hook ก่อน แล้วค่อยใช้ผลลัพธ์
   const createMutation = useCreateUser()
   createMutation.mutate(formData)
   ```

3. **เชื่อม handlers** (`handleCreate`, `handleUpdate`, `handleDelete`) กับ mutation ของจริง
4. **ทดสอบ:** กด Refetch / Add User / Edit / Delete แล้วดูว่า cache invalidate ถูกต้อง

---

## หลังทำ TODO ครบ — Review Session

เมื่อทำครบทุก TODO แล้ว ให้บอก Claude ว่า "ทำครบแล้ว"
Claude จะเข้าสู่ **interview mode** และถามคำถาม 5 ข้อทีละข้อ เช่น:

- `isLoading` vs `isFetching` ต่างกันยังไง?
- `staleTime` vs `gcTime` คืออะไร?
- ถ้าไม่ทำ rollback ใน `onError` จะเกิดอะไรขึ้น?
- เมื่อไหรควรใช้ `setQueryData` แทน `invalidateQueries`?
- Optimistic update เหมาะกับ mutation แบบไหน?

---

## โครงสร้างไฟล์

```
src/
  api/
    axiosInstance.js     — Axios instance (baseURL, timeout)
    usersApi.js          — getUsers / createUser / updateUser / deleteUser
  components/
    LoadingSpinner.jsx   — loading UI
    ErrorMessage.jsx     — error UI + retry button
    UserCard.jsx         — แสดงข้อมูล user + Edit/Delete
    UserForm.jsx         — modal form (create & edit)
  hooks/
    useUsers.js          — TODO 2
    useCreateUser.js     — TODO 3
    useUpdateUser.js     — TODO 4
    useDeleteUser.js     — TODO 5
  pages/
    UsersPage.jsx        — TODO 7
  providers/
    QueryProvider.jsx    — TODO 1
  App.jsx
  main.jsx
```

---

## กฎสำคัญ

- ห้ามใช้ Zustand หรือ Redux
- ห้ามดู solution ก่อนลองเองอย่างน้อย 10 นาที
- ทุก TODO มีคำถามให้ตอบก่อน code — ตอบก่อนเสมอ
- ถ้า stuck ให้ถาม Claude ขอ **hint** ไม่ใช่ขอ **solution**
