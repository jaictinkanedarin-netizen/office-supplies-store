import './globals.css';

export const metadata = {
  title: 'DeskCraft | Modern Office Supplies Marketplace',
  description: 'High-quality workspace essentials for professionals and businesses.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900 font-sans antialiased min-h-screen flex flex-col">
        {children}
      </body>
    </html>
  );
}