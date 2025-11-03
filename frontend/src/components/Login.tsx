import { useState, FormEvent } from 'react'
import { useNavigate } from 'react-router'
import styles from './Auth.module.css'

const API_URL = 'http://localhost:3000'

interface LoginProps {
  setToken: (token: string | null) => void
}

function Login({ setToken }: LoginProps) {
  const [userEmail, setUserEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')

    try {
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userEmail, password }),
      })

      if (response.ok) {
        const token = await response.json()
        setToken(token)
        navigate('/protected')
      } else if (response.status === 404) {
        setError('User not found. Please register first.')
      } else if (response.status === 401) {
        setError('Invalid password. Please try again.')
      } else {
        setError('Login failed. Please try again.')
      }
    } catch (err) {
      setError('Network error. Make sure the backend is running on port 3000.')
      console.error(err)
    }
  }

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>Login</h2>
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.formGroup}>
          <label htmlFor="email" className={styles.label}>Email:</label>
          <input
            type="email"
            id="email"
            value={userEmail}
            onChange={(e) => setUserEmail(e.target.value)}
            required
            placeholder="user@example.com"
            className={styles.input}
          />
        </div>
        <div className={styles.formGroup}>
          <label htmlFor="password" className={styles.label}>Password:</label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="Enter password"
            className={styles.input}
          />
        </div>
        <button type="submit" className={styles.button}>Login</button>
      </form>
      {error && <p className={styles.errorMessage}>{error}</p>}
      <p className={styles.authLink}>
        Don't have an account? <a href="/register">Register here</a>
      </p>
    </div>
  )
}

export default Login
