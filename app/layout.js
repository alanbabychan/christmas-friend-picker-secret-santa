import './globals.css';
import Snowfall from '@/app/components/Snowfall';
import SiteFooter from '@/app/components/SiteFooter';

export const metadata = {
  title: 'Secret Santa',
  description: 'One box. One friend. A little Christmas magic',
  applicationName: 'Secret Santa',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="dark">
      <body>
        <Snowfall />
        <div className="app-shell">
          {children}
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
