import { ImageResponse } from 'next/og'

export const alt = 'Ecoshift Corporation — Energy-efficient lighting and electrical solutions'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        alignItems: 'stretch',
        background: 'linear-gradient(135deg, #10251c 0%, #12613b 58%, #17814a 100%)',
        color: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        justifyContent: 'space-between',
        padding: '72px',
        width: '100%'
      }}
    >
      <div style={{ alignItems: 'center', display: 'flex', gap: '20px' }}>
        <div
          style={{
            alignItems: 'center',
            background: '#ffffff',
            borderRadius: '18px',
            color: '#12613b',
            display: 'flex',
            fontSize: '48px',
            fontWeight: 800,
            height: '72px',
            justifyContent: 'center',
            width: '72px'
          }}
        >
          E
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: '38px', fontWeight: 800, letterSpacing: '8px' }}>ECOSHIFT</span>
          <span style={{ color: '#b7e5c9', fontSize: '16px', letterSpacing: '5px' }}>CORPORATION</span>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', maxWidth: '900px' }}>
        <span style={{ color: '#b7e5c9', fontSize: '20px', fontWeight: 700, letterSpacing: '4px' }}>
          LED · SOLAR · ELECTRICAL
        </span>
        <span style={{ fontSize: '66px', fontWeight: 800, lineHeight: 1.08 }}>
          Lighting for a brighter tomorrow.
        </span>
        <span style={{ color: '#e0f2e7', fontSize: '25px' }}>
          Energy-efficient solutions for businesses and communities across the Philippines.
        </span>
      </div>

      <span style={{ color: '#b7e5c9', fontSize: '18px', letterSpacing: '2px' }}>
        ENERGY-EFFICIENT LIGHTING &amp; ELECTRICAL SOLUTIONS
      </span>
    </div>,
    size
  )
}
