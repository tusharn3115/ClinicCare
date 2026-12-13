import React, { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import {
  FaLock,
  FaKey,
  FaShieldAlt,
  FaRegEye,
  FaRegEyeSlash,
  FaCheckCircle,
} from "react-icons/fa";
import { MdSecurity } from "react-icons/md";
import { HiOutlineSparkles } from "react-icons/hi2";
import { showAlert } from "../../redux/Slices/AlertToggleState";
import { hideLoader, showLoader } from "../../redux/Slices/LoaderState";
import { changeUserActivePasswordApi } from "../../Utils/services/apis/User/UserPersonalApi";
import { passwordChangeValidationSchema } from "../../Utils/services/FormValidation/UserValidation";

const UserChangePassword = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [passwordVisible, setPasswordVisible] = useState({
    oldPassword: false,
    newPassword: false,
    confirmPassword: false,
  });

  const {
    handleSubmit,
    register,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(passwordChangeValidationSchema),
  });

  useEffect(() => {
    if (Object.keys(errors).length > 0) {
      const firstError = Object.values(errors)[0]?.message;
      if (firstError) {
        dispatch(showAlert({ message: firstError, type: "warning" }));
      }
    }
  }, [errors, dispatch]);

  const onSubmit = async (formData) => {
    const { confirmPassword, ...body } = formData;
    dispatch(showLoader());

    try {
      const res = await changeUserActivePasswordApi(body);
      if (res?.success) {
        dispatch(
          showAlert({
            message: res.message || "Password updated successfully!",
            type: "success",
          })
        );
        navigate("/user/user-general-details");
      }
    } catch (error) {
      console.error(error);
      dispatch(
        showAlert({
          message: error?.response?.data?.message || "Failed to update password",
          type: "failed",
        })
      );
    } finally {
      dispatch(hideLoader());
    }
  };

  const togglePasswordVisibility = (field) => {
    setPasswordVisible((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  return (
    <div className="p-8 lg:p-6 sm:p-4 max-w-5xl w-full mx-auto overflow-x-hidden">
      {/* Top Header */}
      <div className="mb-8 sm:mb-6">
        <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-bold border border-blue-100 mb-2.5">
          <HiOutlineSparkles className="text-blue-600" />
          <span>Account Security</span>
        </div>
        <h1 className="text-3xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Change Account Password
        </h1>
        <p className="text-sm sm:text-xs text-slate-500 mt-1.5">
          Keep your patient account secure by choosing a strong, unique password.
        </p>
      </div>

      <div className="grid grid-cols-12 lg:grid-cols-1 gap-6 items-start">
        {/* Password Form Card */}
        <div
          data-enter
          className="col-span-7 lg:col-span-1 bg-white rounded-2xl border border-slate-200/90 p-7 sm:p-4 shadow-xs space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <MdSecurity className="text-blue-600 text-lg" />
              <span>Update Password</span>
            </h2>
            <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100">
              Encrypted
            </span>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Current Password */}
            <div>
              <label htmlFor="currentPassword" className="block text-xs font-bold text-slate-700 mb-1.5">
                Current Password <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs pointer-events-none" />
                <input
                  type={passwordVisible.oldPassword ? "text" : "password"}
                  id="currentPassword"
                  autoFocus
                  placeholder="Enter current password"
                  {...register("oldPassword")}
                  className="w-full min-h-[44px] pl-10 pr-11 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 font-medium placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 focus:bg-white transition-[border-color,box-shadow,background-color] duration-150"
                />
                <button
                  type="button"
                  onClick={() => togglePasswordVisibility("oldPassword")}
                  aria-label={passwordVisible.oldPassword ? "Hide current password" : "Show current password"}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {passwordVisible.oldPassword ? <FaRegEyeSlash /> : <FaRegEye />}
                </button>
              </div>
            </div>

            {/* New Password */}
            <div>
              <label htmlFor="newPassword" className="block text-xs font-bold text-slate-700 mb-1.5">
                New Password <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <FaKey className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs pointer-events-none" />
                <input
                  type={passwordVisible.newPassword ? "text" : "password"}
                  id="newPassword"
                  placeholder="Enter new strong password"
                  {...register("newPassword")}
                  className="w-full min-h-[44px] pl-10 pr-11 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 font-medium placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 focus:bg-white transition-[border-color,box-shadow,background-color] duration-150"
                />
                <button
                  type="button"
                  onClick={() => togglePasswordVisibility("newPassword")}
                  aria-label={passwordVisible.newPassword ? "Hide new password" : "Show new password"}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {passwordVisible.newPassword ? <FaRegEyeSlash /> : <FaRegEye />}
                </button>
              </div>
            </div>

            {/* Confirm New Password */}
            <div>
              <label htmlFor="confirmPassword" className="block text-xs font-bold text-slate-700 mb-1.5">
                Confirm New Password <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <FaKey className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs pointer-events-none" />
                <input
                  type={passwordVisible.confirmPassword ? "text" : "password"}
                  id="confirmPassword"
                  placeholder="Re-enter new password"
                  {...register("confirmPassword")}
                  className="w-full min-h-[44px] pl-10 pr-11 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 font-medium placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 focus:bg-white transition-[border-color,box-shadow,background-color] duration-150"
                />
                <button
                  type="button"
                  onClick={() => togglePasswordVisibility("confirmPassword")}
                  aria-label={passwordVisible.confirmPassword ? "Hide confirm password" : "Show confirm password"}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {passwordVisible.confirmPassword ? <FaRegEyeSlash /> : <FaRegEye />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="cc-btn-lift w-full min-h-[46px] mt-2 bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-xl text-sm font-bold shadow-xs hover:shadow-md cursor-pointer"
            >
              Update &amp; Save Password
            </button>
          </form>
        </div>

        {/* Security Guidelines Box */}
        <div
          data-enter="2"
          className="col-span-5 lg:col-span-1 bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-4 space-y-4"
        >
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <FaShieldAlt className="text-blue-600" />
            <span>Password Guidelines</span>
          </h3>

          <ul className="space-y-3 text-xs text-slate-600">
            <li className="flex items-start gap-2.5">
              <FaCheckCircle className="text-emerald-600 text-xs shrink-0 mt-0.5" />
              <span>Use at least 8 characters with a mix of letters and numbers.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <FaCheckCircle className="text-emerald-600 text-xs shrink-0 mt-0.5" />
              <span>Include at least one special character (e.g., @, #, $, !).</span>
            </li>
            <li className="flex items-start gap-2.5">
              <FaCheckCircle className="text-emerald-600 text-xs shrink-0 mt-0.5" />
              <span>Avoid reusing passwords or personal birth dates.</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default UserChangePassword;
