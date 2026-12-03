'use client'
import { useEffect, useRef } from 'react'
import { mountIncentiveCoin } from '@/lib/incentive-coin'

export default function IncentiveCoin({ className }) {
  const ref = useRef(null)

  useEffect(() => {
    if (!ref.current) return
    const styles = getComputedStyle(document.documentElement)
    const destroy = mountIncentiveCoin(ref.current, {
      face: styles.getPropertyValue('--tertiary').trim() || '#f59e0b',
      ink:  styles.getPropertyValue('--foreground').trim() || '#1e293b',
    })
    return destroy
  }, [])

  return (
    <div className={className}>
      <div
        ref={ref}
        role="button"
        tabIndex={0}
        aria-label="Flip the coin"
        style={{ width: '100%', aspectRatio: '1 / 1' }}
      />
    </div>
  )
}
