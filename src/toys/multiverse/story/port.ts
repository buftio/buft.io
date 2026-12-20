import {
  book,
  door,
  first,
  has,
  number,
  spot,
  task,
  type Chapter,
  type Save,
} from './types.ts'

export const stalled = 'It fails again. The earlier fault is still there.'

export const logs = [
  {
    id: 'rail',
    title: 'Orange train',
    system: 'Rail',
    x: -6.85,
    z: -3.63,
    offset: -4,
    stamp: 2,
    symptom: 'The train ran past its stop. A brake cable ends in open air.',
    fix: 'Set the brake',
    after: 'The brake holds. A red flare goes up from the ship.',
  },
  {
    id: 'ship',
    title: 'Freighter',
    system: 'Ship',
    x: 6.57,
    z: -5.16,
    offset: 2,
    stamp: 13,
    symptom:
      'The freighter is waiting for a signal. A deckhand holds a flag halfway up the mast.',
    fix: 'Hoist the flag',
    after: 'The captain signals back. Two beams fall across the white wall.',
  },
  {
    id: 'wire',
    title: 'Signal box',
    system: 'Relay',
    x: 5.38,
    z: 3.56,
    offset: 8,
    stamp: 11,
    symptom:
      'The switch inside is blackened. Two signal wires are tangled up together.',
    fix: 'Reset the relay',
    after: 'A warning bell rings along the track.',
  },
]
export const auditOrder = logs
  .slice()
  .sort((a, b) => a.stamp - a.offset - (b.stamp - b.offset))
export function clock(minutes: number) {
  const v = 12 * 60 + minutes
  return Math.floor(v / 60) + ':' + String(v % 60).padStart(2, '0')
}
export function port(s: Save): Chapter {
  const slips = logs.filter((l) => !has(s, 'log-' + l.id))
  const start = has(s, 'job'),
    sync = has(s, 'sync'),
    repaired = number(s, 'repaired'),
    proof = has(s, 'stripe'),
    turn = has(s, 'turn')
  const joined = has(s, 'cat')
  const lead = auditOrder[repaired]
  const remaining = auditOrder.slice(repaired).map((l) => l.id)
  return {
    site: 'marketdata',
    place: 'MarketData',
    title: 'Two Arrivals',
    bounds: [11.14, 6.23],
    start: [-4.45, 4.85],
    distance: 14.7,
    yaw: -0.15,
    pitch: 0.505,
    blocks: [
      [-8.14, 2.21, 1.51],
      [-7.11, 2.21, 0.83],
      [-9.1, 2.21, 0.86],
      [-6.76, -5.67, 1],
      [-4.9, -5.7, 1],
      [-0.9, -3.9, 1.26],
      [1.6, -3.46, 0.93],
      [2.44, -3.6, 0.65],
      [-2.72, -3.51, 0.78],
      [9.1, -2.1, 1.33],
    ],
    wrong: 'Watch it myself.',
    finding:
      'A dark band got brighter when we blocked one beam. Some other light must be reaching us.',
    task: first(
      !start &&
        task(
          'Find the missing shipment',
          'dispatch',
          'Read the job number at the dispatch office.',
        ),
      slips.length > 0 &&
        task(
          'Collect the fault slips · ' + (3 - slips.length) + '/3',
          slips.map((l) => l.id),
          'Rail, freighter, signal box. The noon whistle is written on all three.',
        ),
      !sync &&
        task(
          'Align the clocks at dispatch',
          'dispatch',
          'Move each log until its whistle reads 12:00. An early clock needs minutes added.',
        ),
      !!lead &&
        task(
          'Repair in time order · ' + repaired + '/3',
          remaining,
          'The next failure was at ' +
            clock(lead?.stamp - lead?.offset) +
            '. Check the time on each slip.',
        ),
      !proof &&
        task(
          'Test the dark stripe',
          'wall',
          'Pip can take one of the beams away. Compare the same band before and after.',
        ),
      !turn &&
        task(
          'Set the beacon turning',
          'signal',
          'Find the brass weight below the lighthouse.',
        ),
      !joined &&
        task(
          'Search the lamp room',
          'hollow',
          'Follow the ginger cat up the steps.',
        ),
      task(
        'Take the seventh file',
        'parcel',
        'The cat wants you to take the sealed envelope at the end of the pier.',
      ),
    ),
    spots: [
      spot(
        'dispatch',
        'Dispatch',
        -7.91,
        3.83,
        2.5,
        0.71,
        !start
          ? 'One job, two entries. MOON BOAT 09 arrived at 11:57. MOON BOAT 09 arrived again at 11:57. Someone has circled both.'
          : !sync
            ? 'All three machines failed during one delivery. Each clock kept its own time. The noon whistle reached them together.'
            : auditOrder
                .map((l) => clock(l.stamp - l.offset) + ' · ' + l.title)
                .join('    '),
        ...(!start
          ? [
              {
                label: 'Take job 09',
                flag: 'job',
                take: 'Double receipt',
                line: 'Three clocks. One noon whistle.',
              },
            ]
          : !sync && !slips.length
            ? [book]
            : []),
      ),
      ...logs.map((l) => {
        const got = has(s, 'log-' + l.id),
          fixed = repaired > auditOrder.indexOf(l)
        const stamp = sync ? clock(l.stamp - l.offset) : clock(l.stamp)
        const details = sync
          ? 'Dock time ' + stamp + '. '
          : 'On this clock the noon whistle sounded at ' +
            clock(l.offset) +
            '. The fault was logged at ' +
            stamp +
            '. '
        return spot(
          l.id,
          l.title,
          l.x,
          l.z,
          l.id === 'rail' ? 1.58 : 2.14,
          0.83,
          fixed ? l.after : details + l.symptom,
          ...(!got
            ? [
                {
                  label: 'File the ' + l.system.toLowerCase() + ' slip',
                  flag: 'log-' + l.id,
                  line: details,
                },
              ]
            : sync && !fixed
              ? [
                  lead.id === l.id
                    ? {
                        label: l.fix,
                        work: { repaired: repaired + 1 },
                        line: l.after,
                      }
                    : {
                        label: l.fix,
                        line: stalled,
                      },
                ]
              : []),
        )
      }),
      spot(
        'wall',
        'Striped wall',
        1.43,
        -2.47,
        2.4,
        0.87,
        proof
          ? 'A pencil mark shows where the shadow got brighter. There is still light beyond the shutter.'
          : repaired < 3
            ? 'A smooth plaster wall, streaked with salt.'
            : 'The beam meets its reflection on the wall. A moth sits in the darkest band. Pip is reaching for the snuffer.',
        ...(repaired === 3 && !proof ? [book] : []),
      ),
      spot(
        'signal',
        'Lighthouse',
        -0.88,
        -3.93,
        4.52,
        1.29,
        turn
          ? 'The brass weight is turning the lamp. For the first time there is nobody at the wheel.'
          : 'A weight hangs from the axle. A handprint is worn into the wheel where a keeper held it still.',
        ...(proof && !turn
          ? [
              {
                label: 'Release the weight',
                flag: 'turn',
                flame: true,
                beat: 'beacon' as const,
              },
            ]
          : []),
      ),
      spot(
        'hollow',
        'Lamp room',
        -2.58,
        -2.19,
        1.93,
        0.73,
        turn
          ? 'A hollow the length of your body in the wool. Beside it a log of sleepless nights. A ginger cat puts one paw on the second arrival.'
          : 'A cat lies curled around a brass key. It will only stir for a warm lamp.',
        ...(turn && !joined
          ? [
              {
                label: 'Offer the warm lantern',
                flag: 'cat',
                line: 'He looks over your shoulder and begins to purr.',
              },
            ]
          : []),
      ),
      spot(
        'parcel',
        'Sealed envelope',
        8.43,
        1.16,
        1.3,
        0.69,
        'A hiring file. The wax is already cold. A single word is legible through the paper. CLOSED.',
        ...(joined
          ? [
              {
                ...door,
                label: 'Take the file and cross',
                take: 'Seventh file',
              },
            ]
          : []),
      ),
      spot(
        'float',
        'Harbor buoy',
        -10.05,
        -0.87,
        0.91,
        0.37,
        s.doors[2]
          ? 'A customs form is wrapped round the chain. Every stamp on it has spread a little.'
          : 'The brass loop on the chain has been cut through. A dark stain stops at the break.',
      ),
    ],
  }
}
