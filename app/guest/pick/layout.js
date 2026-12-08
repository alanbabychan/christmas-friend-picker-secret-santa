export const metadata = {
  title: 'Your Personal Secret Santa Link',
  description: 'One box. One friend. A little Christmas magic.',
  robots: {
    index: false,
    follow: false,
  },
  openGraph: {
    title: 'Your Personal Secret Santa Link',
    description: 'One box. One friend. A little Christmas magic.',
    url: '/guest/pick',
    siteName: 'Secret Santa',
    type: 'website',
    images: [
      {
        url: '/secret-santa-invitation-link.png',
        width: 1671,
        height: 941,
        alt: 'Your Personal Secret Santa Link',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Your Personal Secret Santa Link',
    description: 'One box. One friend. A little Christmas magic.',
    images: ['/secret-santa-invitation-link.png'],
  },
};

export default function GuestPickLayout({ children }) {
  return children;
}
