import {useState, useEffect} from 'react'
import {getHealth} from "./api.js"

export default function App() {
  const[status, setStatus] = useState("checking")

  useEffect(() => {
    getHealth()
    .then((data) => setStatus(data.status))
    .catch(() => setStatus("offline"))
  }, [])

  return (
    <main className = "app">
      <h1>Imposter Game</h1>
      <p> Backend Status: {status} </p>
    </main>
  )

}