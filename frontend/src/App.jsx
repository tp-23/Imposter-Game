import { useState } from 'react'
import Lobby from './screens/LobbyScreen.jsx'
import PassPhone from './screens/PassPhone.jsx'
import ClueRound from './screens/ClueRound.jsx'
import VoteScreen from './screens/VoteScreen.jsx'
import ResultScreen from './screens/ResultScreen.jsx'
import { createRound } from './api.js'
import { decideWinner } from './rules.js'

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
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [starting, setStarting] = useState(false)

  async function startGame() {
    if (starting) return
    setStarting(true)
    setError('')

    try {
      const created = await createRound({
        theme_id: settings.themeId,
        difficulty: settings.difficulty,
        player_ids: players.map((player) => player.id),
        imposter_count: settings.imposterCount,
        hints_enabled: settings.hintsEnabled,
      })
      setRound(created)
      setResult(null)
      setScreen('pass')
    } catch (err) {
      setError(err.message)
    } finally {
      setStarting(false)
    }
  }

  function finishVote(votes) {
    setResult(
      decideWinner({
        votes,
        players,
        imposterIds: round.imposter_ids,
      }),
    )
    setScreen('result')
  }

  function revealOnly() {
    setResult(null)
    setScreen('result')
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
          <PassPhone players={players} round={round} onDone={() => setScreen('clues')} />
        )}

        {screen === 'clues' && (
          <ClueRound
            players={players}
            timerEnabled={settings.timerEnabled}
            onDone={() => setScreen('choose')}
          />
        )}

        {screen === 'choose' && (
          <>
            <header className="stack">
              <h2 className="title">Clues are done</h2>
              <p className="muted">
                Vote someone out, or skip the vote and just see who the imposter was.
              </p>
            </header>
            <button className="btn btn-primary btn-wide" type="button" onClick={() => setScreen('vote')}>
              Vote someone out
            </button>
            <button className="btn btn-ghost btn-wide" type="button" onClick={revealOnly}>
              Just reveal the imposter
            </button>
          </>
        )}

        {screen === 'vote' && (
          <VoteScreen players={players} onDone={finishVote} />
        )}

        {screen === 'result' && round && (
          <ResultScreen
            players={players}
            round={round}
            result={result}
            onPlayAgain={startGame}
            onNewGame={() => setScreen('lobby')}
          />
        )}
      </div>
    </div>
  )
}