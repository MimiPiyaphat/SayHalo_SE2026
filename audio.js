// The camera stays in a separate stream and never reaches MediaRecorder.
export function stopTracks(stream) {
  stream?.getTracks().forEach((t) => t.stop())
}
export async function openMic() {
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder || !window.AudioContext)
    throw Error('unsupported')
  const ctx = new AudioContext()
  let stream, rec
  try {
    await ctx.resume()
    stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    const analyser = ctx.createAnalyser()
    analyser.fftSize = 2048
    ctx.createMediaStreamSource(stream).connect(analyser)
    const samples = new Float32Array(analyser.fftSize)
    rec = new MediaRecorder(stream)
    const chunks = []
    const recording = new Promise((resolve) => {
      rec.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data)
      }
      rec.onstop = () => resolve(chunks.length ? new Blob(chunks, { type: rec.mimeType }) : null)
      rec.onerror = () => resolve(null)
    })
    let stopped = false
    return {
      start() {
        rec.start()
      },
      pause() {
        if (rec.state === 'recording') rec.pause()
      },
      resume() {
        if (rec.state === 'paused') rec.resume()
      },
      get ended() {
        return rec.state === 'inactive' || stream.getAudioTracks()[0]?.readyState === 'ended'
      },
      read() {
        analyser.getFloatTimeDomainData(samples)
        let power = 0
        for (const sample of samples) power += sample * sample
        return Math.sqrt(power / samples.length)
      },
      stop() {
        if (!stopped) {
          stopped = true
          if (rec.state !== 'inactive') rec.stop()
          stopTracks(stream)
          ctx.close().catch(() => {})
        }
        return recording
      },
    }
  } catch (error) {
    stopTracks(stream)
    ctx.close().catch(() => {})
    throw error
  }
}
