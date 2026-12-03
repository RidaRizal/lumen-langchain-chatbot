import "./globals.css";

export const metadata = {
  title: "Lumen — AI Chat",
  description: "A conversational workspace powered by LangChain.",
};

export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
