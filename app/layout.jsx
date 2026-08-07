import './globals.css';

export const metadata = {
  title: 'FinPilot AI — Financial Intelligence',
  description: 'AI-Powered Financial Decision Intelligence Platform for Indian Retail Investors.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
