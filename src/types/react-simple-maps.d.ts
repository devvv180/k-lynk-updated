declare module 'react-simple-maps' {
  import type { FC, ReactNode } from 'react'

  interface ComposableMapProps {
    projection?: string
    projectionConfig?: { scale?: number; center?: [number, number]; rotate?: [number, number, number] }
    width?: number
    height?: number
    className?: string
    children?: ReactNode
    [key: string]: unknown
  }

  interface GeographiesProps {
    geography: string | object
    children: (data: { geographies: GeographyType[] }) => ReactNode
    [key: string]: unknown
  }

  interface GeographyType {
    rsmKey: string
    [key: string]: unknown
  }

  interface GeographyProps {
    geography: GeographyType
    key?: string
    fill?: string
    stroke?: string
    strokeWidth?: number
    style?: { default?: object; hover?: object; pressed?: object }
    [key: string]: unknown
  }

  interface MarkerProps {
    coordinates: [number, number]
    children?: ReactNode
    key?: string
    [key: string]: unknown
  }

  export const ComposableMap: FC<ComposableMapProps>
  export const Geographies: FC<GeographiesProps>
  export const Geography: FC<GeographyProps>
  export const Marker: FC<MarkerProps>
}
