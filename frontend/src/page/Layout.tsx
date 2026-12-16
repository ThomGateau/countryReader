import { Outlet } from "react-router-dom";
import { Navbar } from "../components/Navbar";

export const Layout = () => {
  return (
    <div className="app-shell">
      <Navbar />

      <main className="main-content">
        <Outlet />
      </main>

      <footer className="footer">
        AtlasGeo · Révision &amp; Quizz géographique · React &amp; Apollo GraphQL
      </footer>
    </div>
  );
};
