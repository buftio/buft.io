'use client'

import { shots } from './prologue'

export function Game() {
  return (
    <main className="mv">
      <div className="mv-opening">
        <h1>Someone Always Blinks</h1>
        <p>{shots[0][1]}</p>
      </div>
    </main>
  )
}
