'use client'
import { useState, useEffect } from 'react'

function localGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

export default function TeachGreeting({ name, dateLine }) {
  const [greet, setGreet] = useState('')

  useEffect(() => {
    setGreet(localGreeting())
  }, [])

  if (!greet) return null

  return (
    <div>
      <h1>{greet}{name ? `, ${name}` : ''}</h1>
      <p className="t-sub">{dateLine}</p>
    </div>
  )
}
