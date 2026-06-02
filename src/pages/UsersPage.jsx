import { useState } from 'react';
import ErrorMessage from '../components/ErrorMessage';
import LoadingSpinner from '../components/LoadingSpinner';
import UserCard from '../components/UserCard';
import UserForm from '../components/UserForm';
import { useCreateUser } from '../hooks/useCreateUser';
import { useDeleteUser } from '../hooks/useDeleteUser';
import { useUpdateUser } from '../hooks/useUpdateUser';
import { useUsers } from '../hooks/useUsers';

// ─────────────────────────────────────────────────────────────────────────────
// TODO 7 — Import and use your custom hooks
//
// Replace the stub values below with real hook calls:
//
//   import { useUsers }      from '../hooks/useUsers'
//   import { useCreateUser } from '../hooks/useCreateUser'
//   import { useUpdateUser } from '../hooks/useUpdateUser'
//   import { useDeleteUser } from '../hooks/useDeleteUser'
//
// Then destructure what you need from each hook and remove the stubs.
//
// Questions to answer before coding:
//   a) After calling useDeleteUser().mutate(id), why does the list re-render
//      automatically without you calling setUsers()?
//   b) What renders while isLoading is true? What renders during isPending?
//   c) What is the difference between isLoading and isFetching in TanStack Query?
// ─────────────────────────────────────────────────────────────────────────────

// // STUBS — replace these with real hook calls once you implement the hooks
// const users    = []
// const isLoading = false
// const isError   = false
// const error     = null
// const refetch   = () => {}

export default function UsersPage() {
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const { data: users = [], isLoading, isError, error, refetch } = useUsers();
  const createUserMutation = useCreateUser();
  const updateUserMutation = useUpdateUser();
  const deleteUserMutation = useDeleteUser();

  const handleCreate = (formData) => {
    // TODO: call createUser.mutate(formData)
    // On success: close the form
    createUserMutation.mutate(formData, {
      onSuccess: () => {
        setShowForm(false);
      },
    });
    console.log('TODO — create:', formData);
  };

  const handleUpdate = (formData) => {
    // TODO: call updateUser.mutate(formData)
    // On success: close the edit form
    updateUserMutation.mutate(formData, {
      onSuccess: () => {
        setEditingUser(null);
      },
    });
    console.log('TODO — update:', formData);
  };

  const handleDelete = (id) => {
    // TODO: call deleteUser.mutate(id)
    deleteUserMutation.mutate(id);
    console.log('TODO — delete id:', id);
  };

  const openEdit = (user) => setEditingUser(user);

  if (isLoading) return <LoadingSpinner message="Fetching users…" />;
  if (isError)
    return <ErrorMessage message={error?.message} onRetry={refetch} />;

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Users</h1>
            <p className="text-sm text-gray-500 mt-1">
              {users.length} total · powered by TanStack Query
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => refetch()}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors"
            >
              Refetch
            </button>
            <button
              onClick={() => setShowForm(true)}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
            >
              + Add User
            </button>
          </div>
        </div>

        {/* Users Grid */}
        {users.length === 0 ? (
          <p className="text-center text-gray-400 py-20">No users found.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {users.map((user) => (
              <UserCard
                key={user.id}
                user={user}
                onDelete={handleDelete}
                onEdit={openEdit}
                isDeleting={
                  deleteUserMutation.isPending &&
                  deleteUserMutation.variables === user.id
                }
              />
            ))}
          </div>
        )}
      </div>

      {/* Create Form */}
      {showForm && (
        <UserForm
          onSubmit={handleCreate}
          onCancel={() => setShowForm(false)}
          isPending={createUserMutation.isPending}
        />
      )}

      {/* Edit Form */}
      {editingUser && (
        <UserForm
          initialData={editingUser}
          onSubmit={handleUpdate}
          onCancel={() => setEditingUser(null)}
          isPending={updateUserMutation.isPending}
        />
      )}
    </div>
  );
}
