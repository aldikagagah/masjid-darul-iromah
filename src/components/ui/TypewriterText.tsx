'use client'

import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

interface TypewriterTextProps {
  text: string
  className?: string
  typingDelay?: number
  deletingDelay?: number
  pauseDelay?: number
  cursorClassName?: string
}

export function TypewriterText({
  text,
  className,
  typingDelay = 150,
  deletingDelay = 75,
  pauseDelay = 4000,
  cursorClassName,
}: TypewriterTextProps) {
  const [displayText, setDisplayText] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    let timeout: NodeJS.Timeout

    if (!isDeleting && displayText.length < text.length) {
      // Type next character
      timeout = setTimeout(() => {
        setDisplayText(text.slice(0, displayText.length + 1))
      }, typingDelay)
    } else if (!isDeleting && displayText.length === text.length) {
      // Wait at the end of full word
      timeout = setTimeout(() => {
        setIsDeleting(true)
      }, pauseDelay)
    } else if (isDeleting && displayText.length > 0) {
      // Delete previous character
      timeout = setTimeout(() => {
        setDisplayText(text.slice(0, displayText.length - 1))
      }, deletingDelay)
    } else if (isDeleting && displayText.length === 0) {
      // Wait before starting to type again
      timeout = setTimeout(() => {
        setIsDeleting(false)
      }, 500)
    }

    return () => clearTimeout(timeout)
  }, [displayText, isDeleting, text, typingDelay, deletingDelay, pauseDelay])

  return (
    <span className={cn('inline-flex items-center whitespace-pre', className)}>
      <span>{displayText || '\u200B'}</span>
      <span className={cn('animate-[pulse_1s_infinite] font-light text-current', cursorClassName)}>
        |
      </span>
    </span>
  )
}
