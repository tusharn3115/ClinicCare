import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaEnvelope,
  FaLock,
  FaRegEye,
  FaRegEyeSlash,
  FaArrowRight,
  FaUserMd,
  FaHospital,
  FaShieldAlt,
  FaChevronLeft,
} from "react-icons/fa";
import { MdVerified, MdOutlineSecurity } from "react-icons/md";
import { HiOutlineSparkles } from "react-icons/hi2";
import { useDispatch } from "react-redux";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { loginValidation } from "../../Utils/services/FormValidation/CommonValidation";
import { showAlert } from "../../redux/Slices/AlertToggleState";
import { showLoader, hideLoader } from "../../redux/Slices/LoaderState";
import { setLocalStorage } from "../../Utils/LocalStorage";
import { loginApi } from "../../Utils/services/apis/CommonApi";
import ClinicCareLogo from "../../components/Common/ClinicCareLogo";

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [passwordVisible, setPasswordVisible] = useState(false);

  const {
    handleSubmit,
    register,
    formState: { errors },
  } = useForm({ resolver: yupResolver(loginValidation) });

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
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 font-sans">
      {/* Left Column: Brand Hero Panel (Hidden on small screens) */}
      <div className="hidden lg:flex lg:w-5/12 bg-slate-900 text-white p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />

        {/* Top Logo */}
        <div className="relative z-10">
          <Link to="/" className="inline-block bg-white/10 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/15">
            <img src="/logo.png" alt="ClinicCare" className="h-10 object-contain brightness-0 invert" />
          </Link>
        </div>

        {/* Center Testimonial / Value prop */}
        <div className="relative z-10 space-y-6 my-auto max-w-md">
          <div className="inline-flex items-center gap-2 bg-blue-500/20 text-blue-300 px-3 py-1 rounded-full text-xs font-bold border border-blue-400/30">
            <HiOutlineSparkles className="text-blue-400" /> Tricity Healthcare Network
          </div>

          <h2 className="text-3xl font-extrabold leading-snug tracking-tight text-white">
            Accessible Healthcare, Verified Specialists &amp; Seamless Appointments.
          </h2>

          <p className="text-xs text-slate-400 leading-relaxed">
            Connect with certified practitioners across Chandigarh and Panchkula with instantaneous slot booking and secure digital prescriptions.
          </p>

          {/* Highlights Row */}
          <div className="grid grid-cols-2 gap-4 pt-2 text-xs">
            <div className="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/60">
              <span className="text-xl font-extrabold text-blue-400 block">10,000+</span>
              <span className="text-[11px] text-slate-400">Tricity Consultations</span>
            </div>
            <div className="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/60">
              <span className="text-xl font-extrabold text-emerald-400 block">100%</span>
              <span className="text-[11px] text-slate-400">NABH Accredited</span>
            </div>
          </div>
        </div>

        {/* Bottom Trust Badge */}
        <div className="relative z-10 flex items-center gap-2 text-xs text-slate-400">
          <MdOutlineSecurity className="text-blue-400 text-base" />
          <span>256-Bit SSL Encrypted Healthcare Portal</span>
        </div>
      </div>

      {/* Right Column: Sign In Form */}
      <div className="flex-1 flex flex-col justify-between p-6 sm:p-12 lg:p-16">
        <div className="flex items-center justify-between mb-8">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-blue-600 bg-white hover:bg-slate-100 px-3.5 py-2 rounded-xl border border-slate-200 shadow-xs transition-colors"
          >
            <FaChevronLeft className="text-[10px]" /> Home
          </Link>

          <span className="text-xs text-slate-500">
            Don&apos;t have an account?{" "}
            <Link to="/auth/register" className="font-bold text-blue-600 hover:text-blue-700 underline">
              Sign Up
            </Link>
          </span>
        </div>

        {/* Center Card */}
        <div className="max-w-md w-full mx-auto my-auto space-y-6">
          <div>
            <div className="lg:hidden mb-4">
              <ClinicCareLogo />
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
              Sign In to Your Account
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Enter your registered email and password to access your patient dashboard.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Email Address */}
            <div>
              <label htmlFor="email" className="block text-xs font-bold text-slate-700 mb-1.5">
                Email Address <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <FaEnvelope className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
                <input
                  type="email"
                  id="email"
                  placeholder="name@example.com"
                  autoComplete="email"
                  autoFocus
                  {...register("email")}
                  className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 font-medium placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors shadow-xs"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="password" className="block text-xs font-bold text-slate-700">
                  Password <span className="text-rose-500">*</span>
                </label>
                <Link
                  to="/auth/forgetpassword"
                  className="text-[11px] font-bold text-blue-600 hover:text-blue-700 hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
                <input
                  type={passwordVisible ? "text" : "password"}
                  id="password"
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  {...register("password")}
                  className="w-full pl-9 pr-10 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 font-medium placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-colors shadow-xs"
                />
                <button
                  type="button"
                  onClick={() => setPasswordVisible(!passwordVisible)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-sm cursor-pointer"
                >
                  {passwordVisible ? <FaRegEyeSlash /> : <FaRegEye />}
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="remember"
                className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300 cursor-pointer"
              />
              <label htmlFor="remember" className="text-xs text-slate-600 cursor-pointer select-none">
                Remember me on this device
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-xl text-xs font-bold shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
            >
              <span>Sign In to Account</span>
              <FaArrowRight className="text-[10px]" />
            </button>
          </form>

          {/* Switch to Doctor Sign In Notice */}
          <div className="p-4 bg-blue-50/60 rounded-2xl border border-blue-100 text-center text-xs text-slate-600">
            <span>Are you a medical specialist? </span>
            <span className="font-bold text-blue-700">Doctor credentials sign in via the same portal.</span>
          </div>
        </div>

        {/* Footer info */}
        <div className="text-center text-[11px] text-slate-400 mt-8">
          &copy; {new Date().getFullYear()} ClinicCare. All rights reserved.
        </div>
      </div>
    </div>
  );
};

export default Login;
