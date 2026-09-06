import { Link } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout";

function Login() {
  return (
    <AuthLayout>

      <div className="rounded-2xl border bg-white p-8 shadow-sm">

        {/* Header */}
        <div className="mb-8 text-center">
          <Link to="/" className="text-2xl font-bold">
            PharmaGrid
          </Link>

          <h1 className="mt-6 text-2xl font-bold">
            Welcome back
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Login to access your PharmaGrid account
          </p>
        </div>


        {/* Form */}
        <form className="space-y-5">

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
              placeholder="Enter your password"
              className="w-full rounded-lg border px-4 py-3 outline-none focus:ring-2"
            />
          </div>


          {/* Login */}
          <button
            type="submit"
            className="w-full rounded-lg bg-black px-4 py-3 font-medium text-white transition hover:opacity-80"
          >
            Login
          </button>

        </form>


        {/* Register */}
        <p className="mt-6 text-center text-sm text-gray-500">
          Don't have an account?{" "}

          <Link
            to="/register"
            className="font-medium text-black underline"
          >
            Create account
          </Link>
        </p>

      </div>

    </AuthLayout>
  );
}

export default Login;