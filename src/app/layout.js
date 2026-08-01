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
        <footer className="border-t border-gray-100 bg-white py-8 mt-auto">
          <div className="max-w-6xl mx-auto px-4">
            <div className="flex flex-wrap justify-center items-center gap-x-6 gap-y-2 text-sm text-gray-400">
              <span className="flex items-center gap-1.5 font-semibold text-gray-600">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-xs font-bold">S</span>
                StudyMate
              </span>
              <span className="hidden sm:inline text-gray-200">|</span>
              <span>&copy; {new Date().getFullYear()} StudyMate. All rights reserved.</span>
              <span className="hidden sm:inline text-gray-200">|</span>
              <span>
                Developed by{" "}
                <strong className="bg-gradient-to-r from-indigo-500 to-purple-600 bg-clip-text text-transparent">
                  Sachil Hirusha
                </strong>
              </span>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
