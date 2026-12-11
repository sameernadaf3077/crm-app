import { Component } from 'react'
import { AlertTriangle, RefreshCw, RotateCw } from 'lucide-react'
import Button from '@/components/ui/Button'
import { cn } from '@/utils/cn'

// The wording differs by browser: Chrome, Firefox and Safari each phrase it differently
const CHUNK_ERROR_PATTERN = /dynamically imported module|importing a module script failed/i

function isChunkLoadError(error) {
  return CHUNK_ERROR_PATTERN.test(String(error?.message ?? ''))
}

/**
 * Catches render errors in everything below it and shows a fallback instead of a white screen.
 * Error boundaries must be class components: there is no hook equivalent.
 *
 * `resetKey`: whenever it changes (we pass the pathname) the error is cleared, so navigating
 * to another page recovers automatically.
 */
export default class ErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    // The place to send errors to Sentry / LogRocket in a real project
    console.error('[ErrorBoundary]', error, info.componentStack)
  }

  componentDidUpdate(previousProps) {
    if (this.state.error && previousProps.resetKey !== this.props.resetKey) {
      this.setState({ error: null })
    }
  }

  reset = () => this.setState({ error: null })

  render() {
    const { error } = this.state
    if (!error) return this.props.children

    // React.lazy caches a failed import forever, so "Try again" can't help: only a reload can.
    const isChunkError = isChunkLoadError(error)

    return (
      <div
        role="alert"
        className={cn(
          'flex flex-col items-center justify-center gap-4 px-6 py-16 text-center',
          this.props.className,
        )}
      >
        <div className="rounded-full bg-red-100 p-3 text-red-600">
          <AlertTriangle size={28} aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            {isChunkError ? 'This page failed to load' : 'Something went wrong'}
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
            {isChunkError
              ? 'The app was probably updated, or your connection dropped. Reload to get the latest version.'
              : 'An unexpected error occurred on this page. Your data is safe.'}
          </p>
          {import.meta.env.DEV && (
            <pre className="mx-auto mt-3 max-w-xl overflow-x-auto rounded-lg bg-slate-100 p-3 text-left text-xs text-red-700">
              {String(error?.message ?? error)}
            </pre>
          )}
        </div>
        <div className="flex gap-3">
          {!isChunkError && (
            <Button variant="secondary" leftIcon={RefreshCw} onClick={this.reset}>
              Try again
            </Button>
          )}
          <Button leftIcon={RotateCw} onClick={() => window.location.reload()}>
            Reload page
          </Button>
        </div>
      </div>
    )
  }
}