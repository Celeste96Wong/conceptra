import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Conceptra — AI finally explained like a human",
  description: "Understand difficult concepts through interactive conversations, visual thinking, and guided learning.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
