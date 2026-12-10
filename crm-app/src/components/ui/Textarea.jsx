import { forwardRef, useId } from 'react'
import { cn } from '@/utils/cn'

/** Same API as Input (label, error, hint, forwardRef), so React Hook Form works with it. */
const Textarea = forwardRef(function Textarea(
  { label, error, hint, id, rows = 3, className, ...props },
  ref,
) {
  const autoId = useId()
  const textareaId = id ?? autoId
  const messageId = error ? `${textareaId}-error` : hint ? `${textareaId}-hint` : undefined

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={textareaId} className="mb-1.5 block text-sm font-medium text-slate-700">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={textareaId}
        rows={rows}
        aria-invalid={Boolean(error)}
        aria-describedby={messageId}
        className={cn(
          'w-full resize-y rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 transition-colors',
          'placeholder:text-slate-400 focus:ring-4 focus:outline-none',
          'disabled:cursor-not-allowed disabled:bg-slate-100',
          error
            ? 'border-red-500 focus:ring-red-100'
            : 'border-slate-300 focus:border-brand-500 focus:ring-brand-100',
          className,
        )}
        {...props}
      />
      {error ? (
        <p id={messageId} role="alert" className="mt-1.5 text-xs text-red-600">
          {error}
        </p>
      ) : (
        hint && (
          <p id={messageId} className="mt-1.5 text-xs text-slate-500">
            {hint}
          </p>
        )
      )}
    </div>
  )
})

export default Textarea