function AuthLayout({ children }) {
  return (
    <main
      className="min-vh-100 d-flex align-items-center justify-content-center p-3"
      style={{ backgroundColor: "#f4f8fa" }}
    >
      {children}
    </main>
  );
}

export default AuthLayout;
