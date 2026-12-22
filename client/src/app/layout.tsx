import type { Metadata } from "next";
import { Toaster } from "react-hot-toast";

import "./globals.css";
import { ReactQueryProvider } from "@/providers/react-query-provider";

export const metadata: Metadata = {
  title: "Owners"
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <ReactQueryProvider>
          <Toaster position="top-center" toastOptions={{ duration: 3000 }} />
          {children}
        </ReactQueryProvider>
      </body>
    </html>
  );
}
