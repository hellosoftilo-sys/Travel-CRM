import { ImageResponse } from 'next/og';
import { brandConfig } from '@/config/brand.config';

export const alt = `${brandConfig.agencyName} — Travel Agency in Bangladesh`;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '56px 64px',
          background:
            'linear-gradient(135deg, #062416 0%, #0A3A23 55%, #125734 100%)',
          color: '#FFFFFF',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              background: 'rgba(217, 130, 43, 0.16)',
              border: '1px solid rgba(247, 210, 158, 0.45)',
              borderRadius: '999px',
              padding: '10px 20px',
              fontSize: 20,
              fontWeight: 700,
              color: '#F7D29E',
            }}
          >
            Trusted Travel &amp; Visa Partner in Bangladesh
          </div>
          <div
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: '#F7D29E',
            }}
          >
            www.softilofly.com
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              gap: '14px',
              fontSize: 64,
              fontWeight: 900,
              letterSpacing: '-0.02em',
              lineHeight: 1.08,
            }}
          >
            <span style={{ color: '#FFFFFF' }}>Softilo</span>
            <span style={{ color: '#D9822B' }}>Fly</span>
            <span style={{ color: '#FFFFFF', fontSize: 44, fontWeight: 700 }}>
              Travel &amp; Tours
            </span>
          </div>

          <div
            style={{
              fontSize: 28,
              lineHeight: 1.35,
              color: '#E2E8F0',
              maxWidth: '940px',
            }}
          >
            International Air Tickets, Curated Holiday Tours, Hajj &amp; Umrah
            Packages, Student Visas &amp; Europe Work Permits
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid rgba(255, 255, 255, 0.16)',
            paddingTop: '24px',
            fontSize: 20,
            color: '#CBD5E1',
          }}
        >
          <div style={{ display: 'flex', gap: '18px' }}>
            <span>100% Transparent Pricing</span>
            <span>•</span>
            <span>24/7 Live File Tracking</span>
            <span>•</span>
            <span>Bangla &amp; English Desk</span>
          </div>
          <div style={{ fontWeight: 700, color: '#F7D29E' }}>
            {brandConfig.contact.phone}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
