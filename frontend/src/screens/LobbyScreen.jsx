import { useEffect, useState } from 'react'
import { getThemes } from '../api.js'

function makeId() {
  return `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}

const DIFFICULTIES = [
  { id: 'easy', label: 'Easy' },
  { id: 'medium', label: 'Medium' },
  { id: 'hard', label: 'Hard' },
]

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
    const remaining = players.filter((player) => player.id !== id)
    onPlayersChange(remaining)
    const maxImposters = Math.max(1, remaining.length - 2)
    if (settings.imposterCount > maxImposters) {
      onSettingsChange({ ...settings, imposterCount: maxImposters })
    }
  }

  function changeTheme(themeId) {
    onSettingsChange({ ...settings, themeId })
  }

  function changeDifficulty(difficulty) {
    onSettingsChange({ ...settings, difficulty })
  }

  const maxImposters = Math.max(1, players.length - 2)
  const canStart = players.length >= 3 && Boolean(settings.themeId)

  function changeImposters(delta) {
    const next = Math.min(Math.max(1, settings.imposterCount + delta), maxImposters)
    onSettingsChange({ ...settings, imposterCount: next })
  }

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
        <div className="spread">
          <h2 className="label">Imposters</h2>
          <div className="stepper">
            <button
              className="btn btn-small"
              type="button"
              onClick={() => changeImposters(-1)}
              disabled={settings.imposterCount <= 1}
              aria-label="One fewer imposter"
            >
              −
            </button>
            <span className="stepper-value">{settings.imposterCount}</span>
            <button
              className="btn btn-small"
              type="button"
              onClick={() => changeImposters(1)}
              disabled={settings.imposterCount >= maxImposters}
              aria-label="One more imposter"
            >
              +
            </button>
          </div>
        </div>
        <p className="muted tiny">
          {players.length < 3
            ? 'Add 3 players first.'
            : `Maximum ${maxImposters} with ${players.length} players, so at least 2 stay on the crew.`}
        </p>
      </section>

      <section className="card stack">
        <h2 className="label">Difficulty</h2>
        <div className="segmented">
          {DIFFICULTIES.map((level) => (
            <button
              key={level.id}
              type="button"
              className={`seg ${settings.difficulty === level.id ? 'is-active' : ''}`}
              onClick={() => changeDifficulty(level.id)}
            >
              {level.label}
            </button>
          ))}
        </div>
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
              onClick={() => changeTheme(theme.id)}
            >
              <span className="theme-emoji">{theme.emoji}</span>
              <span>{theme.name}</span>
              <span className="count">
                {theme.counts[settings.difficulty] ?? 0} {settings.difficulty}
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="card">
        <label className="toggle-row">
          <span>
            Hints for the imposter
            <span className="count">The imposter sees a vague line, not the word</span>
          </span>
          <input
            type="checkbox"
            checked={settings.hintsEnabled}
            onChange={(event) =>
              onSettingsChange({ ...settings, hintsEnabled: event.target.checked })
            }
          />
        </label>

        <label className="toggle-row">
          <span>
            Time limit per clue
            <span className="count">30 seconds each, counted on screen</span>
          </span>
          <input
            type="checkbox"
            checked={settings.timerEnabled}
            onChange={(event) =>
              onSettingsChange({ ...settings, timerEnabled: event.target.checked })
            }
          />
        </label>
      </section>

      <button className="btn btn-primary btn-wide" disabled={!canStart} onClick={onStart}>
        {canStart ? 'Start game' : 'Add 3 players to start'}
      </button>
    </>
  )
}