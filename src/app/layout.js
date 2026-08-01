import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "StudyMate — AI-Powered Study Notes",
  description: "Create, organize, and summarize your study notes with AI. Built with Next.js, MongoDB, and DeepSeek.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-gray-50">
        <Navbar />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-gray-100 bg-white py-6 mt-auto">
          <div className="max-w-6xl mx-auto px-4 text-center text-sm text-gray-400">
            &copy; {new Date().getFullYear()} StudyMate. Built with Next.js &amp; DeepSeek AI.
          </div>
        </footer>
      </body>
    </html>
  );
}
