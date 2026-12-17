const portrait =
  '(min-height:501px) and ((max-width:699px) or (max-aspect-ratio:94/100))'

const frames = [
  ['phone', '(min-height:501px) and (max-aspect-ratio:57/100)'],
  ['portrait', portrait],
  [
    'wide',
    '(min-aspect-ratio:21/10), (max-height:500px) and (min-aspect-ratio:17/10)',
  ],
]

export function GardenPoster({
  full = true,
  night = false,
}: {
  full?: boolean
  night?: boolean
}) {
  if (night)
    return (
      <picture className="garden-poster garden-night">
        <img src="/garden-credits.webp" alt="" />
      </picture>
    )
  return (
    <picture className="garden-poster">
      {full && (
        <>
          {frames.flatMap(([name, media]) =>
            ['avif', 'webp'].map((format) => (
              <source
                key={name + format}
                media={media}
                type={'image/' + format}
                srcSet={'/garden-' + name + '.' + format}
              />
            )),
          )}
          <source type="image/avif" srcSet="/garden-desktop.avif" />
        </>
      )}
      <img
        src={full ? '/garden-desktop.webp' : '/garden-backdrop.webp'}
        alt=""
        fetchPriority={full ? 'high' : 'low'}
      />
    </picture>
  )
}
