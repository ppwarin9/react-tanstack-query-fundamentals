// ─────────────────────────────────────────────────────────────────────────────
// TODO 6 — Wire delete and update actions
//
// This component receives a user object and two callbacks:
//   onDelete(user.id)       → call useDeleteUser().mutate(user.id)  in UsersPage
//   onEdit(user)            → open the edit form in UsersPage
//
// Your task: make sure the Delete button is disabled while isPending === true
// (pass isPending down as a prop after you implement useDeleteUser).
// ─────────────────────────────────────────────────────────────────────────────

export default function UserCard({
  user,
  onDelete,
  onEdit,
  isDeleting = false,
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow">
      {/* Avatar placeholder */}
      <div className="flex items-center gap-4 mb-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-700 font-bold text-sm select-none">
          {user.name?.charAt(0).toUpperCase()}
        </div>
        <div>
          <p className="font-semibold text-gray-900 text-sm">{user.name}</p>
          <p className="text-xs text-gray-500">{user.email}</p>
        </div>
      </div>

      <div className="space-y-1 text-xs text-gray-500 mb-4">
        <p>
          <span className="font-medium text-gray-700">Phone:</span> {user.phone}
        </p>
        <p>
          <span className="font-medium text-gray-700">Company:</span>{' '}
          {user.company?.name}
        </p>
        <p>
          <span className="font-medium text-gray-700">City:</span>{' '}
          {user.address?.city}
        </p>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => onEdit(user)}
          className="flex-1 rounded-md border border-gray-300 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors"
        >
          Edit
        </button>
        <button
          onClick={() => onDelete(user.id)}
          disabled={isDeleting}
          className="flex-1 rounded-md bg-red-500 py-1.5 text-xs font-medium text-white hover:bg-red-600 disabled:opacity-50 transition-colors"
        >
          {isDeleting ? 'Deleting…' : 'Delete'}
        </button>
      </div>
    </div>
  );
}
