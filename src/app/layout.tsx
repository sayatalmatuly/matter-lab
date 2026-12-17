import "./globals.css";
export const metadata = {
  title: "Matter — Chemistry Lab",
  description: "An interactive 3D chemistry simulator",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
