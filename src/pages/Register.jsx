import { Link } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout";

function Register() {
  return (
    <AuthLayout>

      <div className="rounded-2xl border bg-white p-8 shadow-sm">

        {/* Header */}
        <div className="mb-8 text-center">

          <Link to="/" className="text-2xl font-bold">
            PharmaGrid
          </Link>

          <h1 className="mt-6 text-2xl font-bold">
            Create your account
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Join PharmaGrid today
          </p>

        </div>


        {/* Form */}
        <form className="space-y-5">

          {/* Name */}
          <div>
            <label className="mb-2 block text-sm font-medium">
              Full Name
            </label>

            <input
              type="text"
              placeholder="Enter your full name"
              className="w-full rounded-lg border px-4 py-3 outline-none focus:ring-2"
            />
          </div>


          {/* Email */}
          <div>
            <label className="mb-2 block text-sm font-medium">
              Email
            </label>

            <input
              type="email"
              placeholder="Enter your email"
              className="w-full rounded-lg border px-4 py-3 outline-none focus:ring-2"
            />
          </div>


          {/* Password */}
          <div>
            <label className="mb-2 block text-sm font-medium">
              Password
            </label>

            <input
              type="password"
              placeholder="Create a password"
              className="w-full rounded-lg border px-4 py-3 outline-none focus:ring-2"
            />
          </div>


          {/* Role */}
          <div>
            <label className="mb-2 block text-sm font-medium">
              Account Type
            </label>

            <select
              className="w-full rounded-lg border bg-white px-4 py-3 outline-none focus:ring-2"
              defaultValue="customer"
            >
              <option value="customer">
                Customer
              </option>

              <option value="pharmacy">
                Pharmacy
              </option>
            </select>
          </div>


          {/* Register */}
          <button
            type="submit"
            className="w-full rounded-lg bg-black px-4 py-3 font-medium text-white transition hover:opacity-80"
          >
            Create Account
          </button>

        </form>


        {/* Login */}
        <p className="mt-6 text-center text-sm text-gray-500">

          Already have an account?{" "}

          <Link
            to="/login"
            className="font-medium text-black underline"
          >
            Login
          </Link>

        </p>

      </div>

    </AuthLayout>
  );
}

export default Register;