import { useState } from 'react'
import Lobby from './screens/LobbyScreen.jsx'
import PassPhone from './screens/PassPhone.jsx'
import { createRound } from './api.js'

export default function App() {
  const [screen, setScreen] = useState('lobby')
  const [players, setPlayers] = useState([])
  const [settings, setSettings] = useState({
    themeId: 'bollywood',
    difficulty: 'easy',
    imposterCount: 1,
    hintsEnabled: true,
    timerEnabled: false,
  })
  const [round, setRound] = useState(null)
  const [error, setError] = useState('')
  const [starting, setStarting] = useState(false)

  async function startGame() {
    if (starting) return
    setStarting(true)
    setError('')

    try {
      const created = await createRound({
        theme_id: settings.themeId,
        player_ids: players.map((player) => player.id),
      })
      setRound(created)
      setScreen('pass')
    } catch (err) {
      setError(err.message)
    } finally {
      setStarting(false)
    }
  }

  return (
    <div className="app">
      <div className="screen">
        {screen === 'lobby' && (
          <>
            <Lobby
              players={players}
              onPlayersChange={setPlayers}
              settings={settings}
              onSettingsChange={setSettings}
              onStart={startGame}
            />
            {error && <p className="error">Could not start: {error}</p>}
          </>
        )}

        {screen === 'pass' && round && (
          <PassPhone
            players={players}
            round={round}
            onDone={() => setScreen('placeholder')}
          />
        )}

        {screen === 'placeholder' && (
          <div className="card stack">
            <h2 className="title">Everyone has seen their word</h2>
            <p className="muted">
              Next stage: the clue round and the game rules, so the group decides how many
              imposters there are and whether the timer runs.
            </p>
            <button className="btn btn-ghost" onClick={() => setScreen('lobby')}>
              Back to lobby
            </button>
          </div>
        )}
      </div>
    </div>
  )
}