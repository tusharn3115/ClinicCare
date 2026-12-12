import React, { useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import {
  FaUserMd,
  FaCalendarCheck,
  FaBars,
  FaTimes,
  FaUserCircle,
  FaSignOutAlt,
} from "react-icons/fa";
import ClinicCareLogo from "./ClinicCareLogo";
import LogoutModal from "./LogoutModal";
import { getLocalStorage, removeLocalStorage } from "../../Utils/LocalStorage";

const Header = () => {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const token = getLocalStorage("token");
  const role = getLocalStorage("role");
  const isUserLoggedIn = Boolean(token);

  const getAccountRoute = () => {
    if (role === "doctor") return "/doctor/dashboard";
    if (role === "admin") return "/admin/dashboard";
    return "/user/user-general-details";
  };

  const handleConfirmLogout = () => {
    removeLocalStorage("token");
    removeLocalStorage("role");
    removeLocalStorage("user");
    setShowLogoutModal(false);
    navigate("/auth/login");
  };

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Our Doctors", path: "/our-doctors" },
    { name: "Book Appointment", path: "/book-appointment" },
    { name: "Find Clinics", path: "/near-by-clinic" },
    { name: "About Us", path: "/about-us" },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 sm:px-4">
          <div className="flex items-center justify-between h-20">
            {/* 1. ClinicCare Logo */}
            <div className="flex-shrink-0 flex items-center">
              <ClinicCareLogo showTagline={true} />
            </div>

            {/* 2. Desktop Navigation Links */}
            <nav className="flex items-center space-x-2 lg:space-x-4 sm:hidden">
              {navLinks.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  className={({ isActive }) =>
                    `px-3.5 py-2 rounded-xl text-sm font-semibold transition-all duration-150 ${
                      isActive
                        ? "text-blue-600 bg-blue-50 font-bold border border-blue-100"
                        : "text-gray-700 hover:text-blue-600 hover:bg-slate-50"
                    }`
                  }
                >
                  {link.name}
                </NavLink>
              ))}
            </nav>

            {/* 3. Right Action Buttons (Desktop / Laptop) */}
            <div className="flex items-center gap-3 sm:hidden">
              {isUserLoggedIn ? (
                <div className="flex items-center gap-2.5">
                  <Link
                    to={getAccountRoute()}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-gray-700 bg-slate-100 hover:bg-slate-200 px-4 py-2.5 rounded-xl border border-gray-200 transition-colors shadow-xs"
                  >
                    <FaUserCircle className="text-blue-600 text-base" />
                    <span>My Account</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => setShowLogoutModal(true)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 p-2.5 rounded-xl border border-rose-100 transition-colors cursor-pointer"
                    title="Sign Out"
                  >
                    <FaSignOutAlt />
                  </button>
                </div>
              ) : (
                <Link
                  to="/auth/login"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-700 hover:text-blue-600 bg-slate-100 hover:bg-blue-50 px-4 py-2.5 rounded-xl border border-slate-200 hover:border-blue-200 transition-all shadow-xs"
                >
                  <FaUserCircle className="text-blue-600 text-base" />
                  <span>Sign In</span>
                </Link>
              )}

              <Link
                to="/book-appointment"
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-sm hover:shadow-md transition-all cursor-pointer whitespace-nowrap"
              >
                <FaCalendarCheck className="text-sm" />
                <span>Book Appointment</span>
              </Link>
            </div>

            {/* 4. Mobile Only Hamburger Button */}
            <div className="hidden sm:flex items-center">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2.5 rounded-xl bg-slate-50 border border-gray-200 text-gray-700 hover:text-blue-600 focus:outline-none cursor-pointer"
                aria-label="Toggle mobile menu"
              >
                {mobileMenuOpen ? <FaTimes className="text-lg" /> : <FaBars className="text-lg" />}
              </button>
            </div>
          </div>
        </div>

        {/* 5. Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="hidden sm:block border-t border-gray-200 bg-white px-4 pt-3 pb-6 space-y-2 shadow-lg">
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                    isActive
                      ? "text-blue-600 bg-blue-50 font-bold"
                      : "text-gray-700 hover:bg-slate-50"
                  }`
                }
              >
                {link.name}
              </NavLink>
            ))}

            <div className="pt-3 border-t border-gray-100 flex flex-col gap-2">
              {isUserLoggedIn ? (
                <div className="flex items-center justify-between gap-2">
                  <Link
                    to={getAccountRoute()}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 text-center py-2.5 bg-slate-100 text-gray-800 rounded-xl text-xs font-bold border border-gray-200"
                  >
                    My Account
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setShowLogoutModal(true);
                    }}
                    className="py-2.5 px-4 bg-rose-50 text-rose-600 rounded-xl text-xs font-bold border border-rose-100"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <Link
                  to="/auth/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 text-center py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold border border-slate-200"
                >
                  <FaUserCircle className="text-blue-600 text-sm" />
                  <span>Sign In</span>
                </Link>
              )}

              <Link
                to="/book-appointment"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center py-2.5 bg-blue-600 text-white rounded-xl text-xs font-bold shadow-sm"
              >
                Book Appointment
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Logout Confirmation Modal */}
      <LogoutModal
        isOpen={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
        onConfirm={handleConfirmLogout}
      />
    </>
  );
};

export default Header;
