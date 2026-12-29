// US-25a: one shared pass threshold for all practice missions.
export const MIN_WORDS = 45
export const MIN_SECONDS = 5
export const words = (text) => text.match(/[A-Za-z]+(?:['’][A-Za-z]+)*/g) ?? []
export const paceLabel = (wpm) => (wpm < 120 ? 'ช้าไป' : wpm > 150 ? 'เร็วไป' : 'เหมาะสม')
export const longPauses = (gaps) => gaps.filter(([start, end]) => end - start > 2 + 1e-8)

// Explicitly simulated speech timeline. The sample transcripts are not
// transcriptions of the microphone. Active seconds exclude the Pause button.
export function demoAt(s, elapsed) {
  const t = Math.max(0, Math.min(elapsed, s.seconds))
  const talking = (until) =>
    until - s.gaps.reduce((n, [a, b]) => n + Math.max(0, Math.min(until, b) - a), 0)
  const tokens = s.sample.split(/\s+/)
  const n =
    t === s.seconds ? tokens.length : Math.floor((tokens.length * talking(t)) / talking(s.seconds))
  return {
    raw: tokens.slice(0, n).join(' '),
    gaps: s.gaps.filter(([a]) => a < t).map(([a, b]) => [a, Math.min(b, t)]),
  }
}
export function fillers(raw, elapsed, gaps = []) {
  const tokens = words(raw.toLowerCase())
  const duration = elapsed - gaps.reduce((n, [a, b]) => n + b - a, 0)
  const hits = []
  tokens.forEach((word, i) => {
    const term = word === 'you' && tokens[i + 1] === 'know' ? 'you know' : word
    if (!['um', 'uh', 'like', 'you know'].includes(term)) return
    // Simple rule to keep common polite questions from being flagged as filler.
    if (term === 'like' && ['you', 'i', 'we', 'they', 'would'].includes(tokens[i - 1])) return
    let at = (i * duration) / tokens.length
    for (const [a, b] of gaps) if (at >= a) at += b - a
    hits.push({ term, at })
  })
  return hits
}
// Stand-in for semantic evaluation. Each group specifies all the concepts
// expected in one goal. This never consumes the user's on-screen checklist.
const cues = {
  cafe: [
    [/\b(hi|hello|welcome|morning|afternoon)\b/, /\b(hot|cold|ice|iced|sweet|sugar)\b/],
    [
      /\b(coffee|tea|latte|chocolate|juice|espresso|smoothie)\b/,
      /\b(creamy|sweet|fresh|refreshing|milk|strong|tastes?|delicious)\b/,
    ],
    [/\b(baht|dollars?|price|costs?)\b/, /\b(thank|thanks|enjoy|please)\b/],
  ],
  info: [
    [/\b(hello|hi|welcome|morning|afternoon)\b/, /\blibrary\b/],
    [/\bstraight\b/, /\bleft\b/, /\bfountain\b/],
    [/\b(clock|tower)\b/, /\b(make sense|can you|understand|clear|need help|any questions)\b/],
  ],
  class: [
    [/\b(think|believe|prefer|opinion|feel)\b/, /\b(groups?|together|alone)\b/],
    [/\b(because|helps?|learn|easier|reason)\b/, /\b(example|last|once|instance|yesterday)\b/],
    [
      /\b(why|overall|conclusion|sum up|in short|so)\b/,
      /\b(what do you|do you|would you|how about|what about)\b/,
    ],
  ],
  interview: [
    [/\b(my name is|i am|i'm|i’m|i study)\b/, /\b(engineering|computer science|major|degree)\b/],
    [/\b(built|created|designed|developed|implemented)\b/, /\b(cut|reduced|saved|improved|increased)\b/],
    [/\b(join|apply|internship|position)\b/, /\b(because|learn|grow|contribute)\b/],
  ],
  meeting: [
    [/\b(finished|completed|delivered|shipped)\b/, /\b(dashboard|filters?|feature|page|report)\b/],
    [/\b(missing|without|waiting for|need)\b/, /\b(data|records|file)\b/, /\b(cannot|blocked|delay|release)\b/],
    [/\b(could you|can you|please|would you)\b/, /\b(send|share|provide|prepare)\b/, /\b(today|tomorrow|friday|by noon|before lunch)\b/],
  ],
  pitch: [
    [/\bstudents?\b/, /\b(rarely|afraid|struggle|limited|lack|hard)\b/, /\b(speak|speaking|presentation|practice)\b/],
    [/\b(app|platform|tool|product)\b/, /\b(feedback|rehearse|simulates|coaching)\b/],
    [/\b(help|introduce|support|fund|partner)\b/, /\b(pilot|trial|schools?)\b/],
  ],
}
export const mockGoals = (stage, text) =>
  cues[stage.id].map((group) => group.every((re) => re.test(text.toLowerCase())))
export function assess(
  stage,
  { raw, corrected = raw, elapsed, seen = false, gaps = [], signal = true },
) {
  const count = signal ? words(raw).length : 0
  const validAudio = signal && elapsed >= MIN_SECONDS && count > 0
  const matched = validAudio ? mockGoals(stage, corrected) : [false, false, false]
  const covered = matched.filter(Boolean).length
  let reason = ''
  if (elapsed < MIN_SECONDS) reason = 'เสียงสั้นเกินกว่าจะวิเคราะห์ได้ (ขั้นต่ำ 5 วินาที)'
  else if (!count) reason = 'ไม่พบเสียงพูดภาษาอังกฤษชัดเจน กรุณาลองใหม่'
  else if (count < MIN_WORDS)
    reason = 'ยังขาดอีก ' + (MIN_WORDS - count) + ' คำ ลองพูดให้ครบ ' + MIN_WORDS + ' คำ'
  else if (!covered) reason = 'ยังไม่พบประเด็นที่ตรงกับบทบาท ลองอีกครั้ง'
  const stars = reason ? 0 : covered
  const xp = stars ? (seen ? 50 : 75) : 0
  const wpm = validAudio ? Math.round((count * 60) / elapsed) : null
  return {
    reason,
    count,
    xp,
    stars,
    seen,
    matched,
    covered,
    elapsed,
    wpm,
    pace: wpm === null ? '' : paceLabel(wpm),
    pauses: validAudio ? longPauses(gaps) : [],
    hits: validAudio ? fillers(raw, elapsed, gaps) : [],
    short: count < 20,
    uncertain: /[\u0E00-\u0E7F]/.test(raw + ' ' + corrected),
  }
}

// Track only silences between audible spans. A deliberate pause cuts the
// current span, so it can never inflate the measured silence interval.
export function soundMeter() {
  let audible = 0,
    quietFrom = null,
    started = false
  const gaps = []
  return {
    sample(rms, seconds) {
      if (rms > 0.012) {
        if (quietFrom !== null) gaps.push([quietFrom, seconds])
        audible++
        started = true
        quietFrom = null
      } else if (started && quietFrom === null) quietFrom = seconds
    },
    break() {
      quietFrom = null
      started = false
    },
    report() {
      return { signal: audible >= 5, gaps: gaps.slice() }
    },
  }
}
