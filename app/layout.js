import "./globals.css";

export const metadata = {
  title: "Wiktor Makowski — AI, Automation & DevOps",
  description:
    "Wiktor Makowski — AI, automatyzacja i DevOps. Porozmawiaj z moim asystentem AI.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pl">
      <body>{children}</body>
    </html>
  );
}
