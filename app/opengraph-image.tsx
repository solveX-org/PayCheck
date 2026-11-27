import { ImageResponse } from 'next/og';

// Link preview for usepaycheck.com (Next serves this at /opengraph-image and adds the og:image tags).
export const alt = 'PayCheck: is your salary offer fair?';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 80,
          background: '#020617',
          color: 'white',
        }}
      >
        <div style={{ display: 'flex', fontSize: 52, fontWeight: 800, color: '#13ec5b' }}>PayCheck</div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', fontSize: 84, fontWeight: 800, lineHeight: 1.05 }}>
            Are you being paid fairly?
          </div>
          <div style={{ display: 'flex', fontSize: 34, color: '#94a3b8', marginTop: 28 }}>
            Live salary data for the UK, Canada and the US.
          </div>
        </div>
        <div style={{ display: 'flex', fontSize: 30, color: '#13ec5b' }}>usepaycheck.com</div>
      </div>
    ),
    size
  );
}
