import { cn } from '@/utils/cn'
import { getInitials } from '@/utils/formatters'

const SIZES = { sm: 'size-8 text-xs', md: 'size-10 text-sm', lg: 'size-12 text-base' }

export default function Avatar({ name, size = 'md', className }) {
  return (
    <span
      title={name}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full bg-brand-100 font-semibold text-brand-700',
        SIZES[size],
        className,
      )}
    >
      {getInitials(name)}
    </span>
  )
}