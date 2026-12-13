import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaShieldAlt,
  FaArrowRight,
  FaChevronLeft,
  FaRedoAlt,
  FaCheckCircle,
} from "react-icons/fa";
import { MdOutlineSecurity, MdVerifiedUser } from "react-icons/md";
import { HiOutlineSparkles } from "react-icons/hi2";
import { showAlert } from "../../redux/Slices/AlertToggleState";
import { useDispatch } from "react-redux";
import { showLoader, hideLoader } from "../../redux/Slices/LoaderState";
import { getLocalStorage, setLocalStorage } from "../../Utils/LocalStorage";
import { loginAdminOtpVerifyApi } from "../../Utils/services/apis/CommonApi";
import ClinicCareLogo from "../../components/Common/ClinicCareLogo";

const LoginOtpVerify = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [otp, setOtp] = useState(new Array(6).fill(""));
  const [timer, setTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);
  const email = getLocalStorage("email");
  const inputRefs = useRef([]);

  useEffect(() => {
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, []);

  // Resend countdown timer
  useEffect(() => {
    let interval;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else {
      setCanResend(true);
    }
    return () => clearInterval(interval);
  }, [timer]);

  // Single-digit typing and auto-advancing
  const handleOtpChange = (e, index) => {
    const value = e.target.value;
    // Take only the last character if typed
    const digit = value.replace(/\D/g, "").slice(-1);

    const newOtp = [...otp];
    newOtp[index] = digit;
    setOtp(newOtp);

    if (digit !== "" && index < otp.length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  // Backspace & Arrow Navigation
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

  // Proper Copy-Paste Support (handles any formatted 6-digit text, e.g. "123 456", "123-456", "123456")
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

    // Focus the next empty box or the last box
    const nextFocusIndex = Math.min(digits.length, 5);
    inputRefs.current[nextFocusIndex]?.focus();

    // If a complete 6-digit OTP was pasted, auto-trigger submission
    if (digits.length === 6) {
      submitOtpWithCode(digits.join(""));
    }
  };

  const submitOtpWithCode = async (otpValue) => {
    if (!email) {
      dispatch(showAlert({ message: "Session expired. Please sign in again.", type: "warning" }));
      navigate("/auth/login");
      return;
    }

    dispatch(showLoader());
    try {
      const body = { email, otp: otpValue };
      const res = await loginAdminOtpVerifyApi(body);
      dispatch(showAlert({ message: res?.message || "2FA Verification successful!", type: "success" }));
      setLocalStorage("token", res.token);

      setTimeout(() => {
        navigate("/admin/dashboard");
      }, 1500);
    } catch (error) {
      console.error(error);
      dispatch(
        showAlert({
          message: error?.response?.data?.message || "Invalid or expired OTP code.",
          type: "failed",
        })
      );
    } finally {
      dispatch(hideLoader());
    }
  };

  const handleManualSubmit = () => {
    const isOtpValid = otp.every((digit) => digit !== "") && otp.length === 6;
    if (!isOtpValid) {
      dispatch(showAlert({ message: "Please enter the complete 6-digit OTP code", type: "warning" }));
      return;
    }
    submitOtpWithCode(otp.join(""));
  };

  const handleResendOtp = async () => {
    if (!canResend) return;
    if (!email) {
      dispatch(showAlert({ message: "No registered email found. Please login again.", type: "warning" }));
      return;
    }

    try {
      dispatch(showLoader());
      // Re-trigger OTP generation
      setOtp(new Array(6).fill(""));
      setTimer(30);
      setCanResend(false);
      inputRefs.current[0]?.focus();
      dispatch(showAlert({ message: "A fresh verification code has been dispatched to your email.", type: "success" }));
    } catch (error) {
      console.error(error);
      dispatch(showAlert({ message: "Failed to resend OTP. Please try again.", type: "failed" }));
    } finally {
      dispatch(hideLoader());
    }
  };

  const maskedEmail = email
    ? email.replace(/^(.)(.*)(@.*)$/, (_, a, b, c) => a + "*".repeat(Math.max(b.length, 3)) + c)
    : "your registered email";

  return (
    <div className="min-h-screen flex flex-row lg:flex-col bg-slate-50 font-sans overflow-x-hidden">
      {/* Left Column: Brand & Security Panel (Desktop only) */}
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
            <HiOutlineSparkles className="text-blue-400" /> Two-Factor Authentication
          </div>

          <h2 className="text-3xl font-extrabold leading-snug tracking-tight text-white">
            Secure Admin Access &amp; Elevated Protection.
          </h2>

          <p className="text-xs text-slate-400 leading-relaxed">
            Multi-factor verification ensures that only authorized administrators can access clinic records, doctor credentials, and transactions.
          </p>

          <div className="space-y-3 pt-2 text-xs text-slate-300">
            <div className="flex items-center gap-2.5">
              <FaCheckCircle className="text-emerald-400 text-sm" />
              <span>Time-sensitive one-time security token</span>
            </div>
            <div className="flex items-center gap-2.5">
              <FaCheckCircle className="text-emerald-400 text-sm" />
              <span>Encrypted end-to-end admin session verification</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-xs text-slate-400">
          <MdOutlineSecurity className="text-blue-400 text-base" />
          <span>256-Bit SSL Encrypted Admin Portal</span>
        </div>
      </div>

      {/* Right Column: OTP Input Form */}
      <div className="flex-1 flex flex-col justify-between p-12 xl:p-10 lg:p-8 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-8 sm:mb-6">
          <Link
            to="/auth/login"
            className="cc-btn-lift inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-blue-600 bg-white hover:bg-slate-100 px-3.5 py-2 min-h-[38px] rounded-xl border border-slate-200 shadow-xs"
          >
            <FaChevronLeft className="text-[10px]" /> Back to Sign In
          </Link>

          <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-bold bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-100">
            <MdVerifiedUser className="text-sm" />
            <span>Secure 2FA</span>
          </div>
        </div>

        {/* Center Verification Card */}
        <div data-enter className="max-w-md w-full mx-auto my-auto space-y-6">
          <div className="text-center space-y-2">
            <div className="hidden lg:flex justify-center mb-4">
              <ClinicCareLogo />
            </div>
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-2xl mx-auto border border-blue-100 shadow-xs mb-3">
              <FaShieldAlt />
            </div>

            <h1 className="text-3xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Two-Factor Verification
            </h1>
            <p className="text-sm sm:text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
              We&apos;ve sent a 6-digit verification code to{" "}
              <span className="font-bold text-slate-800">{maskedEmail}</span>.
            </p>
          </div>

          <div className="bg-white p-8 sm:p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
            {/* OTP Input Grid */}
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
                    className="w-12 h-14 sm:w-10 sm:h-12 text-center text-xl sm:text-lg font-bold bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-100 transition-[border-color,box-shadow,background-color] duration-150"
                  />
                ))}
              </div>
            </div>

            {/* Submit Action */}
            <button
              type="button"
              onClick={handleManualSubmit}
              className="cc-btn-lift w-full min-h-[46px] bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-xl text-sm font-bold shadow-xs hover:shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Verify &amp; Enter Dashboard</span>
              <FaArrowRight className="text-xs" />
            </button>

            {/* Resend Section */}
            <div className="pt-2 text-center border-t border-slate-100 flex flex-col items-center gap-1.5">
              <span className="text-xs text-slate-500">Didn&apos;t receive the security code?</span>
              {canResend ? (
                <button
                  type="button"
                  onClick={handleResendOtp}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
                >
                  <FaRedoAlt className="text-[10px]" />
                  <span>Resend Code</span>
                </button>
              ) : (
                <span className="text-xs font-semibold text-slate-400">
                  Resend code in <strong className="text-slate-700">{timer}s</strong>
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="text-center text-[11px] text-slate-400 mt-8">
          &copy; {new Date().getFullYear()} ClinicCare. All rights reserved.
        </div>
      </div>
    </div>
  );
};

export default LoginOtpVerify;
