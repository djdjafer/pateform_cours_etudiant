import RegisterForm from '../components/RegisterForm'

const Register: React.FC = () => {
  return (
    <div className="page auth-page">
      <div className="auth-container">
        <RegisterForm />
      </div>
    </div>
  )
}

export default Register