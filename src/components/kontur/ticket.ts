import { BANKS, TILES, FACTORY, ROCKET, GATE_TIME, type Game } from './factory'
import { FLIGHT } from './flight'
import { needsPermit } from './orders'
import { key } from './map'
import { nextRoute, linkCost } from './routes'
type Snapshot = {
  paid: boolean
  link: string
  locked: boolean
  need: number
  deposit: boolean
  wallet: number
  tiles: number
  registered: boolean
  sold: boolean
  minted: boolean
  gray: number
  paper: number
  pressing: boolean
  hasCoin: boolean
  built: number
  banks: boolean
  gate: number
  opened: boolean
  imported: boolean
  openings: number
  rocket: number
  launched: boolean
  needsPermit: boolean
  inFlight: boolean
}

export function snap(game: Game): Snapshot {
  const route = nextRoute(game)
  return {
    wallet: game.wallet,
    paid:
      game.minted &&
      game.time - game.at.minted < 3.36 &&
      !game.built &&
      !game.tiles,
    link: route?.title ?? '',
    locked: route?.id === 'imports',
    need: route ? linkCost(game, route) : 0,
    deposit: !!(
      game.piles.get(key(6, 7))?.length || game.piles.get(key(7, 6))?.length
    ),
    tiles: game.tiles,
    registered: game.registered,
    sold: game.sold,
    minted: game.minted,
    gray: game.minted ? 0 : Math.min(game.tax.gray, 2),
    paper: game.minted ? 0 : Math.min(game.tax.paper, 1),
    pressing: !game.minted && game.tax.until >= 0,
    hasCoin:
      !game.minted &&
      (game.held?.item.kind === 'gray' || !!game.piles.get(key(5, 3))?.length),
    built: game.built,
    banks: game.banks,
    gate: Math.max(0, Math.ceil(game.gate - game.time)),
    opened: game.opened,
    imported: game.imported,
    openings: game.openings,
    rocket: game.rocket,
    launched: game.launched,
    needsPermit: game.banks && !game.launched && needsPermit(game),
    inFlight: game.launched && game.time - game.at.launched < FLIGHT,
  }
}

export function stepOf(s: Snapshot, touch: boolean): [string, string] {
  if (!s.registered) return ['Start a business', 'Open the lot.']
  if (!s.sold)
    return [
      '01 · First sale',
      'Tap a tomato, then the shop. ' +
        (touch ? 'Hold' : 'Right-click') +
        ' to inspect.',
    ]
  if (!s.minted)
    return [
      '02 · Pay the tax office',
      s.pressing
        ? 'The clerk is stamping your receipt.'
        : s.gray === 2
          ? 'Bring a sheet from the blue office.'
          : s.hasCoin
            ? 'Take a silver coin to the red office.'
            : 'Sell one more item at the shop.',
    ]
  if (s.paid)
    return ['First tax payment', 'I built the tax payment API for three banks.']
  if (s.link && (!s.locked || s.gate)) {
    if (s.tiles < s.need)
      return [
        '03 · Automate the shop',
        'Trade a gold coin for ' + TILES + ' belt tiles at the factory.',
      ]
    return [
      s.banks ? '05 · Route the imports' : '03 · Build a conveyor',
      s.link + '. Tap + or lay your own belt.',
    ]
  }
  if (!s.banks) {
    if (s.wallet >= BANKS)
      return [
        '04 · Three banks',
        'Connect all three to speed up payments and get ' +
          BANKS * TILES +
          ' tiles.',
      ]
    return [
      '04 · Three banks · ' + s.wallet + '/' + BANKS,
      s.deposit
        ? 'Deposit gold at the purple bank.'
        : 'The belts are running. Watch the red office for gold.',
    ]
  }
  if (s.needsPermit)
    return [
      '05 · Customs',
      'One gold opens the gate for ' + GATE_TIME + ' seconds.',
    ]
  if (s.rocket < FACTORY)
    return [
      '06 · Launch pad · ' + s.rocket + '/' + FACTORY,
      'Imports sell for diamonds. Five diamonds build the launch pad.',
    ]
  return [
    '06 · Countdown · ' + s.rocket + '/' + ROCKET,
    'Watch the launch pad as diamonds arrive.',
  ]
}
