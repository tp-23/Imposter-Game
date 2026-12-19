import { useEffect, useState } from 'react'
import { getThemes } from '../api.js'

function makeId() {
  return `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}

export default function Lobby({ players, onPlayersChange, settings, onSettingsChange, onStart }) {
  const [name, setName] = useState('')
  const [themes, setThemes] = useState([])
  const [themeError, setThemeError] = useState('')

  useEffect(() => {
    let cancelled = false

    getThemes()
      .then((data) => {
        if (cancelled) return
        setThemes(data.themes)
        const known = data.themes.some((theme) => theme.id === settings.themeId)
        if (!known && data.themes.length > 0) {
          onSettingsChange({ ...settings, themeId: data.themes[0].id })
        }
      })
      .catch((error) => {
        if (cancelled) return
        setThemeError(error.message)
      })

    return () => {
      cancelled = true
    }
  }, [])

  function addPlayer(event) {
    event.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return
    onPlayersChange([...players, { id: makeId(), name: trimmed }])
    setName('')
  }

  function removePlayer(id) {
    onPlayersChange(players.filter((player) => player.id !== id))
  }

  function chooseTheme(themeId) {
    onSettingsChange({ ...settings, themeId })
  }

  const canStart = players.length >= 3 && Boolean(settings.themeId)

  return (
    <>
      <header className="stack">
        <h1 className="title">Imposter</h1>
        <p className="muted">
          One phone, passed around. Everyone gets the same word, except the imposter.
        </p>
      </header>

      <section className="card stack">
        <h2 className="label">Players ({players.length})</h2>

        <form className="name-form" onSubmit={addPlayer}>
          <input
            className="input"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Add a player's name"
            maxLength={14}
            autoComplete="off"
          />
          <button className="btn btn-primary" type="submit">
            Add
          </button>
        </form>

        {players.length === 0 && (
          <p className="muted tiny">No players yet. You need at least 3.</p>
        )}

        <ul className="player-list">
          {players.map((player) => (
            <li className="player" key={player.id}>
              <span>{player.name}</span>
              <button
                className="remove"
                type="button"
                onClick={() => removePlayer(player.id)}
                aria-label={`Remove ${player.name}`}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="card stack">
        <h2 className="label">Theme</h2>

        {themeError && <p className="error">Could not load themes: {themeError}</p>}

        <div className="theme-grid">
          {themes.map((theme) => (
            <button
              key={theme.id}
              type="button"
              className={`theme-card ${theme.id === settings.themeId ? 'is-active' : ''}`}
              onClick={() => chooseTheme(theme.id)}
            >
              <span className="theme-emoji">{theme.emoji}</span>
              <span>{theme.name}</span>
              <span className="count">
                {theme.counts.easy + theme.counts.medium + theme.counts.hard} words
              </span>
            </button>
          ))}
        </div>
      </section>

      <button className="btn btn-primary btn-wide" disabled={!canStart} onClick={onStart}>
        {canStart ? 'Start game' : 'Add 3 players to start'}
      </button>
    </>
  )
}