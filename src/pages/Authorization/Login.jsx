import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaEnvelope,
  FaLock,
  FaRegEye,
  FaRegEyeSlash,
  FaArrowRight,
  FaChevronLeft,
} from "react-icons/fa";
import { MdOutlineSecurity } from "react-icons/md";
import { HiOutlineSparkles } from "react-icons/hi2";
import { useDispatch } from "react-redux";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { loginValidation } from "../../Utils/services/FormValidation/CommonValidation";
import { showAlert } from "../../redux/Slices/AlertToggleState";
import { showLoader, hideLoader } from "../../redux/Slices/LoaderState";
import { setLocalStorage } from "../../Utils/LocalStorage";
import { getTotalPlatformStatsApi, loginApi } from "../../Utils/services/apis/CommonApi";
import ClinicCareLogo from "../../components/Common/ClinicCareLogo";

const formatStatValue = (value) => {
  if (typeof value !== "number" || Number.isNaN(value)) return "—";
  if (value >= 1000000) return `${(value / 1000000).toFixed(1).replace(/\.0$/, "")}M+`;
  if (value >= 10000) return `${(value / 1000).toFixed(1).replace(/\.0$/, "")}K+`;
  return value.toLocaleString();
};

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [stats, setStats] = useState(null);

  const {
    handleSubmit,
    register,
    formState: { errors },
  } = useForm({ resolver: yupResolver(loginValidation) });

  useEffect(() => {
    let isMounted = true;
    getTotalPlatformStatsApi()
      .then((data) => {
        if (isMounted) setStats(data || null);
      })
      .catch(() => {
        if (isMounted) setStats(null);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (Object.keys(errors).length > 0) {
      const firstError = Object.values(errors)[0]?.message;
      if (firstError) {
        dispatch(showAlert({ message: firstError, type: "warning" }));
      }
    }
  }, [errors, dispatch]);

  const onSubmit = async (formData) => {
    const body = { ...formData };
    dispatch(showLoader());

    try {
      const res = await loginApi(body);
      dispatch(showAlert({ message: res.message || "Signed in successfully!", type: "success" }));
      setLocalStorage("_id", res.id);
      setLocalStorage("email", res.email);
      setLocalStorage("role", res.role);

      setTimeout(() => {
        if (res.role === "admin") {
          navigate("/auth/login-otp-verify");
        } else if (res.role === "doctor") {
          setLocalStorage("token", res.token);
          setLocalStorage("isVerified", res.isVerified);
          if (res.isVerified) {
            navigate("/doctor/dashboard");
          } else {
            navigate("/doctor/verification-page1");
          }
        } else if (res.role === "user") {
          setLocalStorage("token", res.token);
          navigate("/user/user-general-details");
        } else {
          navigate("/");
        }
      }, 1500);
    } catch (error) {
      console.error(error);
      dispatch(
        showAlert({
          message: error?.response?.data?.message || "Invalid credentials. Please try again.",
          type: "failed",
        })
      );
    } finally {
      dispatch(hideLoader());
    }
  };

  return (
    <div className="min-h-screen flex flex-row lg:flex-col bg-slate-50 font-sans overflow-x-hidden">
      {/* Left Column: Brand Hero Panel (Visible on desktop, hidden on lg/tablet/phone) */}
      <div className="flex lg:hidden w-5/12 xl:w-[45%] bg-slate-900 text-white p-12 xl:p-10 flex-col justify-between relative overflow-hidden shrink-0">
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />

        {/* Top Logo */}
        <div className="relative z-10">
          <Link to="/" className="inline-block bg-white/10 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/15">
            <img src="/logo.png" alt="ClinicCare" className="h-9 object-contain brightness-0 invert" />
          </Link>
        </div>

        {/* Center Value Prop */}
        <div className="relative z-10 space-y-6 my-auto max-w-md">
          <div className="inline-flex items-center gap-2 bg-blue-500/20 text-blue-300 px-3 py-1 rounded-full text-xs font-bold border border-blue-400/30">
            <HiOutlineSparkles className="text-blue-400" />
            <span>Digital Healthcare Network</span>
          </div>

          <h2 className="text-3xl font-bold leading-snug tracking-tight text-white">
            Accessible Healthcare, Verified Specialists &amp; Seamless Appointments.
          </h2>

          <p className="text-sm text-slate-400 leading-relaxed">
            Connect with verified doctors and partner clinics with live slot booking and organized medical records.
          </p>

          {/* Dynamic Highlights Row */}
          {stats && (
            <div className="grid grid-cols-2 gap-4 pt-2 text-xs">
              <div className="bg-slate-800/70 p-4 rounded-2xl border border-slate-700/60">
                <span className="text-2xl font-bold text-blue-400 block tabular-nums">
                  {formatStatValue(stats.totalAppointments)}
                </span>
                <span className="text-xs text-slate-400">Appointments</span>
              </div>
              <div className="bg-slate-800/70 p-4 rounded-2xl border border-slate-700/60">
                <span className="text-2xl font-bold text-emerald-400 block tabular-nums">
                  {formatStatValue(stats.totalDoctors)}
                </span>
                <span className="text-xs text-slate-400">Verified Doctors</span>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Trust Badge */}
        <div className="relative z-10 flex items-center gap-2 text-xs text-slate-400">
          <MdOutlineSecurity className="text-blue-400 text-base shrink-0" />
          <span>Encrypted &amp; Protected Healthcare Portal</span>
        </div>
      </div>

      {/* Right Column: Sign In Form */}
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
            Don&apos;t have an account?{" "}
            <Link to="/auth/register" className="font-bold text-blue-600 hover:text-blue-700 cc-underline">
              Sign Up
            </Link>
          </span>
        </div>

        {/* Center Card */}
        <div data-enter className="max-w-md w-full mx-auto my-auto bg-white lg:border lg:border-slate-200/80 lg:shadow-sm lg:rounded-2xl lg:p-8 sm:p-5 space-y-6 p-2">
          <div>
            <div className="hidden lg:block mb-5">
              <ClinicCareLogo />
            </div>
            <h1 className="text-3xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Sign In
            </h1>
            <p className="text-sm sm:text-xs text-slate-500 mt-1.5 leading-relaxed">
              Enter your registered email and password to access your ClinicCare account.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Email Address */}
            <div>
              <label htmlFor="email" className="block text-xs font-bold text-slate-700 mb-1.5">
                Email Address <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <FaEnvelope className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs pointer-events-none" />
                <input
                  type="email"
                  id="email"
                  placeholder="name@example.com"
                  autoComplete="email"
                  autoFocus
                  {...register("email")}
                  className="w-full min-h-[44px] pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 font-medium placeholder-slate-400 focus:bg-white focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-[border-color,box-shadow,background-color] duration-150"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label htmlFor="password" className="block text-xs font-bold text-slate-700">
                  Password <span className="text-rose-500">*</span>
                </label>
                <Link
                  to="/auth/forgetpassword"
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs pointer-events-none" />
                <input
                  type={passwordVisible ? "text" : "password"}
                  id="password"
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  {...register("password")}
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

            {/* Submit Button */}
            <button
              type="submit"
              className="cc-btn-lift w-full min-h-[46px] bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-xl text-sm font-bold shadow-xs hover:shadow-md flex items-center justify-center gap-2 cursor-pointer mt-2"
            >
              <span>Sign In to Account</span>
              <FaArrowRight className="text-xs" />
            </button>
          </form>

          {/* Portal Notice */}
          <div className="p-3.5 bg-blue-50/70 rounded-xl border border-blue-100 text-center text-xs text-slate-600">
            <span>Doctors &amp; patients sign in through the </span>
            <span className="font-semibold text-blue-700">same portal</span>.
          </div>
        </div>

        {/* Footer info */}
        <div className="text-center text-xs text-slate-400 mt-8 sm:mt-6">
          &copy; {new Date().getFullYear()} ClinicCare. All rights reserved.
        </div>
      </div>
    </div>
  );
};

export default Login;
