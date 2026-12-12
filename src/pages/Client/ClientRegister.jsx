import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaUser,
  FaEnvelope,
  FaPhoneAlt,
  FaCalendarAlt,
  FaTint,
  FaMapMarkerAlt,
  FaCity,
  FaGlobeAmericas,
  FaLock,
  FaRegEye,
  FaRegEyeSlash,
  FaCloudUploadAlt,
  FaTrashAlt,
  FaArrowRight,
  FaChevronLeft,
  FaShieldAlt,
} from "react-icons/fa";
import { MdVerified, MdOutlineSecurity } from "react-icons/md";
import { HiOutlineSparkles } from "react-icons/hi2";
import { useDispatch } from "react-redux";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { userRegisterValidationSchema } from "../../Utils/services/FormValidation/UserValidation";
import { showAlert } from "../../redux/Slices/AlertToggleState";
import { hideLoader, showLoader } from "../../redux/Slices/LoaderState";
import { createUserAccountApi } from "../../Utils/services/apis/User/authApi";
import pincodeDirectory from "india-pincode-lookup";
import ClinicCareLogo from "../../components/Common/ClinicCareLogo";

const ClientRegister = () => {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [profileImage, setProfileImage] = useState(null);
  const [profileImagePreview, setProfileImagePreview] = useState(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    handleSubmit,
    register,
    setValue,
    watch,
    formState: { errors },
  } = useForm({ resolver: yupResolver(userRegisterValidationSchema) });

  const selectedGender = watch("gender");

  useEffect(() => {
    if (Object.keys(errors).length > 0) {
      const firstError = Object.values(errors)[0]?.message;
      if (firstError) {
        dispatch(showAlert({ message: firstError, type: "warning" }));
      }
    }
  }, [errors, dispatch]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith("image/")) {
      setProfileImage(file);
      setProfileImagePreview(URL.createObjectURL(file));
    } else {
      dispatch(showAlert({ message: "Please select an image file (PNG, JPG, WebP)", type: "warning" }));
    }
  };

  const removeImage = () => {
    setProfileImage(null);
    setProfileImagePreview(null);
    const inputEl = document.getElementById("profileImage");
    if (inputEl) inputEl.value = "";
  };

  const handlePinCodeChange = (e) => {
    const pincode = e.target.value;
    if (pincode.length === 6) {
      const pincodeData = pincodeDirectory.lookup(pincode);
      if (pincodeData && pincodeData.length > 0) {
        setValue("city", pincodeData[0].districtName || pincodeData[0].taluk);
        setValue("state", pincodeData[0].stateName);
        setValue("country", "India");
      } else {
        dispatch(showAlert({ message: "Invalid Pincode", type: "warning" }));
      }
    }
  };

  const onSubmit = async (formData) => {
    let formattedDob = formData.dob;
    if (formData.dob) {
      const dob = new Date(formData.dob);
      formattedDob =
        dob.getFullYear() +
        "-" +
        String(dob.getMonth() + 1).padStart(2, "0") +
        "-" +
        String(dob.getDate()).padStart(2, "0");
    }

    const body = { ...formData, dob: formattedDob };

    if (!profileImage) {
      dispatch(showAlert({ message: "Please upload your profile photo to complete registration.", type: "warning" }));
      return;
    }

    dispatch(showLoader());

    const formDataToSend = new FormData();
    Object.entries(body).forEach(([key, value]) => {
      formDataToSend.append(key, value);
    });
    formDataToSend.append("profileImage", profileImage);

    try {
      const res = await createUserAccountApi(formDataToSend);
      dispatch(showAlert({ message: res?.message || "Account created successfully!", type: "success" }));
      setTimeout(() => {
        navigate("/auth/login");
      }, 1800);
    } catch (error) {
      console.error(error);
      dispatch(
        showAlert({
          message: error?.response?.data?.message || "Failed to create account. Please try again.",
          type: "failed",
        })
      );
    } finally {
      dispatch(hideLoader());
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 font-sans">
      {/* Left Column: Brand & Benefits Panel */}
      <div className="hidden lg:flex lg:w-4/12 bg-slate-900 text-white p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <Link to="/" className="inline-block bg-white/10 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/15">
            <img src="/logo.png" alt="ClinicCare" className="h-10 object-contain brightness-0 invert" />
          </Link>
        </div>

        <div className="relative z-10 space-y-6 my-auto max-w-sm">
          <div className="inline-flex items-center gap-2 bg-blue-500/20 text-blue-300 px-3 py-1 rounded-full text-xs font-bold border border-blue-400/30">
            <HiOutlineSparkles className="text-blue-400" /> Patient Registration
          </div>

          <h2 className="text-3xl font-extrabold leading-snug tracking-tight text-white">
            Join Thousands of Patients across Tricity.
          </h2>

          <div className="space-y-3 text-xs text-slate-300">
            <div className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center text-[10px] font-bold mt-0.5">✓</span>
              <span>Direct access to Top Doctors &amp; NABH Certified Clinics.</span>
            </div>
            <div className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center text-[10px] font-bold mt-0.5">✓</span>
              <span>Instant slot booking with live doctor schedule confirmation.</span>
            </div>
            <div className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center text-[10px] font-bold mt-0.5">✓</span>
              <span>Download official prescription slips and digital treatment reports.</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-xs text-slate-400">
          <MdOutlineSecurity className="text-blue-400 text-base" />
          <span>NABH Accredited &amp; Confidential Patient Records</span>
        </div>
      </div>

      {/* Right Column: Registration Form */}
      <div className="flex-1 flex flex-col justify-between p-6 sm:p-10 lg:p-14 overflow-y-auto">
        <div className="flex items-center justify-between mb-8">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-blue-600 bg-white hover:bg-slate-100 px-3.5 py-2 rounded-xl border border-slate-200 shadow-xs transition-colors"
          >
            <FaChevronLeft className="text-[10px]" /> Home
          </Link>

          <span className="text-xs text-slate-500">
            Already have an account?{" "}
            <Link to="/auth/login" className="font-bold text-blue-600 hover:text-blue-700 underline">
              Sign In
            </Link>
          </span>
        </div>

        <div className="max-w-2xl w-full mx-auto my-auto space-y-6">
          <div>
            <div className="lg:hidden mb-4">
              <ClinicCareLogo />
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
              Create Your Patient Account
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Please enter your valid medical and contact details to get started.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 bg-white p-6 md:p-8 rounded-3xl border border-slate-200/80 shadow-sm">
            {/* Row 1: Full Name & Email */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="name" className="block text-xs font-bold text-slate-700 mb-1.5">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <FaUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
                  <input
                    type="text"
                    id="name"
                    autoFocus
                    placeholder="e.g. Aman Verma"
                    {...register("name")}
                    className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-medium placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
                  />
                </div>
              </div>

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
                    {...register("email")}
                    className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-medium placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Row 2: Mobile & DOB */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="mobile" className="block text-xs font-bold text-slate-700 mb-1.5">
                  Mobile Number <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <FaPhoneAlt className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
                  <input
                    type="tel"
                    id="mobile"
                    placeholder="9876543210"
                    {...register("mobile")}
                    className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-medium placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="dob" className="block text-xs font-bold text-slate-700 mb-1.5">
                  Date of Birth <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <FaCalendarAlt className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
                  <input
                    type="date"
                    id="dob"
                    max={new Date().toISOString().split("T")[0]}
                    {...register("dob")}
                    className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-medium focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Row 3: Gender & Blood Group */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Gender <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {["male", "female", "other"].map((gen) => (
                    <label
                      key={gen}
                      className={`text-center py-2 px-2 rounded-xl text-xs font-bold capitalize cursor-pointer border transition-all ${
                        selectedGender === gen
                          ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                          : "bg-slate-50 text-slate-700 hover:bg-slate-100 border-slate-200"
                      }`}
                    >
                      <input
                        type="radio"
                        value={gen}
                        {...register("gender")}
                        className="hidden"
                      />
                      {gen}
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="bloodGroup" className="block text-xs font-bold text-slate-700 mb-1.5">
                  Blood Group <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <FaTint className="absolute left-3.5 top-1/2 -translate-y-1/2 text-rose-500 text-xs" />
                  <select
                    id="bloodGroup"
                    {...register("bloodGroup")}
                    className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-medium focus:outline-none focus:border-blue-500 focus:bg-white transition-colors cursor-pointer"
                  >
                    <option value="">Select Blood Group</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Row 4: Pincode, City, State */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label htmlFor="pincode" className="block text-xs font-bold text-slate-700 mb-1.5">
                  Postal Pincode <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <FaMapMarkerAlt className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
                  <input
                    type="number"
                    id="pincode"
                    placeholder="160017"
                    {...register("pincode")}
                    onChange={handlePinCodeChange}
                    className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-medium placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="city" className="block text-xs font-bold text-slate-700 mb-1.5">
                  City
                </label>
                <input
                  type="text"
                  id="city"
                  placeholder="Chandigarh"
                  {...register("city")}
                  readOnly
                  className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs text-slate-900 font-medium focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="state" className="block text-xs font-bold text-slate-700 mb-1.5">
                  State
                </label>
                <input
                  type="text"
                  id="state"
                  placeholder="Chandigarh"
                  {...register("state")}
                  readOnly
                  className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs text-slate-900 font-medium focus:outline-none"
                />
              </div>
            </div>

            {/* Row 5: Full Address */}
            <div>
              <label htmlFor="address" className="block text-xs font-bold text-slate-700 mb-1.5">
                Residential Street Address <span className="text-rose-500">*</span>
              </label>
              <textarea
                id="address"
                rows="2"
                placeholder="House / Flat No., Sector / Area, Landmark"
                {...register("address")}
                className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-medium placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition-colors resize-none"
              />
            </div>

            {/* Row 6: Password & Avatar Upload */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="password" className="block text-xs font-bold text-slate-700 mb-1.5">
                  Password <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
                  <input
                    type={passwordVisible ? "text" : "password"}
                    id="password"
                    placeholder="Create strong password"
                    {...register("password")}
                    className="w-full pl-9 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-medium placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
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

              {/* Profile Image */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Profile Photo <span className="text-rose-500">*</span>
                </label>
                <div className="flex items-center gap-3">
                  <label
                    htmlFor="profileImage"
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 cursor-pointer transition-colors truncate"
                  >
                    <FaCloudUploadAlt className="text-blue-600 text-base flex-shrink-0" />
                    <span className="truncate">
                      {profileImage ? profileImage.name : "Select Photo"}
                    </span>
                  </label>
                  <input
                    type="file"
                    id="profileImage"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />

                  {profileImagePreview && (
                    <div className="relative flex-shrink-0">
                      <img
                        src={profileImagePreview}
                        alt="Preview"
                        className="w-10 h-10 rounded-xl object-cover border border-slate-200"
                      />
                      <button
                        type="button"
                        onClick={removeImage}
                        className="absolute -top-1.5 -right-1.5 bg-rose-500 text-white rounded-full p-1 text-[8px] hover:bg-rose-600"
                        title="Remove"
                      >
                        <FaTrashAlt />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white py-3.5 px-6 rounded-xl text-xs font-bold shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Create Patient Account</span>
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

export default ClientRegister;
