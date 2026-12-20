import { useEffect, useState } from 'react'

const CLUE_SECONDS = 30

export default function ClueRound({ players, timerEnabled, onDone }) {
  const [index, setIndex] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState(CLUE_SECONDS)
  const [running, setRunning] = useState(false)

  const player = players[index]
  const isLast = index === players.length - 1

  // A new player means a fresh clock.
  useEffect(() => {
    setSecondsLeft(CLUE_SECONDS)
    setRunning(false)
  }, [index])

  // The countdown itself. The cleanup stops the interval if this unmounts.
  useEffect(() => {
    if (!running) return undefined
    const id = setInterval(() => {
      setSecondsLeft((seconds) => Math.max(0, seconds - 1))
    }, 1000)
    return () => clearInterval(id)
  }, [running])

  // At zero, stop the clock.
  useEffect(() => {
    if (secondsLeft === 0) setRunning(false)
  }, [secondsLeft])

  function next() {
    if (isLast) {
      onDone()
    } else {
      setIndex(index + 1)
    }
  }

  return (
    <>
      <header className="stack">
        <p className="label">
          Clue {index + 1} of {players.length}
        </p>
        <h2 className="turn-name">{player.name}, your clue</h2>
        <p className="muted">One sentence. Do not say the word. Do not make it obvious.</p>
      </header>

      {timerEnabled && (
        <div className="card stack">
          <p className={`timer ${secondsLeft <= 10 ? 'is-low' : ''}`}>{secondsLeft}</p>
          {!running && secondsLeft === CLUE_SECONDS && (
            <button className="btn btn-primary" type="button" onClick={() => setRunning(true)}>
              Start the clock
            </button>
          )}
          {running && <p className="muted tiny">Speaking time. The clock stops at zero.</p>}
          {secondsLeft === 0 && <p className="error">Time up. Say it now or pass.</p>}
        </div>
      )}

      <button className="btn btn-primary btn-wide" type="button" onClick={next}>
        {isLast ? 'Everyone has given a clue' : 'Next player'}
      </button>
    </>
  )
}