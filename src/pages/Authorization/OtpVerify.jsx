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
import { getSessionStorage, removeSessionStorage } from "../../Utils/SessionStorage";
import { showAlert } from "../../redux/Slices/AlertToggleState";
import { useDispatch } from "react-redux";
import { showLoader, hideLoader } from "../../redux/Slices/LoaderState";
import { otpAdminAccountVerifyApi, resendOtpAdminAccountApi } from "../../Utils/services/apis/AuthApis";
import ClinicCareLogo from "../../components/Common/ClinicCareLogo";

const OtpVerify = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [otp, setOtp] = useState(new Array(6).fill(""));
  const [cooldown, setCooldown] = useState(0);
  const email = getSessionStorage("email");
  const inputRefs = useRef([]);

  useEffect(() => {
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, []);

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

    if (digit && index < otp.length - 1) {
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

    if (digits.length === 6) {
      submitOtpWithCode(digits.join(""));
    }
  };

  const submitOtpWithCode = async (otpValue) => {
    if (otpValue.length !== 6) {
      dispatch(showAlert({ message: "Please enter a complete 6-digit OTP", type: "warning" }));
      return;
    }
    if (!email) {
      dispatch(showAlert({ message: "Registration session expired. Please register again.", type: "warning" }));
      navigate("/auth/register");
      return;
    }
    dispatch(showLoader());
    try {
      const body = { email, otp: otpValue };
      const res = await otpAdminAccountVerifyApi(body);
      dispatch(showAlert({ message: res?.message || "Account verified successfully!", type: "success" }));
      removeSessionStorage("email");
      setTimeout(() => {
        navigate("/auth/login");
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

  const submitOtp = () => {
    const isOtpValid = otp.every((digit) => digit !== "") && otp.length === 6;
    if (!isOtpValid) {
      dispatch(showAlert({ message: "Please enter a 6-digit OTP", type: "warning" }));
      return;
    }
    submitOtpWithCode(otp.join(""));
  };

  const resendOtp = async () => {
    if (cooldown > 0) return;
    if (!email) {
      dispatch(showAlert({ message: "Please retry registration again", type: "warning" }));
      return;
    }
    dispatch(showLoader());
    try {
      const res = await resendOtpAdminAccountApi({ email });
      dispatch(showAlert({ message: res?.message || "Verification code resent!", type: "success" }));
      setCooldown(60); // 60 seconds cooldown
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
            <HiOutlineSparkles className="text-blue-400" /> Account Activation
          </div>

          <h2 className="text-3xl font-extrabold leading-snug tracking-tight text-white">
            Verify Email &amp; Activate Your Account.
          </h2>

          <p className="text-xs text-slate-400 leading-relaxed">
            Enter the 6-digit confirmation code delivered to your registered email to complete your registration.
          </p>

          <div className="space-y-3 pt-2 text-xs text-slate-300">
            <div className="flex items-center gap-2.5">
              <FaCheckCircle className="text-emerald-400 text-sm" />
              <span>Instant activation without manual delays</span>
            </div>
            <div className="flex items-center gap-2.5">
              <FaCheckCircle className="text-emerald-400 text-sm" />
              <span>Direct access to doctor dashboard and clinic tools</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-xs text-slate-400">
          <MdOutlineSecurity className="text-blue-400 text-base" />
          <span>256-Bit SSL Encrypted Healthcare Network</span>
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

          <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-bold bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-100">
            <MdVerifiedUser className="text-sm" />
            <span>Email Verification</span>
          </div>
        </div>

        <div className="max-w-md w-full mx-auto my-auto space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-2xl mx-auto border border-blue-100 shadow-xs mb-3">
              <FaShieldAlt />
            </div>

            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
              Verify Your Account
            </h1>
            <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
              We&apos;ve sent a 6-digit confirmation code to{" "}
              <span className="font-bold text-slate-800">{maskedEmail}</span>. Paste or type your code below.
            </p>
          </div>

          <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-6">
            <div>
              <label className="block text-center text-xs font-bold text-slate-700 mb-3 uppercase tracking-wider">
                Enter 6-Digit Code
              </label>

              <div className="flex justify-center items-center gap-2 sm:gap-3" onPaste={handlePaste}>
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
                    className="w-11 h-13 sm:w-12 sm:h-14 text-center text-lg sm:text-xl font-bold bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100 transition-all duration-150 shadow-xs"
                  />
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={submitOtp}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3.5 px-6 rounded-xl text-xs font-bold shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Verify &amp; Activate Account</span>
              <FaArrowRight className="text-[10px]" />
            </button>

            <div className="pt-2 text-center border-t border-slate-100 flex flex-col items-center gap-1.5">
              <span className="text-xs text-slate-500">Didn&apos;t receive the code?</span>
              {cooldown === 0 ? (
                <button
                  type="button"
                  onClick={resendOtp}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
                >
                  <FaRedoAlt className="text-[10px]" />
                  <span>Resend Code</span>
                </button>
              ) : (
                <span className="text-xs font-semibold text-slate-400">
                  Resend code in <strong className="text-slate-700">{formatTime(cooldown)}</strong>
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

export default OtpVerify;
