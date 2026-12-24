import { Montserrat, Quicksand } from "next/font/google";
import "./globals.css";
import MainHeader from "@/components/main-header/main-header";

const quicksand = Quicksand({
  weight: ["400", "600", "700"],
  subsets: ["latin"],
  variable: "--font-quicksand",
});
const montserrat = Montserrat({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-montserrat",
});

export const metadata = {
  title: "NextBite",
  description: "I'm hungryyyyy",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${quicksand.variable} ${montserrat.variable}`}
    >
      <body>
        <MainHeader />
        {children}
      </body>
    </html>
  );
}
