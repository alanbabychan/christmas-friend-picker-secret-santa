import './globals.css';
import BackgroundMusicProvider from '@/app/components/BackgroundMusicProvider';
import Analytics from '@/app/components/Analytics';
import Snowfall from '@/app/components/Snowfall';
import SiteFooter from '@/app/components/SiteFooter';
import { SITE_URL } from '@/lib/site-config';

const gaMeasurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
const clarityProjectId = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID;

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Secret Santa | Christmas Friend Picker',
  description: 'One box. One friend. A little Christmas magic.',
  applicationName: 'Secret Santa',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  openGraph: {
    title: 'Secret Santa | Christmas Friend Picker',
    description: 'One box. One friend. A little Christmas magic.',
    url: SITE_URL,
    siteName: 'Secret Santa',
    images: [
      {
        url: '/cozy-winter-village-preview.jpg',
        type: 'image/jpeg',
        width: 1200,
        height: 675,
        alt: 'Secret Santa Christmas Friend Picker',
      },
    ],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Secret Santa | Christmas Friend Picker',
    description: 'One box. One friend. A little Christmas magic.',
    images: ['/cozy-winter-village-preview.jpg'],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="dark">
      <body>
        <BackgroundMusicProvider>
          <Analytics
            gaMeasurementId={gaMeasurementId}
            clarityProjectId={clarityProjectId}
          />
          <Snowfall />
          <div className="app-shell">
            {children}
            <SiteFooter />
          </div>
        </BackgroundMusicProvider>
      </body>
    </html>
  );
}
