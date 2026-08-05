import "./globals.css";

export const metadata = {
  title: "Oltoy",
  description: "Video feed, chat, and Olympas AI — all in one.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="max-w-md mx-auto min-h-screen relative">
        {children}
      </body>
    </html>
  );
}
