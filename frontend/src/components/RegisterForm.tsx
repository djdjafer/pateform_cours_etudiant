import { useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client'

interface RegisterFormProps {}

const RegisterForm: React.FC<RegisterFormProps> = () => {
  const [formData, setFormData] = useState({
    email: '',
    first_name: '',
    full_name: '',
    password: '',
    matricule: '',
    group: '',
  })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)
    try {
      await api.post('/auth/register', formData)
      setSuccess(
        'Your registration has been recorded. It will be validated by the administrator. You will receive an email once validated.'
      )
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Error during registration')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-form">
      <h2>Sign up</h2>
      {error && <div className="error">{error}</div>}
      {success && <div className="success">{success}</div>}
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            type="email"
            id="email"
            name="email"
            required
            value={formData.email}
            onChange={handleChange}
            placeholder="your.email@example.com"
          />
        </div>
        <div className="form-group">
          <label htmlFor="first_name">First name</label>
          <input
            type="text"
            id="first_name"
            name="first_name"
            required
            value={formData.first_name}
            onChange={handleChange}
            placeholder="Your first name"
          />
        </div>
        <div className="form-group">
          <label htmlFor="full_name">Full name</label>
          <input
            type="text"
            id="full_name"
            name="full_name"
            required
            value={formData.full_name}
            onChange={handleChange}
            placeholder="Your full name"
          />
        </div>
        <div className="form-group">
          <label htmlFor="matricule">Student matricule</label>
          <input
            type="text"
            id="matricule"
            name="matricule"
            required
            value={formData.matricule}
            onChange={handleChange}
            placeholder="Ex: 2024001"
          />
        </div>
        <div className="form-group">
          <label htmlFor="group">Group / Class</label>
          <input
            type="text"
            id="group"
            name="group"
            value={formData.group}
            onChange={handleChange}
            placeholder="Ex: L3 EA 1"
          />
        </div>
        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input
            type="password"
            id="password"
            name="password"
            required
            minLength={6}
            value={formData.password}
            onChange={handleChange}
            placeholder="••••••••"
          />
        </div>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Signing up...' : 'Sign up'}
        </button>
      </form>
      <p className="switch">
        Already have an account?{' '}
        <Link to="/login">Log in</Link>
      </p>
    </div>
  )
}

export default RegisterForm