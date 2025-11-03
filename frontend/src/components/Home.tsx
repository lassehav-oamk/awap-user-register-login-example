import { Link } from 'react-router'
import styles from './Home.module.css'

interface HomeProps {
  token: string | null
  setToken: (token: string | null) => void
}

function Home({ token, setToken }: HomeProps) {
  return (
    <div className={styles.container}>
      <h1 className={styles.title}>JWT Authentication Demo</h1>
      <p className={styles.description}>This is a demonstration of user registration, login, and protected resource access using JWT tokens.</p>

      <div className={styles.buttons}>
        {!token ? (
          <>
            <Link to="/register" className={styles.button}>
              Register
            </Link>
            <Link to="/login" className={styles.button}>
              Login
            </Link>
          </>
        ) : (
          <>
            <Link to="/protected" className={styles.button}>
              Access Protected Resource
            </Link>
            <button
              onClick={() => setToken(null)}
              className={styles.button}
            >
              Logout
            </button>
          </>
        )}
      </div>

      <div className={styles.infoSection}>
        <h3>How it works:</h3>
        <ol>
          <li>Register a new account with your email and password</li>
          <li>Login with your credentials to receive a JWT token</li>
          <li>Access the <Link to="/protected">protected resource</Link> using your JWT token</li>
        </ol>
        <p className={styles.note}>
          Note: Make sure the backend server is running on port 3000 before testing the authentication flow.
        </p>
      </div>
    </div>
  )
}

export default Home
