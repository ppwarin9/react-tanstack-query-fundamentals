import QueryProvider from './providers/QueryProvider'
import UsersPage from './pages/UsersPage'

export default function App() {
  return (
    <QueryProvider>
      <UsersPage />
    </QueryProvider>
  )
}
