import { Link } from "react-router-dom";

function Navbar() {
  return (
    <nav className="border-b bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

        {/* Logo */}
        <Link to="/" className="text-2xl font-bold">
          PharmaGrid
        </Link>

        {/* Navigation */}
        <div className="flex items-center gap-6">
          <Link to="/" className="hover:opacity-70">
            Home
          </Link>

          <Link to="/login" className="hover:opacity-70">
            Login
          </Link>

          <Link
            to="/register"
            className="rounded-lg px-4 py-2 font-medium border"
          >
            Register
          </Link>
        </div>

      </div>
    </nav>
  );
}

export default Navbar;