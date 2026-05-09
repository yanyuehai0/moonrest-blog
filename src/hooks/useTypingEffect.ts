'use client'

import { useState, useEffect, useRef } from 'react'

export function useTypingEffect(
  text: string,
  typingSpeed: number = 80,
  deletingSpeed: number = 40,
  pauseDuration: number = 2000,
  startDelay: number = 500
) {
  const [displayText, setDisplayText] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [mounted, setMounted] = useState(false)
  const phaseRef = useRef<'typing' | 'pausing' | 'deleting' | 'idle'>('idle')
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
  console.log('run 我来了');
  
    setMounted(true)
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (!mounted) return

    let currentIndex = 0

    const type = () => {
      phaseRef.current = 'typing'
      setIsTyping(true)

      const typeInterval = setInterval(() => {
        currentIndex++
        setDisplayText(text.slice(0, currentIndex))

        if (currentIndex >= text.length) {
          clearInterval(typeInterval)
          phaseRef.current = 'pausing'
          setIsTyping(false)

          timeoutRef.current = setTimeout(() => {
            phaseRef.current = 'deleting'
            deleteText()
          }, pauseDuration)
        }
      }, typingSpeed)
    }

    const deleteText = () => {
      setIsTyping(false)

      const deleteInterval = setInterval(() => {
        currentIndex--
        setDisplayText(text.slice(0, currentIndex))

        if (currentIndex <= 0) {
          clearInterval(deleteInterval)

          timeoutRef.current = setTimeout(() => {
            type()
          }, 500)
        }
      }, deletingSpeed)
    }

    timeoutRef.current = setTimeout(() => {
      type()
    }, startDelay)

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [text, typingSpeed, deletingSpeed, pauseDuration, startDelay, mounted])

  return { displayText, isTyping, mounted }
}
