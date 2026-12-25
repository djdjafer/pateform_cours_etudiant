import LoginForm from '../components/LoginForm'

const Login: React.FC = () => {
  return (
    <div className="page auth-page">
      <div className="auth-container">
        <LoginForm />
      </div>
    </div>
  )
}

export default Login