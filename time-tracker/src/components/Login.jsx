import { signInWithPopup } from "firebase/auth"
import { auth, provider } from "../firebase/firebase"

export default function Login() {
  const login = async () => {
  try {
    await signInWithPopup(auth, provider)
  } catch (err) {
    console.error(err)
    alert(err.message)
  }
}


  return (
    <div className="card">
      <h1>⏱ TimeTracker</h1>
      <p>Track your time. Improve your life.</p>

      <button className="btn" onClick={login}>
        Sign in with Google
      </button>
    </div>
  )
}
