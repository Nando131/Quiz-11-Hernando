export const metadata = {
  title: "Student Management CRUD",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body style={{ margin: 0, background: "#f5f7fb" }}>
        {children}
      </body>
    </html>
  );
}
