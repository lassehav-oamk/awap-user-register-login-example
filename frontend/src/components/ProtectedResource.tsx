import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router'
import styles from './ProtectedResource.module.css'

const API_URL = 'http://localhost:3000'

interface ProtectedResourceProps {
  token: string | null
  setToken: (token: string | null) => void
}

function ProtectedResource({ token, setToken }: ProtectedResourceProps) {
  const [data, setData] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const fetchProtectedData = async () => {
      if (!token) {
        setError('No token found. Please login first.')
        setLoading(false)
        return
      }

      try {
        const response = await fetch(`${API_URL}/protected-resource`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        })

        if (response.ok) {
          const result = await response.json()
          setData(result.data)
        } else if (response.status === 401) {
          setError('Unauthorized. Your token may be invalid or expired.')
          setToken(null)
          setTimeout(() => navigate('/login'), 2000)
        } else {
          setError('Failed to fetch protected resource.')
        }
      } catch (err) {
        setError('Network error. Make sure the backend is running on port 3000.')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchProtectedData()
  }, [token, setToken, navigate])

  const handleLogout = () => {
    setToken(null)
    navigate('/login')
  }

  if (loading) {
    return <div className={styles.container}><p className={styles.loading}>Loading...</p></div>
  }

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>Protected Resource</h2>
      {data && (
        <div className={styles.dataDisplay}>
          <h3>Success!</h3>
          <p>Current token: { token }</p>
          <p>{data}</p>
        </div>
      )}
      {error && <p className={styles.errorMessage}>{error}</p>}
      <button onClick={handleLogout} className={styles.logoutButton}>
        Logout
      </button>
    </div>
  )
}

export default ProtectedResource
