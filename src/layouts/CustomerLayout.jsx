import { Link, Outlet } from "react-router-dom";

function CustomerLayout() {
  return (
    <div className="min-h-screen bg-gray-50">

      {/* Sidebar */}
      <aside className="fixed left-0 top-0 hidden h-screen w-64 border-r bg-white lg:block">

        {/* Logo */}
        <div className="border-b px-6 py-5">
          <Link to="/" className="text-2xl font-bold">
            PharmaGrid
          </Link>
        </div>


        {/* Navigation */}
        <nav className="p-4">

          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Menu
          </p>

          <div className="space-y-1">

            <NavItem
              to="/customer/dashboard"
              icon="🏠"
              label="Dashboard"
            />

            <NavItem
              to="/customer/search"
              icon="🔍"
              label="Search Medicine"
            />

            <NavItem
              to="/customer/prescription"
              icon="📄"
              label="Prescription"
            />

            <NavItem
              to="/customer/reservations"
              icon="📋"
              label="Reservations"
            />

            <NavItem
              to="/customer/orders"
              icon="🧾"
              label="Order History"
            />

            <NavItem
              to="/customer/reminders"
              icon="⏰"
              label="Reminders"
            />

            <NavItem
              to="/customer/profile"
              icon="👤"
              label="Profile"
            />

          </div>

        </nav>


        {/* Bottom */}
        <div className="absolute bottom-0 w-full border-t p-4">

          <Link
            to="/"
            className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-gray-600 hover:bg-gray-100"
          >
            <span>↩️</span>
            Back to Home
          </Link>

        </div>

      </aside>


      {/* Main Area */}
      <div className="lg:ml-64">

        {/* Top Bar */}
        <header className="sticky top-0 z-10 border-b bg-white">

          <div className="flex h-16 items-center justify-between px-6">

            <h2 className="font-semibold">
              Customer Portal
            </h2>

            <div className="flex items-center gap-3">

              <button className="rounded-lg p-2 hover:bg-gray-100">
                🔔
              </button>

              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-200 text-sm font-medium">
                U
              </div>

            </div>

          </div>

        </header>


        {/* Page Content */}
        <main>
          <Outlet />
        </main>

      </div>

    </div>
  );
}


function NavItem({ to, icon, label }) {
  return (
    <Link
      to={to}
      className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-gray-600 transition hover:bg-gray-100 hover:text-black"
    >
      <span>{icon}</span>
      <span>{label}</span>
    </Link>
  );
}


export default CustomerLayout;