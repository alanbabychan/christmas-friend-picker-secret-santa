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
    siteName: 'Secret Santa',
    type: 'website',
    images: [
      {
        url: '/secret-santa-invitation-link-preview.jpg',
        type: 'image/jpeg',
        width: 1200,
        height: 675,
        alt: 'Your Personal Secret Santa Link',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Your Personal Secret Santa Link',
    description: 'One box. One friend. A little Christmas magic.',
    images: ['/secret-santa-invitation-link-preview.jpg'],
  },
};

export default function GuestPickLayout({ children }) {
  return children;
}
