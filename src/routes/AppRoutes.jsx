import { Routes, Route } from "react-router-dom";

import Home from "../pages/Home";
import Login from "../pages/Login";
import Register from "../pages/Register";

import Dashboard from "../pages/customer/Dashboard";
import CustomerLayout from "../layouts/CustomerLayout";
import SearchMedicine from "../pages/customer/SearchMedicine";
import PharmacyResults from "../pages/customer/PharmacyResults";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/customer" element={<CustomerLayout />}>
      <Route path="dashboard" element={<Dashboard />} />
      <Route path="search" element={<SearchMedicine />} />
      <Route path="pharmacies" element={<PharmacyResults />} />
      </Route>
    </Routes>
  );
}

export default AppRoutes;