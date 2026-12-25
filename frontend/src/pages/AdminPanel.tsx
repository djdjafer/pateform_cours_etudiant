import { useEffect, useState } from 'react'
import api from '../api/client'

interface PendingUser {
  id: string
  email: string
  first_name: string
  full_name: string
  matricule: string
  group: string | null
  date_inscription: string
}

const AdminPanel: React.FC = () => {
  const [pendingUsers, setPendingUsers] = useState<PendingUser[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchPending = async () => {
      try {
        const response = await api.get('/admin/users/pending')
        setPendingUsers(response.data || [])
      } catch (err: any) {
        setError(
          err.response?.data?.detail || 'Unable to load pending registrations'
        )
      } finally {
        setLoading(false)
      }
    }
    fetchPending()
  }, [])

  const handleValidate = async (userId: string) => {
    if (!window.confirm(`Validate this user's registration?`)) return
    try {
      await api.post(`/admin/users/${userId}/validate`)
      setPendingUsers(pendingUsers.filter((u) => u.id !== userId))
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Error during validation')
    }
  }

  const handleRefuse = async (userId: string) => {
    if (!window.confirm(`Refuse this user's registration?`)) return
    try {
      await api.post(`/admin/users/${userId}/refuse`)
      setPendingUsers(pendingUsers.filter((u) => u.id !== userId))
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Error during refusal')
    }
  }

  return (
    <div className="page admin-page">
      <div className="container">
        <h1>Admin Panel</h1>
        <p className="subtitle">
          Manage student registrations and validate access to the platform.
        </p>

        {error && <div className="error">{error}</div>}

        <h2 className="section-title">Pending registrations</h2>
        {loading ? (
          <p className="small">Loading registrations...</p>
        ) : pendingUsers.length === 0 ? (
          <p className="small">No pending registrations.</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Full name</th>
                <th>Email</th>
                <th>Matricule</th>
                <th>Group</th>
                <th>Registration date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pendingUsers.map((user) => (
                <tr key={user.id}>
                  <td>{user.full_name}</td>
                  <td>{user.email}</td>
                  <td>{user.matricule}</td>
                  <td>{user.group || '—'}</td>
                  <td>{new Date(user.date_inscription).toLocaleDateString('en-US')}</td>
                  <td className="actions">
                    <button
                      className="btn btn-success btn-small"
                      onClick={() => handleValidate(user.id)}
                    >
                      Validate
                    </button>
                    <button
                      className="btn btn-danger btn-small"
                      onClick={() => handleRefuse(user.id)}
                    >
                      Refuse
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

export default AdminPanel