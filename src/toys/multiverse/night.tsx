import { useEffect, useSyncExternalStore } from 'react'
import { Clock3, Flame, Heart, Moon, Pause, Play, X } from 'lucide-react'
import { lanes, sunrise } from './watch'
import { has, safe } from './story/types'
import type { Props } from './game'

export function Night({ run }: Props) {
  const watch = run.watch
  useSyncExternalStore(watch.subscribe, watch.snapshot, watch.snapshot)
  const { time, mode, lives, hidden, tired, rest } = watch
  const s = run.view.save
  const active = watch.active()
  const spend = (lane: number) => run.defend(lane)
  useEffect(() => {
    const blur = () => {
      if (watch.mode === 'running') watch.toggle()
    }
    window.addEventListener('blur', blur)
    return () => window.removeEventListener('blur', blur)
  }, [watch])
  const call =
    has(s, 'samuel') && [6, 21, 35].some((n) => n < time && time < n + 2.76)
  const sheltered = time < hidden
  const close = () => run.close()
  return (
    <section
      className="mv-night"
      data-hit={watch.hit >= 0 && time - watch.hit < 0.5}
      data-dark={sheltered}
    >
      <header>
        <div className="mv-label">
          {safe(s).toLocaleString('en')} villagers safe
        </div>
        <div className="mv-watchtime">
          <Clock3 size={21} />
          {Math.ceil(sunrise - time)} s until dawn
        </div>
        <div className="mv-vital" aria-label={lives + ' lives'}>
          {[1, 2, 3].map((n) => (
            <Heart
              key={n}
              fill={n <= lives ? '#ff8c68' : 'transparent'}
              size={18}
            />
          ))}
        </div>
      </header>
      <button
        className="mv-round mv-stop"
        onClick={close}
        aria-label="Leave the watch"
      >
        <X />
      </button>
      {watch.playable ? (
        <div className="mv-watchplay">
          {run.map && (
            <div className="mv-flatlanes">
              {lanes.map((lane, i) => (
                <div key={lane} data-lit={time < watch.light[i]}>
                  {active
                    .filter((o) => o.lane === i)
                    .map((o) => (
                      <i
                        key={o.start}
                        style={{ top: 90 * watch.progress(o) + '%' }}
                      />
                    ))}
                </div>
              ))}
            </div>
          )}
          {mode === 'paused' ? (
            <div className="mv-pausecard">
              <div className="mv-label">Paused</div>
              <p>Give an order. Time will wait.</p>
            </div>
          ) : (
            call && <p className="mv-call">Samuel · “You called?”</p>
          )}
          <footer>
            <div className="mv-command">
              <span>
                {sheltered
                  ? 'The bed is hidden'
                  : time < rest
                    ? 'Wick is relighting'
                    : 'Wick · light a lane'}
              </span>
              <button
                aria-label={mode === 'paused' ? 'Resume' : 'Pause'}
                onClick={() => watch.toggle()}
              >
                {mode === 'paused' ? <Play size={15} /> : <Pause size={15} />}
                {mode === 'paused' ? 'Resume' : 'Pause'} <kbd>Space</kbd>
              </button>
            </div>
            <div className="mv-lanes">
              {lanes.map((l, i) => {
                const hit = active.find((o) => o.lane === i)
                const eta = hit && hit.start + hit.time - time
                return (
                  <button
                    key={l}
                    aria-label={'Light ' + l}
                    data-lane={i}
                    data-danger={!!hit}
                    data-lit={time < watch.light[i]}
                    disabled={time < rest}
                    onClick={() => spend(i)}
                  >
                    <span>
                      <Flame size={18} />
                      {l} <kbd>{i + 1}</kbd>
                    </span>
                    <small>
                      {eta
                        ? eta.toFixed(1) + ' s to bed'
                        : time < watch.light[i]
                          ? 'Lit'
                          : 'Clear'}
                    </small>
                    <b
                      style={{
                        width: hit ? watch.progress(hit) * 100 + '%' : '0%',
                      }}
                    />
                  </button>
                )
              })}
            </div>
            <button
              className="mv-hide"
              aria-label="Hide the bed"
              onClick={() => spend(3)}
              disabled={time < tired}
            >
              <Moon size={18} />
              Pip ·{' '}
              {sheltered
                ? 'Hidden for ' + (hidden - time).toFixed(1) + ' s'
                : time < tired
                  ? 'Ready in ' + (tired - time).toFixed(1) + ' s'
                  : 'Hide the bed'}{' '}
              <kbd>4</kbd>
            </button>
          </footer>
        </div>
      ) : (
        <section className="mv-sheet">
          <div className="mv-label">Quantori · Night Watch</div>
          {mode === 'ready' ? (
            <>
              <h2>Hold until sunrise</h2>
              <p>
                Light a lane when it turns red. Wick clears it, then needs a
                moment to relight. Pip hides the bed from every lane for 3½
                seconds.
              </p>
              <p>
                You can pause and issue orders. Three hits cost the watch. Every
                open door lets one more shadow through.
              </p>
              <button className="mv-gold" onClick={() => watch.toggle()}>
                Start the watch <Play size={16} />
              </button>
            </>
          ) : mode === 'lost' ? (
            <>
              <h2>The light falters</h2>
              <p>
                Try again from the first bell. Pause with Space to see which
                lane reaches the bed first. Call Pip when two arrive together.
              </p>
              <button className="mv-gold" onClick={() => run.retry()}>
                Try the watch again
              </button>
            </>
          ) : (
            <>
              <h2>Forty-five seconds</h2>
              <p>
                The first train moves below the window. The patient sits up to
                see it. Pip is asleep, one hand closed around the snuffer.
              </p>
              <button
                className="mv-gold"
                onClick={() =>
                  run.act({
                    label: '',
                    flag: 'morning',
                    flame: true,
                    line: 'The last researcher has a question.',
                  })
                }
              >
                Open the curtains
              </button>
            </>
          )}
        </section>
      )}
    </section>
  )
}
