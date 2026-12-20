import { topVoted } from '../rules.js'

export default function ResultScreen({ players, round, result, onPlayAgain, onNewGame }) {
  const imposters = players.filter((player) => round.imposter_ids.includes(player.id))
  const imposterLabel = imposters.length > 1 ? 'The imposters were' : 'The imposter was'
  const nameOf = (id) => players.find((player) => player.id === id)?.name ?? 'someone'

  const counts = result ? result.counts : null
  const top = counts ? topVoted(counts) : null
  const maxCount = counts ? Math.max(1, ...Object.values(counts)) : 1

  return (
    <>
      {result ? (
        <div className={`banner ${result.winner === 'crew' ? 'banner-crew' : 'banner-imposters'}`}>
          <p className="label">The group voted</p>
          <h2 className="title">
            {result.winner === 'crew' ? 'Crew wins' : 'Imposters win'}
          </h2>
          <p className="muted">
            {result.caughtId
              ? `${nameOf(result.caughtId)} was voted out, and was an imposter.`
              : result.tied
                ? 'The vote was tied, so nobody was voted out.'
                : `${nameOf(top.ids[0])} was voted out, and was not an imposter.`}
          </p>
        </div>
      ) : (
        <div className="banner">
          <p className="label">Straight reveal</p>
          <h2 className="title">Here is who it was</h2>
        </div>
      )}

      <section className="card stack">
        <h3 className="label">{imposterLabel}</h3>
        <div className="reveal-list">
          {imposters.map((player) => (
            <span className="reveal" key={player.id}>
              {player.name}
            </span>
          ))}
        </div>
      </section>

      <section className="card stack">
        <h3 className="label">The word was</h3>
        <p className="word">{round.word}</p>
        {round.hints_enabled && <p className="muted tiny">Imposter hint: {round.hint}</p>}
      </section>

      {counts && (
        <section className="card stack">
          <h3 className="label">The votes</h3>
          <div className="tally">
            {players.map((player) => (
              <div className="tally-row" key={player.id}>
                <span>{player.name}</span>
                <span className="bar" style={{ width: `${(counts[player.id] / maxCount) * 100}%` }} />
                <span className="count">{counts[player.id]}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="row">
        <button className="btn btn-primary" type="button" onClick={onPlayAgain}>
          Play again
        </button>
        <button className="btn btn-ghost" type="button" onClick={onNewGame}>
          Back to lobby
        </button>
      </div>
    </>
  )
}