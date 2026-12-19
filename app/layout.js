import './globals.css';

export const metadata = {
  title: 'Islam — Portfolio',
  description: 'The portfolio of Islam: game development, thoughtful design, and small worlds built for players.',
  openGraph: {
    title: 'Islam — Portfolio',
    description: 'Quiet games, playful worlds, and small stories built for players.',
    type: 'website'
  },
  icons: {
    icon: '/spritesForHollow/theknightpixel.png'
  }
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#051211'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preload" as="image" href="/assets/media/shaft.webp" />
      </head>
      <body>{children}</body>
    </html>
  );
}
