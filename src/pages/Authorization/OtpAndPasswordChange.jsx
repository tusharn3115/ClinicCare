import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaLock,
  FaRegEye,
  FaRegEyeSlash,
  FaArrowRight,
  FaChevronLeft,
  FaRedoAlt,
  FaShieldAlt,
} from "react-icons/fa";
import { MdOutlineSecurity, MdLockReset } from "react-icons/md";
import { HiOutlineSparkles } from "react-icons/hi2";
import { getSessionStorage } from "../../Utils/SessionStorage";
import { hideLoader, showLoader } from "../../redux/Slices/LoaderState";
import { showAlert } from "../../redux/Slices/AlertToggleState";
import { useDispatch } from "react-redux";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { forgetPasswordUsingEmailApi, resetPasswordUsingEmailApi } from "../../Utils/services/apis/CommonApi";
import { passwordMatcherValidation } from "../../Utils/services/FormValidation/CommonValidation";
import ClinicCareLogo from "../../components/Common/ClinicCareLogo";

const OtpAndPasswordChange = () => {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [reEnterPasswordVisible, setReEnterPasswordVisible] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [otp, setOtp] = useState(new Array(6).fill(""));
  const [step, setStep] = useState(1); // 1 = enter OTP, 2 = enter new password

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const email = getSessionStorage("email");
  const inputRefs = useRef([]);

  const {
    handleSubmit,
    register,
    formState: { errors },
  } = useForm({ resolver: yupResolver(passwordMatcherValidation) });

  useEffect(() => {
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, []);

  useEffect(() => {
    if (Object.keys(errors).length > 0) {
      const firstError = Object.values(errors)[0]?.message;
      if (firstError) {
        dispatch(showAlert({ message: firstError, type: "warning" }));
      }
    }
  }, [errors, dispatch]);

  useEffect(() => {
    let timer;
    if (cooldown > 0) {
      timer = setInterval(() => {
        setCooldown((prev) => prev - 1);
      }, 1000);
    }
    return () => {
      clearInterval(timer);
    };
  }, [cooldown]);

  const handleOtpChange = (e, index) => {
    const value = e.target.value;
    const digit = value.replace(/\D/g, "").slice(-1);

    const newOtp = [...otp];
    newOtp[index] = digit;
    setOtp(newOtp);

    if (digit !== "" && index < otp.length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace") {
      if (!otp[index] && index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < otp.length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text");
    const digits = pastedData.replace(/\D/g, "").slice(0, 6).split("");

    if (digits.length === 0) return;

    const newOtp = [...otp];
    digits.forEach((digit, i) => {
      newOtp[i] = digit;
    });
    setOtp(newOtp);

    const nextFocusIndex = Math.min(digits.length, 5);
    inputRefs.current[nextFocusIndex]?.focus();
  };

  const handleContinueToPassword = () => {
    const isOtpValid = otp.every((digit) => digit !== "") && otp.length === 6;
    if (!isOtpValid) {
      dispatch(showAlert({ message: "Please enter the complete 6-digit OTP code first", type: "warning" }));
      return;
    }
    setStep(2);
  };

  const onSubmit = async (formData) => {
    const isOtpValid = otp.every((digit) => digit !== "") && otp.length === 6;

    if (!isOtpValid) {
      setStep(1);
      dispatch(showAlert({ message: "Please enter the 6-digit OTP code", type: "warning" }));
      return;
    }

    if (!email) {
      dispatch(showAlert({ message: "Session expired. Please request OTP again.", type: "warning" }));
      navigate("/auth/forgetpassword");
      return;
    }

    const body = {
      email,
      otp: otp.join(""),
      password: formData.password,
    };

    dispatch(showLoader());
    try {
      const res = await resetPasswordUsingEmailApi(body);
      dispatch(showAlert({ message: res.message || "Password updated successfully!", type: "success" }));
      setTimeout(() => {
        navigate("/auth/login");
      }, 1500);
    } catch (error) {
      console.error(error);
      const errMsg = error?.response?.data?.message || "Failed to reset password. Check OTP code.";
      if (/otp/i.test(errMsg)) {
        setStep(1);
      }
      dispatch(
        showAlert({
          message: errMsg,
          type: "failed",
        })
      );
    } finally {
      dispatch(hideLoader());
    }
  };

  const resendOtp = async () => {
    if (cooldown > 0) return;
    if (!email) {
      dispatch(showAlert({ message: "Session expired. Please try again.", type: "warning" }));
      navigate("/auth/forgetpassword");
      return;
    }

    dispatch(showLoader());
    try {
      const res = await forgetPasswordUsingEmailApi({ email });
      dispatch(showAlert({ message: res.message || "New OTP sent to your email.", type: "success" }));
      setCooldown(60);
    } catch (error) {
      console.error(error);
      dispatch(showAlert({ message: error?.response?.data?.message || "Failed to resend OTP", type: "failed" }));
    } finally {
      dispatch(hideLoader());
    }
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs < 10 ? `0${secs}` : secs}`;
  };

  const maskedEmail = email
    ? email.replace(/^(.)(.*)(@.*)$/, (_, a, b, c) => a + "*".repeat(Math.max(b.length, 3)) + c)
    : "your registered email";

  return (
    <div className="min-h-screen flex flex-row lg:flex-col bg-slate-50 font-sans overflow-x-hidden">
      {/* Left Column (Desktop only) */}
      <div className="flex lg:hidden w-5/12 xl:w-[45%] bg-slate-900 text-white p-12 xl:p-10 flex-col justify-between relative overflow-hidden shrink-0">
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <Link to="/" className="inline-block bg-white/10 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/15">
            <img src="/logo.png" alt="ClinicCare" className="h-10 object-contain brightness-0 invert" />
          </Link>
        </div>

        <div className="relative z-10 space-y-6 my-auto max-w-md">
          <div className="inline-flex items-center gap-2 bg-blue-500/20 text-blue-300 px-3 py-1 rounded-full text-xs font-bold border border-blue-400/30">
            <HiOutlineSparkles className="text-blue-400" /> Password Security
          </div>

          <h2 className="text-3xl font-extrabold leading-snug tracking-tight text-white">
            Set Your New Password &amp; Restore Access.
          </h2>

          <p className="text-xs text-slate-400 leading-relaxed">
            Enter the 6-digit OTP received on your email along with your chosen password to restore secure account access.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-xs text-slate-400">
          <MdOutlineSecurity className="text-blue-400 text-base" />
          <span>256-Bit SSL Encrypted Account Portal</span>
        </div>
      </div>

      {/* Right Column */}
      <div className="flex-1 flex flex-col justify-between p-12 xl:p-10 lg:p-8 sm:p-5">
        <div className="flex items-center justify-between mb-6">
          <Link
            to="/auth/login"
            className="cc-btn-lift inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-blue-600 bg-white hover:bg-slate-100 px-3.5 py-2 min-h-[38px] rounded-xl border border-slate-200 shadow-xs"
          >
            <FaChevronLeft className="text-[10px]" /> Back to Sign In
          </Link>
        </div>

        <div data-enter className="max-w-md w-full mx-auto my-auto space-y-6">
          <div className="text-center space-y-2">
            <div className="hidden lg:flex justify-center mb-4">
              <ClinicCareLogo />
            </div>
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-2xl mx-auto border border-blue-100 shadow-xs mb-3">
              <MdLockReset />
            </div>

            <h1 className="text-3xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Reset Your Password
            </h1>
            <p className="text-sm sm:text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
              We&apos;ve sent an OTP code to <strong className="text-slate-800">{maskedEmail}</strong>.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="bg-white p-8 sm:p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-5">
            {/* Step Indicator */}
            <div className="flex items-center justify-center gap-2 text-xs font-semibold">
              <span
                className={`px-3 py-1 rounded-full border ${
                  step === 1
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-emerald-50 text-emerald-700 border-emerald-200"
                }`}
              >
                {step === 1 ? "1. Enter OTP" : "1. OTP Ready"}
              </span>
              <span className="w-6 h-px bg-slate-200" aria-hidden="true" />
              <span
                className={`px-3 py-1 rounded-full border ${
                  step === 2
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-slate-50 text-slate-400 border-slate-200"
                }`}
              >
                2. New Password
              </span>
            </div>

            {step === 1 ? (
              /* Step 1: OTP Entry Only */
              <div className="cc-panel-enter space-y-5">
                <div>
                  <label className="block text-center text-xs font-bold text-slate-700 mb-3 uppercase tracking-wider">
                    Enter 6-Digit Code
                  </label>

                  <div className="flex justify-center items-center gap-2.5 sm:gap-1.5" onPaste={handlePaste}>
                    {otp.map((digit, index) => (
                      <input
                        key={index}
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        pattern="\d*"
                        maxLength={1}
                        value={digit}
                        ref={(el) => (inputRefs.current[index] = el)}
                        onChange={(e) => handleOtpChange(e, index)}
                        onKeyDown={(e) => handleKeyDown(e, index)}
                        className="w-11 h-12 sm:w-10 sm:h-11 text-center text-lg font-bold bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-100 transition-[border-color,box-shadow,background-color] duration-150"
                      />
                    ))}
                  </div>

                  <div className="mt-3 text-center">
                    {cooldown === 0 ? (
                      <button
                        type="button"
                        onClick={resendOtp}
                        className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                      >
                        Didn&apos;t receive it? Resend Code
                      </button>
                    ) : (
                      <span className="text-xs text-slate-400">
                        Resend code in <strong className="text-slate-700">{formatTime(cooldown)}</strong>
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleContinueToPassword}
                  className="cc-btn-lift w-full min-h-[46px] bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-xl text-sm font-bold shadow-xs hover:shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Continue to New Password</span>
                  <FaArrowRight className="text-xs" />
                </button>
              </div>
            ) : (
              /* Step 2: Set New Password */
              <div className="cc-panel-enter space-y-4">
                <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                  <span className="text-slate-600">
                    OTP Code: <strong className="text-slate-900 tracking-widest">{otp.join("")}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="font-semibold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer shrink-0"
                  >
                    Change
                  </button>
                </div>

                {/* New Password */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    New Password <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs pointer-events-none" />
                    <input
                      type={passwordVisible ? "text" : "password"}
                      placeholder="Enter new password"
                      autoFocus
                      {...register("password")}
                      className="w-full min-h-[44px] pl-10 pr-11 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 font-medium placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 focus:bg-white transition-[border-color,box-shadow,background-color] duration-150"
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

                {/* Confirm Password */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Confirm New Password <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs pointer-events-none" />
                    <input
                      type={reEnterPasswordVisible ? "text" : "password"}
                      placeholder="Re-enter new password"
                      {...register("confirmPassword")}
                      className="w-full min-h-[44px] pl-10 pr-11 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 font-medium placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 focus:bg-white transition-[border-color,box-shadow,background-color] duration-150"
                    />
                    <button
                      type="button"
                      onClick={() => setReEnterPasswordVisible(!reEnterPasswordVisible)}
                      aria-label={reEnterPasswordVisible ? "Hide password" : "Show password"}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      {reEnterPasswordVisible ? <FaRegEyeSlash /> : <FaRegEye />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="cc-btn-lift w-full min-h-[46px] bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-xl text-sm font-bold shadow-xs hover:shadow-md flex items-center justify-center gap-2 cursor-pointer mt-2"
                >
                  <span>Save Password &amp; Login</span>
                  <FaArrowRight className="text-xs" />
                </button>
              </div>
            )}
          </form>
        </div>

        <div className="text-center text-xs text-slate-400 mt-8 sm:mt-6">
          &copy; {new Date().getFullYear()} ClinicCare. All rights reserved.
        </div>
      </div>
    </div>
  );
};

export default OtpAndPasswordChange;
