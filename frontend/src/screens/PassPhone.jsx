import { useState } from 'react'

export default function PassPhone({ players, round, onDone }) {
  const [index, setIndex] = useState(0)
  const [holding, setHolding] = useState(false)

  const player = players[index]
  const isLast = index === players.length - 1
  const isImposter = round.imposter_ids.includes(player.id)

  function next() {
    setHolding(false)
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
          Player {index + 1} of {players.length}
        </p>
        <h2 className="pass-name">Pass the phone to {player.name}</h2>
      </header>

      <div
        className={`peek ${holding ? 'is-holding' : ''}`}
        onPointerDown={() => setHolding(true)}
        onPointerUp={() => setHolding(false)}
        onPointerLeave={() => setHolding(false)}
        onPointerCancel={() => setHolding(false)}
        onContextMenu={(event) => event.preventDefault()}
      >
        {holding ? (
          isImposter ? (
            <>
              <p className="label">You are the imposter</p>
              <p className="peek-word">{round.hint}</p>
              <p className="muted tiny">Bluff. Do not get caught.</p>
            </>
          ) : (
            <>
              <p className="label">Your word</p>
              <p className="peek-word">{round.word}</p>
              <p className="muted tiny">Give a clue. Do not be too obvious.</p>
            </>
          )
        ) : (
          <>
            <p className="peek-word">Hold to see</p>
            <p className="muted tiny">Keep your thumb down. It hides when you let go.</p>
          </>
        )}
      </div>

      <button className="btn btn-primary btn-wide" onClick={next} disabled={holding}>
        {isLast ? 'Everyone has seen it' : 'Done, pass on'}
      </button>
    </>
  )
}