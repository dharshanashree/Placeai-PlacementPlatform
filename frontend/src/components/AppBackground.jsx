import React from 'react'
import GridDistortion from './GridDistortion'
import bgImage from '../assets/dark-network-bg.jpg'

// Busy, always-alive dark background used across every page.
// The image itself is an abstract dark "career network" graphic (nodes +
// connections + faint circuit traces) in PlaceAI's brand teal/amber, so it
// reads as on-theme rather than generic. GridDistortion keeps it in constant
// gentle motion via its built-in ambient auto-drift (see GridDistortion.jsx),
// so it stays busy even though pointer-events are disabled here.
export default function AppBackground() {
  return (
    <div
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex: 0, opacity: 0.55 }}
      aria-hidden="true"
    >
      <GridDistortion
        imageSrc={bgImage}
        grid={18}
        mouse={0.15}
        strength={0.2}
        relaxation={0.94}
        autoPlay
        autoSpeed={0.35}
      />
      {/* subtle dark scrim so panels/text on top always stay readable */}
      <div
        className="absolute inset-0"
        style={{ background: 'radial-gradient(circle at 50% 40%, transparent 0%, rgba(4,8,12,0.35) 100%)' }}
      />
    </div>
  )
}
