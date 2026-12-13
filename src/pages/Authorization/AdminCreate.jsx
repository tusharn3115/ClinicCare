import { useEffect, useState } from "react";
import loginRegister from "../../assets/loginRegister.png";
import { Link, useNavigate } from "react-router-dom";
import {
  FaRegEye,
  FaRegEyeSlash,
  FaChevronLeft,
  FaUser,
  FaEnvelope,
  FaPhoneAlt,
  FaLock,
  FaArrowRight,
} from "react-icons/fa";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { registerAdminValidation } from "../../Utils/services/FormValidation/AdminValidation";
import { showAlert } from "../../redux/Slices/AlertToggleState";
import { useDispatch } from "react-redux";
import { createAdminAccountApi } from "../../Utils/services/apis/AuthApis";
import { showLoader, hideLoader } from "../../redux/Slices/LoaderState";
import { setSessionStorage } from "../../Utils/SessionStorage";
import ClinicCareLogo from "../../components/Common/ClinicCareLogo";

const PERMISSIONS = ["all", "read", "write", "update", "create"];

const AdminCreate = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [selectedPermission, setSelectedPermission] = useState("");

  const {
    handleSubmit,
    register,
    formState: { errors },
  } = useForm({ resolver: yupResolver(registerAdminValidation) });

  useEffect(() => {
    if (Object.keys(errors).length > 0) {
      const firstError = Object.values(errors)[0]?.message;
      if (firstError) {
        dispatch(showAlert({ message: firstError, type: "warning" }));
      }
    }
  }, [errors, dispatch]);

  const handlePermissionChange = (perm) => {
    setSelectedPermission(perm);
  };

  const onSubmit = async (formData) => {
    const body = { ...formData, permission: selectedPermission };
    if (selectedPermission === "") {
      dispatch(showAlert({ message: "Please select permission of admin", type: "warning" }));
      return;
    }
    dispatch(showLoader());

    try {
      const res = await createAdminAccountApi(body);
      dispatch(showAlert({ message: res.message, type: "success" }));
      setSessionStorage("email", res.email);
      setTimeout(() => {
        navigate("/auth/otpverify");
      }, 1500);
    } catch (error) {
      dispatch(showAlert({ message: error?.response?.data?.message || "Failed to create admin.", type: "failed" }));
    } finally {
      dispatch(hideLoader());
    }
  };

  return (
    <div className="min-h-screen flex flex-row lg:flex-col bg-slate-50 font-sans overflow-x-hidden">
      {/* Left Column: Illustration Panel (Desktop only) */}
      <div className="flex lg:hidden w-5/12 xl:w-[45%] bg-blue-50/70 border-r border-slate-200/80 p-10 flex-col justify-between shrink-0">
        <div>
          <Link to="/" className="inline-block">
            <ClinicCareLogo showTagline={true} />
          </Link>
        </div>

        <div className="my-auto flex flex-col items-center text-center gap-6">
          <img
            src={loginRegister}
            alt="Admin Registration"
            className="w-full max-w-sm object-contain rounded-2xl"
          />
          <div className="max-w-sm">
            <h2 className="text-2xl font-bold text-slate-900 mb-2">
              Admin Account Setup
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Register an administrator account with role-based permissions to manage clinics, doctors, and platform operations.
            </p>
          </div>
        </div>

        <p className="text-xs text-slate-400">
          &copy; {new Date().getFullYear()} ClinicCare. All rights reserved.
        </p>
      </div>

      {/* Right Column: Form */}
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
              Create Admin
            </h1>
            <p className="text-sm sm:text-xs text-slate-500 mt-1.5">
              Complete the details below and choose an access permission level.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Full Name */}
            <div>
              <label htmlFor="name" className="block text-xs font-bold text-slate-700 mb-1.5">
                Full Name <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <FaUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs pointer-events-none" />
                <input
                  type="text"
                  id="name"
                  placeholder="Enter full name"
                  autoComplete="name"
                  autoFocus
                  {...register("name")}
                  className="w-full min-h-[44px] pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 font-medium placeholder-slate-400 focus:bg-white focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-[border-color,box-shadow,background-color] duration-150"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-xs font-bold text-slate-700 mb-1.5">
                Email Address <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <FaEnvelope className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs pointer-events-none" />
                <input
                  type="email"
                  id="email"
                  placeholder="admin@example.com"
                  autoComplete="email"
                  {...register("email")}
                  className="w-full min-h-[44px] pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 font-medium placeholder-slate-400 focus:bg-white focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-[border-color,box-shadow,background-color] duration-150"
                />
              </div>
            </div>

            {/* Mobile Number */}
            <div>
              <label htmlFor="number" className="block text-xs font-bold text-slate-700 mb-1.5">
                Mobile Number <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <FaPhoneAlt className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs pointer-events-none" />
                <input
                  type="tel"
                  id="number"
                  placeholder="Enter mobile number"
                  autoComplete="tel"
                  {...register("mobile")}
                  className="w-full min-h-[44px] pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 font-medium placeholder-slate-400 focus:bg-white focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-[border-color,box-shadow,background-color] duration-150"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-xs font-bold text-slate-700 mb-1.5">
                Password <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs pointer-events-none" />
                <input
                  type={passwordVisible ? "text" : "password"}
                  id="password"
                  placeholder="Create a password"
                  autoComplete="new-password"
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

            {/* Single-select Permissions */}
            <div>
              <span className="block text-xs font-bold text-slate-700 mb-2">
                Permissions <span className="text-rose-500">*</span>
              </span>
              <div className="flex flex-wrap gap-2">
                {PERMISSIONS.map((perm) => {
                  const isActive = selectedPermission === perm;
                  return (
                    <button
                      key={perm}
                      type="button"
                      onClick={() => handlePermissionChange(perm)}
                      className={`cc-icon-badge px-3.5 py-2 min-h-[36px] rounded-xl text-xs font-semibold capitalize border cursor-pointer ${
                        isActive
                          ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-blue-50 hover:border-blue-200"
                      }`}
                    >
                      {perm}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              className="cc-btn-lift w-full min-h-[46px] bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-xl text-sm font-bold shadow-xs hover:shadow-md flex items-center justify-center gap-2 cursor-pointer mt-2"
            >
              <span>Create Admin Account</span>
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

export default AdminCreate;
