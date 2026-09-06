import { Link } from "react-router-dom";

function Dashboard() {
  return (
    <div className="min-h-screen bg-gray-50">

      {/* Dashboard Header */}
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

          <Link to="/" className="text-2xl font-bold">
            PharmaGrid
          </Link>

          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">
              Welcome, User
            </span>

            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-200 font-medium">
              U
            </div>
          </div>

        </div>
      </header>


      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-6 py-10">

        {/* Welcome */}
        <div>
          <p className="text-sm text-gray-500">
            Customer Dashboard
          </p>

          <h1 className="mt-1 text-3xl font-bold">
            Find your medicines easily
          </h1>

          <p className="mt-2 text-gray-600">
            Search nearby pharmacies, compare prices and reserve medicines.
          </p>
        </div>


        {/* Search */}
        <div className="mt-8 max-w-2xl">

          <div className="flex items-center rounded-xl border bg-white px-4 py-3 shadow-sm">

            <span className="mr-3">
              🔍
            </span>

            <input
              type="text"
              placeholder="Search for a medicine..."
              className="w-full outline-none"
            />

            <button className="rounded-lg bg-black px-5 py-2 text-sm font-medium text-white">
              Search
            </button>

          </div>

        </div>


        {/* Quick Actions */}
        <section className="mt-10">

          <h2 className="text-xl font-semibold">
            Quick Actions
          </h2>

          <div className="mt-4 grid gap-4 md:grid-cols-3">

            <QuickAction
              title="Upload Prescription"
              description="Upload your prescription and find the required medicines."
              icon="📄"
            />

            <QuickAction
              title="Search Medicine"
              description="Search medicines available at nearby pharmacies."
              icon="🔍"
            />

            <QuickAction
              title="My Reservations"
              description="View and manage your medicine reservations."
              icon="📋"
            />

          </div>

        </section>


        {/* Nearby Pharmacies */}
        <section className="mt-10">

          <div className="flex items-center justify-between">

            <h2 className="text-xl font-semibold">
              Nearby Pharmacies
            </h2>

            <button className="text-sm font-medium underline">
              View All
            </button>

          </div>


          <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">

            <PharmacyCard
              name="Local Care Pharmacy"
              distance="0.8 km"
              stock="In Stock"
              price="₹20"
            />

            <PharmacyCard
              name="City Medical Store"
              distance="1.2 km"
              stock="In Stock"
              price="₹22"
            />

            <PharmacyCard
              name="Health Plus Pharmacy"
              distance="1.8 km"
              stock="Low Stock"
              price="₹24"
            />

          </div>

        </section>


        {/* Recent Reservations */}
        <section className="mt-10">

          <h2 className="text-xl font-semibold">
            Recent Reservations
          </h2>

          <div className="mt-4 overflow-hidden rounded-xl border bg-white">

            <div className="border-b p-5">

              <div className="flex items-center justify-between">

                <div>
                  <h3 className="font-semibold">
                    Paracetamol 500mg
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    Local Care Pharmacy
                  </p>
                </div>

                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium">
                  Ready for Pickup
                </span>

              </div>

            </div>


            <div className="p-5">

              <div className="flex items-center justify-between">

                <div>
                  <h3 className="font-semibold">
                    Cetirizine 10mg
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    City Medical Store
                  </p>
                </div>

                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium">
                  Confirmed
                </span>

              </div>

            </div>

          </div>

        </section>

      </main>

    </div>
  );
}


function QuickAction({ title, description, icon }) {
  return (
    <div className="rounded-xl border bg-white p-6 transition hover:shadow-md">

      <div className="text-3xl">
        {icon}
      </div>

      <h3 className="mt-4 font-semibold">
        {title}
      </h3>

      <p className="mt-2 text-sm leading-6 text-gray-600">
        {description}
      </p>

    </div>
  );
}


function PharmacyCard({ name, distance, stock, price }) {
  return (
    <div className="rounded-xl border bg-white p-6">

      <div className="flex items-start justify-between">

        <div>
          <h3 className="font-semibold">
            {name}
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            📍 {distance}
          </p>
        </div>

        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium">
          {stock}
        </span>

      </div>

      <div className="mt-6 flex items-center justify-between">

        <span className="text-lg font-bold">
          {price}
        </span>

        <button className="rounded-lg border px-4 py-2 text-sm font-medium">
          View
        </button>

      </div>

    </div>
  );
}


export default Dashboard;