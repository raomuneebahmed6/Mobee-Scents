// The "psst" of an atomiser, made in the browser so there is no audio file to download.
let ctx
export default function spraySound() {
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return
  ctx ||= new AC()
  ctx.resume()
  const t = ctx.currentTime, len = .55, buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * len), ctx.sampleRate), d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  const noise = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), peak = ctx.createBiquadFilter(), gain = ctx.createGain()
  noise.buffer = buf
  hp.type = 'highpass'; hp.frequency.setValueAtTime(2600, t); hp.frequency.linearRampToValueAtTime(4200, t + len)
  peak.type = 'peaking'; peak.frequency.value = 6500; peak.Q.value = .8; peak.gain.value = 7
  gain.gain.setValueAtTime(0.0001, t); gain.gain.exponentialRampToValueAtTime(.22, t + .025); gain.gain.setValueAtTime(.2, t + .24); gain.gain.exponentialRampToValueAtTime(0.0001, t + len)
  noise.connect(hp).connect(peak).connect(gain).connect(ctx.destination)
  noise.start(t); noise.stop(t + len)
  // the soft click of the pump going down
  const click = ctx.createOscillator(), cg = ctx.createGain()
  click.type = 'triangle'; click.frequency.setValueAtTime(900, t); click.frequency.exponentialRampToValueAtTime(180, t + .035)
  cg.gain.setValueAtTime(.12, t); cg.gain.exponentialRampToValueAtTime(0.0001, t + .05)
  click.connect(cg).connect(ctx.destination); click.start(t); click.stop(t + .06)
}
