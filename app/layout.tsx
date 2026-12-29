import './globals.css';
import type { Metadata } from 'next';
export const metadata: Metadata = {
  title: 'PosterDeck — Movie & TV Poster Ideas, Image Tools & Creator Directory',
  description: '216 poster ideas for movies, TV shows, cult cinema, JDM cars, racing, drift culture and print. Background remover, PNG/JPG converter and a strict 2-per-day AI poster studio.',
};
export default function RootLayout({children}:{children:React.ReactNode}){
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@500;600;700;800&family=Nunito+Sans:wght@400;600;700;800;900&family=JetBrains+Mono:wght@400;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
