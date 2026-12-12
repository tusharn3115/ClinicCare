import React, { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaEnvelope,
  FaArrowRight,
  FaChevronLeft,
  FaKey,
  FaShieldAlt,
} from "react-icons/fa";
import { MdOutlineSecurity, MdLockReset } from "react-icons/md";
import { HiOutlineSparkles } from "react-icons/hi2";
import { forgetPasswordUsingEmailApi } from "../../Utils/services/apis/CommonApi";
import { showAlert } from "../../redux/Slices/AlertToggleState";
import { hideLoader, showLoader } from "../../redux/Slices/LoaderState";
import { useDispatch } from "react-redux";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { forgetPasswordUsingEmailValidation } from "../../Utils/services/FormValidation/CommonValidation";
import { setSessionStorage } from "../../Utils/SessionStorage";
import ClinicCareLogo from "../../components/Common/ClinicCareLogo";

const ForgetPassword = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    handleSubmit,
    register,
    formState: { errors },
  } = useForm({ resolver: yupResolver(forgetPasswordUsingEmailValidation) });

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
      const res = await forgetPasswordUsingEmailApi(body);
      dispatch(showAlert({ message: res.message || "OTP code sent to your email.", type: "success" }));
      if (res.success) {
        setSessionStorage("email", res.email);
        setTimeout(() => {
          navigate("/auth/otp-change-password");
        }, 1500);
      }
    } catch (error) {
      console.error(error);
      dispatch(
        showAlert({
          message: error?.response?.data?.message || "Failed to send reset code. Please check your email.",
          type: "failed",
        })
      );
    } finally {
      dispatch(hideLoader());
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 font-sans">
      {/* Left Column */}
      <div className="hidden lg:flex lg:w-5/12 bg-slate-900 text-white p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <Link to="/" className="inline-block bg-white/10 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/15">
            <img src="/logo.png" alt="ClinicCare" className="h-10 object-contain brightness-0 invert" />
          </Link>
        </div>

        <div className="relative z-10 space-y-6 my-auto max-w-md">
          <div className="inline-flex items-center gap-2 bg-blue-500/20 text-blue-300 px-3 py-1 rounded-full text-xs font-bold border border-blue-400/30">
            <HiOutlineSparkles className="text-blue-400" /> Account Recovery
          </div>

          <h2 className="text-3xl font-extrabold leading-snug tracking-tight text-white">
            Lost Your Password? We&apos;ve Got You Covered.
          </h2>

          <p className="text-xs text-slate-400 leading-relaxed">
            Enter your registered email address and we will dispatch a secure 6-digit verification code to reset your password.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-xs text-slate-400">
          <MdOutlineSecurity className="text-blue-400 text-base" />
          <span>256-Bit SSL Encrypted Healthcare Portal</span>
        </div>
      </div>

      {/* Right Column */}
      <div className="flex-1 flex flex-col justify-between p-6 sm:p-12 lg:p-16">
        <div className="flex items-center justify-between mb-8">
          <Link
            to="/auth/login"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-blue-600 bg-white hover:bg-slate-100 px-3.5 py-2 rounded-xl border border-slate-200 shadow-xs transition-colors"
          >
            <FaChevronLeft className="text-[10px]" /> Back to Sign In
          </Link>

          <span className="text-xs text-slate-500">
            Remembered password?{" "}
            <Link to="/auth/login" className="font-bold text-blue-600 hover:text-blue-700 underline">
              Sign In
            </Link>
          </span>
        </div>

        <div className="max-w-md w-full mx-auto my-auto space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-2xl mx-auto border border-blue-100 shadow-xs mb-3">
              <MdLockReset />
            </div>

            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
              Forgot Password
            </h1>
            <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
              Enter your registered ClinicCare email to receive a password reset token.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-5">
            <div>
              <label htmlFor="email" className="block text-xs font-bold text-slate-700 mb-1.5">
                Registered Email Address <span className="text-rose-500">*</span>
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
                  className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-medium placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3.5 px-6 rounded-xl text-xs font-bold shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Send Reset OTP Code</span>
              <FaArrowRight className="text-[10px]" />
            </button>
          </form>
        </div>

        <div className="text-center text-[11px] text-slate-400 mt-8">
          &copy; {new Date().getFullYear()} ClinicCare. All rights reserved.
        </div>
      </div>
    </div>
  );
};

export default ForgetPassword;
