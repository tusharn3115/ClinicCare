import React, { useState } from "react";
import { Link } from "react-router-dom";
import loginRegister from "../../assets/loginRegister.png";
import {
  FaRegEye,
  FaRegEyeSlash,
  FaChevronLeft,
  FaUser,
  FaPhoneAlt,
  FaEnvelope,
  FaLock,
  FaArrowRight,
} from "react-icons/fa";
import ClinicCareLogo from "../../components/Common/ClinicCareLogo";

const PERMISSIONS = [
  { id: "all", label: "All" },
  { id: "read", label: "Read" },
  { id: "write", label: "Write" },
  { id: "update", label: "Update" },
  { id: "create", label: "Create" },
];

const Register = () => {
  const [passwordVisible, setPasswordVisible] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
  };

  return (
    <div className="min-h-screen flex flex-row lg:flex-col bg-slate-50 font-sans overflow-x-hidden">
      {/* Left Column: Illustration Panel (Desktop only) */}
      <div className="flex lg:hidden w-5/12 xl:w-[45%] bg-blue-50/70 border-r border-slate-200/80 p-10 flex-col justify-between">
        <div>
          <Link to="/" className="inline-block">
            <ClinicCareLogo showTagline={true} />
          </Link>
        </div>

        <div className="my-auto flex flex-col items-center text-center gap-6">
          <img
            src={loginRegister}
            alt="ClinicCare Registration"
            className="w-full max-w-sm object-contain rounded-2xl"
          />
          <div className="max-w-sm">
            <h2 className="text-2xl font-bold text-slate-900 mb-2">
              Manage Care Seamlessly
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Create your ClinicCare account to coordinate clinics, doctors, and appointments securely.
            </p>
          </div>
        </div>

        <p className="text-xs text-slate-400">
          &copy; {new Date().getFullYear()} ClinicCare. All rights reserved.
        </p>
      </div>

      {/* Right Column: Registration Form */}
      <div className="flex-1 flex flex-col justify-between p-12 xl:p-10 lg:p-8 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-8 sm:mb-6">
          <Link
            to="/"
            className="cc-btn-lift inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-blue-600 bg-white hover:bg-slate-100 px-3.5 py-2 min-h-[38px] rounded-xl border border-slate-200 shadow-xs"
          >
            <FaChevronLeft className="text-[10px]" />
            <span>Home</span>
          </Link>

          <span className="text-xs text-slate-500">
            Already have an account?{" "}
            <Link to="/auth/login" className="font-bold text-blue-600 hover:text-blue-700 cc-underline">
              Sign In
            </Link>
          </span>
        </div>

        <div data-enter className="max-w-md w-full mx-auto my-auto bg-white border border-slate-200/80 shadow-sm rounded-2xl p-8 sm:p-5 space-y-6">
          <div>
            <div className="hidden lg:block mb-5">
              <ClinicCareLogo />
            </div>
            <h1 className="text-3xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Create Account
            </h1>
            <p className="text-sm sm:text-xs text-slate-500 mt-1.5">
              Fill in your details below to register with ClinicCare.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name */}
            <div>
              <label htmlFor="fullName" className="block text-xs font-bold text-slate-700 mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <FaUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs pointer-events-none" />
                <input
                  type="text"
                  id="fullName"
                  placeholder="Enter full name"
                  autoComplete="name"
                  className="w-full min-h-[44px] pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 font-medium placeholder-slate-400 focus:bg-white focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-[border-color,box-shadow,background-color] duration-150"
                />
              </div>
            </div>

            {/* Mobile Number */}
            <div>
              <label htmlFor="mobileNumber" className="block text-xs font-bold text-slate-700 mb-1.5">
                Mobile Number
              </label>
              <div className="relative">
                <FaPhoneAlt className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs pointer-events-none" />
                <input
                  type="tel"
                  id="mobileNumber"
                  placeholder="Enter mobile number"
                  autoComplete="tel"
                  className="w-full min-h-[44px] pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 font-medium placeholder-slate-400 focus:bg-white focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-[border-color,box-shadow,background-color] duration-150"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-xs font-bold text-slate-700 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <FaEnvelope className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs pointer-events-none" />
                <input
                  type="email"
                  id="email"
                  placeholder="name@example.com"
                  autoComplete="email"
                  className="w-full min-h-[44px] pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 font-medium placeholder-slate-400 focus:bg-white focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-[border-color,box-shadow,background-color] duration-150"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-xs font-bold text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs pointer-events-none" />
                <input
                  type={passwordVisible ? "text" : "password"}
                  id="password"
                  placeholder="Create a password"
                  autoComplete="new-password"
                  className="w-full min-h-[44px] pl-10 pr-11 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 font-medium placeholder-slate-400 focus:bg-white focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-[border-color,box-shadow,background-color] duration-150"
                />
                <button
                  type="button"
                  onClick={() => setPasswordVisible(!passwordVisible)}
                  aria-label={passwordVisible ? "Hide password" : "Show password"}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {passwordVisible ? <FaRegEyeSlash /> : <FaRegEye />}
                </button>
              </div>
            </div>

            {/* Permissions */}
            <div>
              <span className="block text-xs font-bold text-slate-700 mb-2">
                Permissions
              </span>
              <div className="flex flex-wrap gap-2">
                {PERMISSIONS.map((perm) => (
                  <label
                    key={perm.id}
                    htmlFor={perm.id}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 cursor-pointer hover:bg-blue-50 hover:border-blue-200 transition-colors"
                  >
                    <input
                      type="checkbox"
                      id={perm.id}
                      className="h-3.5 w-3.5 text-blue-600 focus:ring-blue-500 border-slate-300 rounded cursor-pointer"
                    />
                    <span>{perm.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="cc-btn-lift w-full min-h-[46px] bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-xl text-sm font-bold shadow-xs hover:shadow-md flex items-center justify-center gap-2 cursor-pointer mt-2"
            >
              <span>Register</span>
              <FaArrowRight className="text-xs" />
            </button>
          </form>
        </div>

        <div className="text-center text-xs text-slate-400 mt-8 sm:mt-6 lg:block hidden">
          &copy; {new Date().getFullYear()} ClinicCare. All rights reserved.
        </div>
      </div>
    </div>
  );
};

export default Register;
