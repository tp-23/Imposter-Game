import { useState } from 'react'

export default function VoteScreen({ players, onDone }) {
  const [index, setIndex] = useState(0)
  const [choice, setChoice] = useState(null)
  const [votes, setVotes] = useState({})

  const voter = players[index]
  const isLast = index === players.length - 1
  const others = players.filter((player) => player.id !== voter.id)

  function castVote() {
    if (!choice) return
    const nextVotes = { ...votes, [voter.id]: choice }

    if (isLast) {
      onDone(nextVotes)
    } else {
      setVotes(nextVotes)
      setChoice(null)
      setIndex(index + 1)
    }
  }

  return (
    <>
      <header className="stack">
        <p className="label">
          Vote {index + 1} of {players.length}
        </p>
        <h2 className="pass-name">Pass the phone to {voter.name}</h2>
        <p className="muted">Who is the imposter? Pick one name. Nobody sees your pick.</p>
      </header>

      <div className="vote-grid">
        {others.map((player) => (
          <button
            key={player.id}
            type="button"
            className={`vote-option ${choice === player.id ? 'is-chosen' : ''}`}
            onClick={() => setChoice(player.id)}
          >
            {player.name}
          </button>
        ))}
      </div>

      <button
        className="btn btn-primary btn-wide"
        type="button"
        onClick={castVote}
        disabled={!choice}
      >
        {isLast ? 'Count the votes' : 'Cast vote and pass on'}
      </button>
    </>
  )
}