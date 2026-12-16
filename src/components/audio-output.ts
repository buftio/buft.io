type Routable = AudioContext & { setSinkId(id: string): Promise<void> }

// On Chromium, opening the default device in the constructor can stall the
// first interaction. Connect that same context to the speakers asynchronously.
export async function openAudioOutput(): Promise<AudioContext> {
  if ('setSinkId' in AudioContext.prototype) {
    let context: Routable | undefined
    try {
      const options = { sampleRate: 48000, sinkId: { type: 'none' } }
      context = new AudioContext(options) as Routable
      await context.setSinkId('')
      return context
    } catch {
      await context?.close().catch(() => {})
    }
  }
  return new AudioContext()
}
