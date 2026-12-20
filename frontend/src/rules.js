export function tallyVotes(votes, players) {
  const counts = {}
  for (const player of players) {
    counts[player.id] = 0
  }
  for (const targetId of Object.values(votes)) {
    if (counts[targetId] !== undefined) {
      counts[targetId] += 1
    }
  }
  return counts
}

export function topVoted(counts) {
  let best = -1
  let ids = []
  for (const [id, count] of Object.entries(counts)) {
    if (count > best) {
      best = count
      ids = [id]
    } else if (count === best) {
      ids.push(id)
    }
  }
  return { ids, count: best }
}

export function decideWinner({ votes, players, imposterIds }) {
  const counts = tallyVotes(votes, players)
  const top = topVoted(counts)
  const caught = top.ids.length === 1 && imposterIds.includes(top.ids[0])

  return {
    counts,
    caughtId: caught ? top.ids[0] : null,
    tied: top.ids.length > 1,
    winner: caught ? 'crew' : 'imposters',
  }
}