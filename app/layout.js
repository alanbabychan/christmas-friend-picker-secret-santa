import './globals.css';
import BackgroundMusicProvider from '@/app/components/BackgroundMusicProvider';
import Analytics from '@/app/components/Analytics';
import Snowfall from '@/app/components/Snowfall';
import SiteFooter from '@/app/components/SiteFooter';

const gaMeasurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
const clarityProjectId = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID;

export const metadata = {
  metadataBase: new URL('https://secretsanta.alanbabychan.online'),
  title: 'Secret Santa',
  description: 'One box. One friend. A little Christmas magic',
  applicationName: 'Secret Santa',
  openGraph: {
    title: 'Secret Santa | Christmas Friend Picker',
    description: 'One box. One friend. A little Christmas magic.',
    url: 'https://secretsanta.alanbabychan.online',
    siteName: 'Secret Santa',
    images: [
      {
        url: '/cozy-winter-village.png',
        width: 1672,
        height: 941,
        alt: 'Secret Santa Christmas Friend Picker',
      },
    ],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Secret Santa | Christmas Friend Picker',
    description: 'One box. One friend. A little Christmas magic.',
    images: ['/cozy-winter-village.png'],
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
