'use client'

import Image from 'next/image'
import { RotateCcw, Mountain } from 'lucide-react'
import { shrinePath } from '@/lib/site'
import { Component, type ReactNode } from 'react'

export class SceneBoundary extends Component<
  {
    children: ReactNode
    compact?: boolean
    fallback?: ReactNode
    still?: string
    onFailure?: () => void
    onRetry?: () => void | Promise<void>
  },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error: Error) {
    console.error('3D scene failed to render', error)
    this.props.onFailure?.()
  }
  render() {
    if (this.state.failed) {
      if (this.props.fallback) return this.props.fallback
      if (this.props.compact && !this.props.still) return null
      return (
        <output className={this.props.still ? 'scene-still' : 'scene-error'}>
          {this.props.still && (
            <Image
              fill
              unoptimized
              src={'/stills/' + this.props.still + '.webp'}
              alt=""
            />
          )}

          {!this.props.compact && (
            <a
              href={shrinePath}
              aria-label="Carve a stream · Stone Shrine"
              title="Stone Shrine"
            >
              <Mountain size={18} />
            </a>
          )}
          <button
            aria-label="Retry 3D scene"
            title="Retry 3D scene"
            onClick={async () => {
              await this.props.onRetry?.()
              this.setState({ failed: false })
            }}
          >
            <RotateCcw size={17} aria-hidden />
          </button>
        </output>
      )
    }
    return this.props.children
  }
}
