import { stopTracks } from '../shared/audio.js'

// Default sessions produce only levels and elapsed time, never a captured file.
function mockMic() {
  let ended = false
  return {
    start() {},
    read: () => Math.random() / 9,
    get ended() { return ended },
    async stop() { ended = true; return null },
  }
}

// S-12 owns the preview until it passes the stream to this session.
export async function startSession(camera, acquire = mockMic, now = () => performance.now()) {
  let mic
  try {
    mic = await acquire()
    mic.start()
  } catch (error) {
    mic?.stop()
    stopTracks(camera)
    throw error
  }
  const start = now()
  const elapsed = () => Math.floor((now() - start) / 1000)
  let result
  return {
    elapsed,
    read: mic.read,
    get ended() {
      return mic.ended
    },
    finish() {
      if (!result) {
        const durationSeconds = elapsed()
        stopTracks(camera)
        result = mic.stop().then((audio) => ({ audio, durationSeconds, ...(acquire === mockMic && { mock: true }) }))
      }
      return result
    },
  }
}

export function recordingError({ audio, durationSeconds, mock }) {
  if (durationSeconds < 5) return 'เสียงสั้นเกินกว่าจะวิเคราะห์ได้ (ขั้นต่ำ 5 วินาที)'
  if (!mock && !audio?.size) return 'ไม่ได้รับเสียงจากไมค์ กรุณาตรวจสอบอุปกรณ์แล้วลองใหม่'
}

export function cueIndex(seconds, target) {
  return seconds < target * 0.15 ? 0 : seconds < target * 0.85 ? 1 : 2
}
