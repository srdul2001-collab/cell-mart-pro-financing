import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cell Mart Pro Financing",
  description: "Installment sales and finance operations dashboard",
};

export default function RootLayout({ children }: Readonly&lt;{ children: React.ReactNode }&gt;) {
  return &lt;html lang="en"&gt;&lt;body&gt;{children}&lt;/body&gt;&lt;/html&gt;;
}
