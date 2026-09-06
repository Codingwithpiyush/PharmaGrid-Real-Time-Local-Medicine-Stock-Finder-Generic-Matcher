import { useState } from "react";
import { Link } from "react-router-dom";

function SearchMedicine() {
  const [search, setSearch] = useState("");

  const medicines = [
    {
      name: "Paracetamol 500mg",
      type: "Tablet",
      pharmacies: 3,
      startingPrice: 20,
    },
    {
      name: "Cetirizine 10mg",
      type: "Tablet",
      pharmacies: 4,
      startingPrice: 15,
    },
    {
      name: "Amoxicillin 250mg",
      type: "Capsule",
      pharmacies: 2,
      startingPrice: 45,
    },
  ];

  const filteredMedicines = medicines.filter((medicine) =>
    medicine.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 lg:p-8">

      {/* Header */}
      <div>
        <p className="text-sm text-gray-500">
          Medicine Search
        </p>

        <h1 className="mt-1 text-3xl font-bold">
          Find your medicine
        </h1>

        <p className="mt-2 text-gray-600">
          Search medicines and find them at nearby pharmacies.
        </p>
      </div>


      {/* Search Box */}
      <div className="mt-8 max-w-3xl">

        <div className="flex items-center rounded-xl border bg-white px-4 py-3 shadow-sm">

          <span className="mr-3 text-gray-400">
            🔍
          </span>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search medicine name..."
            className="w-full outline-none"
          />

          <button className="rounded-lg bg-black px-5 py-2 text-sm font-medium text-white">
            Search
          </button>

        </div>

      </div>


      {/* Search Results */}
      <section className="mt-10">

        <div className="flex items-center justify-between">

          <h2 className="text-xl font-semibold">
            {search ? "Search Results" : "Popular Medicines"}
          </h2>

          <span className="text-sm text-gray-500">
            {filteredMedicines.length} medicines
          </span>

        </div>


        <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">

          {filteredMedicines.map((medicine) => (
            <MedicineCard
              key={medicine.name}
              medicine={medicine}
            />
          ))}

        </div>


        {/* No Results */}
        {filteredMedicines.length === 0 && (
          <div className="mt-6 rounded-xl border bg-white p-10 text-center">

            <div className="text-4xl">
              🔍
            </div>

            <h3 className="mt-4 font-semibold">
              Medicine not found
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Try searching with a different medicine name.
            </p>

          </div>
        )}

      </section>

    </div>
  );
}


function MedicineCard({ medicine }) {
  return (
    <div className="rounded-xl border bg-white p-6 transition hover:shadow-md">

      {/* Medicine */}
      <div className="flex items-start justify-between">

        <div>

          <h3 className="font-semibold">
            {medicine.name}
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            {medicine.type}
          </p>

        </div>

        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium">
          Available
        </span>

      </div>


      {/* Details */}
      <div className="mt-6 space-y-2">

        <div className="flex justify-between text-sm">

          <span className="text-gray-500">
            Nearby pharmacies
          </span>

          <span className="font-medium">
            {medicine.pharmacies}
          </span>

        </div>


        <div className="flex justify-between">

          <span className="text-sm text-gray-500">
            Starting from
          </span>

          <span className="text-lg font-bold">
            ₹{medicine.startingPrice}
          </span>

        </div>

      </div>


      {/* Action */}
      <Link
        to="/customer/pharmacies"
        state={{ medicine }}
        className="mt-6 block w-full rounded-lg border px-4 py-3 text-center text-sm font-medium transition hover:bg-gray-100"
      >
        View Pharmacies
      </Link>

    </div>
  );
}


export default SearchMedicine;