import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";

function Home() {
  return (
    <div className="min-h-screen bg-gray-50">

      <Navbar />

      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-6 py-20">

        <div className="grid items-center gap-12 lg:grid-cols-2">

          {/* Left Content */}
          <div>

            <div className="mb-6 inline-block rounded-full border px-4 py-2 text-sm font-medium">
              Smart Medicine Finder
            </div>

            <h1 className="text-5xl font-bold leading-tight tracking-tight">
              Find Medicines.
              <br />
              Compare Prices.
              <br />
              <span className="text-gray-500">
                Reserve Easily.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-8 text-gray-600">
              Find medicines from nearby pharmacies, check real-time
              availability, compare prices and reserve your medicines
              from one place.
            </p>

            {/* Main Actions */}
            <div className="mt-8 flex flex-wrap gap-4">

              <Link
                to="/login"
                className="rounded-lg bg-black px-6 py-3 font-medium text-white transition hover:opacity-80"
              >
                Search Medicine
              </Link>

              <Link
                to="/login"
                className="rounded-lg border border-gray-300 bg-white px-6 py-3 font-medium transition hover:bg-gray-100"
              >
                Upload Prescription
              </Link>

            </div>

          </div>

          {/* Right Side */}
          <div className="flex justify-center">

            <div className="w-full max-w-md rounded-2xl border bg-white p-8 shadow-sm">

              <div className="mb-6">
                <p className="text-sm text-gray-500">
                  Search nearby pharmacies
                </p>

                <h2 className="mt-1 text-2xl font-bold">
                  Find your medicine
                </h2>
              </div>

              {/* Search Box */}
              <div className="flex items-center rounded-lg border px-4 py-3">

                <span className="mr-3 text-gray-400">
                  🔍
                </span>

                <input
                  type="text"
                  placeholder="Search medicine..."
                  className="w-full outline-none"
                />

              </div>

              {/* Example Result */}
              <div className="mt-6 rounded-lg border p-4">

                <div className="flex items-start justify-between">

                  <div>
                    <h3 className="font-semibold">
                      Paracetamol 500mg
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      Available at nearby pharmacies
                    </p>
                  </div>

                  <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium">
                    In Stock
                  </span>

                </div>

                <div className="mt-4 flex items-center justify-between">

                  <span className="text-lg font-bold">
                    From ₹20
                  </span>

                  <span className="text-sm text-gray-500">
                    3 pharmacies
                  </span>

                </div>

              </div>

            </div>

          </div>

        </div>

      </section>


      {/* Features Section */}
      <section className="border-t bg-white">

        <div className="mx-auto max-w-7xl px-6 py-16">

          <div className="text-center">

            <p className="text-sm font-medium text-gray-500">
              WHY PHARMAGRID
            </p>

            <h2 className="mt-2 text-3xl font-bold">
              Everything you need to find your medicine
            </h2>

          </div>


          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">

            <FeatureCard
              title="Real-Time Stock"
              description="Check medicine availability at nearby local pharmacies."
              icon="📦"
            />

            <FeatureCard
              title="Compare Prices"
              description="Compare medicine prices across nearby pharmacies."
              icon="💰"
            />

            <FeatureCard
              title="Generic Alternatives"
              description="View available generic medicine alternatives."
              icon="💊"
            />

            <FeatureCard
              title="Easy Reservation"
              description="Reserve medicines for pickup or available delivery."
              icon="📋"
            />

          </div>

        </div>

      </section>

    </div>
  );
}


function FeatureCard({ title, description, icon }) {
  return (
    <div className="rounded-xl border p-6 transition hover:shadow-md">

      <div className="text-3xl">
        {icon}
      </div>

      <h3 className="mt-5 text-lg font-semibold">
        {title}
      </h3>

      <p className="mt-2 text-sm leading-6 text-gray-600">
        {description}
      </p>

    </div>
  );
}


export default Home;