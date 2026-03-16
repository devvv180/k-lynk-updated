declare module 'react-globe.gl' {
  import type { Component, RefObject } from 'react'

  export interface GlobeMethods {
    pointOfView: (pov: { lat?: number; lng?: number; altitude?: number }, transitionMs?: number) => void
    controls: () => {
      autoRotate: boolean
      autoRotateSpeed: number
      enablePan: boolean
      minDistance: number
      maxDistance: number
    } | undefined
  }

  interface GlobeProps {
    ref?: RefObject<GlobeMethods | undefined>
    width?: number
    height?: number
    backgroundColor?: string
    globeImageUrl?: string
    bumpImageUrl?: string
    pointsData?: object[]
    pointLat?: string | ((d: object) => number)
    pointLng?: string | ((d: object) => number)
    pointColor?: string | ((d: object) => string)
    pointAltitude?: number | string | ((d: object) => number)
    pointRadius?: number | string | ((d: object) => number)
    pointLabel?: string | ((d: object) => string)
    atmosphereColor?: string
    atmosphereAltitude?: number
    [key: string]: unknown
  }

  const Globe: React.ForwardRefExoticComponent<GlobeProps & React.RefAttributes<GlobeMethods>>
  export default Globe
  export type { GlobeMethods, GlobeProps }
}
