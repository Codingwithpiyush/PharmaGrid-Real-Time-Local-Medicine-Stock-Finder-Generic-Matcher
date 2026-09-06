import { Link, useLocation } from "react-router-dom";

function PharmacyResults() {
  const location = useLocation();

  const medicine =
    location.state?.medicine || {
      name: "Paracetamol 500mg",
      type: "Tablet",
    };

  const pharmacies = [
    {
      id: 1,
      name: "Local Care Pharmacy",
      distance: "0.8 km",
      price: 20,
      stock: "In Stock",
      quantity: 25,
    },
    {
      id: 2,
      name: "City Medical Store",
      distance: "1.2 km",
      price: 22,
      stock: "In Stock",
      quantity: 12,
    },
    {
      id: 3,
      name: "Health Plus Pharmacy",
      distance: "1.8 km",
      price: 24,
      stock: "Low Stock",
      quantity: 3,
    },
  ];

  return (
    <div className="p-6 lg:p-8">

      {/* Header */}
      <div>
        <Link
          to="/customer/search"
          className="text-sm text-gray-500 hover:text-black"
        >
          ← Back to Search
        </Link>

        <p className="mt-6 text-sm text-gray-500">
          Pharmacy Results
        </p>

        <h1 className="mt-1 text-3xl font-bold">
          {medicine.name}
        </h1>

        <p className="mt-2 text-gray-600">
          Compare nearby pharmacies and choose the best option.
        </p>
      </div>


      {/* Summary */}
      <div className="mt-8 grid gap-4 md:grid-cols-3">

        <SummaryCard
          label="Pharmacies Found"
          value={pharmacies.length}
        />

        <SummaryCard
          label="Lowest Price"
          value={`₹${Math.min(...pharmacies.map((p) => p.price))}`}
        />

        <SummaryCard
          label="Nearest Pharmacy"
          value={pharmacies[0].distance}
        />

      </div>


      {/* Pharmacy List */}
      <section className="mt-10">

        <div className="flex items-center justify-between">

          <h2 className="text-xl font-semibold">
            Available Pharmacies
          </h2>

          <span className="text-sm text-gray-500">
            {pharmacies.length} results
          </span>

        </div>


        <div className="mt-5 space-y-4">

          {pharmacies.map((pharmacy) => (
            <PharmacyCard
              key={pharmacy.id}
              pharmacy={pharmacy}
              medicine={medicine}
            />
          ))}

        </div>

      </section>

    </div>
  );
}


function SummaryCard({ label, value }) {
  return (
    <div className="rounded-xl border bg-white p-5">

      <p className="text-sm text-gray-500">
        {label}
      </p>

      <p className="mt-2 text-2xl font-bold">
        {value}
      </p>

    </div>
  );
}


function PharmacyCard({ pharmacy, medicine }) {
  return (
    <div className="rounded-xl border bg-white p-6">

      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">

        {/* Pharmacy Info */}
        <div>

          <div className="flex items-center gap-3">

            <h3 className="text-lg font-semibold">
              {pharmacy.name}
            </h3>

            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                pharmacy.stock === "In Stock"
                  ? "bg-gray-100"
                  : "bg-gray-200"
              }`}
            >
              {pharmacy.stock}
            </span>

          </div>

          <p className="mt-2 text-sm text-gray-500">
            📍 {pharmacy.distance} away
          </p>

          <p className="mt-1 text-sm text-gray-500">
            {pharmacy.quantity} units available
          </p>

        </div>


        {/* Price */}
        <div className="flex items-center gap-8">

          <div>

            <p className="text-sm text-gray-500">
              Price
            </p>

            <p className="text-2xl font-bold">
              ₹{pharmacy.price}
            </p>

          </div>


          <Link
            to="/customer/reserve"
            state={{
              medicine,
              pharmacy,
            }}
            className="rounded-lg bg-black px-5 py-3 text-sm font-medium text-white transition hover:opacity-80"
          >
            Reserve
          </Link>

        </div>

      </div>

    </div>
  );
}


export default PharmacyResults;