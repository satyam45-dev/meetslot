import type { Metadata } from "next";
import "./globals.css";
import { Inter } from "next/font/google";
import Header from "@/components/header";
import { ClerkProvider } from "@clerk/nextjs";
import { shadcn } from "@clerk/ui/themes";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "MeetSlot",
  description:
    "Share your availability, send one link, and let anyone book a time that works in their timezone.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="group/body flex min-h-dvh flex-col">
        <ClerkProvider
          appearance={{ theme: shadcn }}
          signInFallbackRedirectUrl="/dashboard"
          signUpFallbackRedirectUrl="/onboarding"
        >
          <Header />
          <main className="flex-1">{children}</main>
          {/* Pages with the sidebar have no footer */}
          <footer className="border-t bg-background group-has-[[data-sidebar]]/body:hidden">
            <div className="mx-auto w-full max-w-6xl px-4 py-6 text-center text-sm text-muted-foreground sm:px-6">
              <p>Made by Satyam</p>
            </div>
          </footer>
        </ClerkProvider>
      </body>
    </html>
  );
}
