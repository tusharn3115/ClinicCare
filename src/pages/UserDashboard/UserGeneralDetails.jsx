import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useDispatch, useSelector } from "react-redux";
import {
  FaUser,
  FaEnvelope,
  FaPhoneAlt,
  FaCalendarAlt,
  FaTint,
  FaMapMarkerAlt,
  FaCity,
  FaGlobeAmericas,
  FaSave,
  FaShieldAlt,
} from "react-icons/fa";
import { MdOutlineMedicalInformation, MdOutlineHome } from "react-icons/md";
import { HiOutlineSparkles } from "react-icons/hi2";
import { userUpdateValidationSchema } from "../../Utils/services/FormValidation/UserValidation";
import { showAlert } from "../../redux/Slices/AlertToggleState";
import { hideLoader, showLoader } from "../../redux/Slices/LoaderState";
import { updateMeUserByIdApi } from "../../Utils/services/apis/User/UserPersonalApi";
import { fetchMyUserDetails } from "../../redux/Slices/GetMyActiveUserDetails";
import pincodeDirectory from "india-pincode-lookup";

const UserGeneralDetails = () => {
  const dispatch = useDispatch();
  const { getMyUserDetails } = useSelector((state) => state.getMyUserDetails);

  const {
    handleSubmit,
    register,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(userUpdateValidationSchema),
  });

  const selectedGender = watch("gender");

  useEffect(() => {
    if (Object.keys(errors).length > 0) {
      const firstError = Object.values(errors)[0]?.message;
      if (firstError) {
        dispatch(showAlert({ message: firstError, type: "warning" }));
      }
    }
  }, [errors, dispatch]);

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

    try {
      dispatch(showLoader());
      const res = await updateMeUserByIdApi(body);
      dispatch(
        showAlert({
          message: res?.message || "Profile details updated successfully",
          type: "success",
        })
      );
      dispatch(fetchMyUserDetails());
    } catch (error) {
      console.error(error);
      dispatch(
        showAlert({
          message: error?.response?.data?.message || "Failed to update profile",
          type: "failed",
        })
      );
    } finally {
      dispatch(hideLoader());
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "";
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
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
        dispatch(
          showAlert({
            message: "Pincode not recognized, please check or enter manually.",
            type: "warning",
          })
        );
      }
    }
  };

  useEffect(() => {
    if (getMyUserDetails) {
      setValue("name", getMyUserDetails.name || "");
      setValue("email", getMyUserDetails.email || "");
      setValue("mobile", getMyUserDetails.mobile || "");
      setValue("dob", formatDate(getMyUserDetails.dob));
      setValue("gender", getMyUserDetails.gender || "male");
      setValue("pincode", getMyUserDetails.pincode || "");
      setValue("city", getMyUserDetails.city || "");
      setValue("state", getMyUserDetails.state || "");
      setValue("country", getMyUserDetails.country || "India");
      setValue("bloodGroup", getMyUserDetails.bloodGroup || "");
      setValue("address", getMyUserDetails.address || "");
    }
  }, [getMyUserDetails, setValue]);

  return (
    <div className="p-8 lg:p-6 sm:p-4 max-w-5xl w-full mx-auto overflow-x-hidden">
      {/* Top Page Header */}
      <div className="mb-8 sm:mb-6">
        <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-bold border border-blue-100 mb-2.5">
          <HiOutlineSparkles className="text-blue-600" />
          <span>Patient Account Settings</span>
        </div>
        <h1 className="text-3xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Personal Profile &amp; Contact Details
        </h1>
        <p className="text-sm sm:text-xs text-slate-500 mt-1.5 leading-relaxed">
          Update your medical profile, contact information, and residential address.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 sm:space-y-5">
        {/* Section 1: Basic Personal & Medical Demographics */}
        <div
          data-enter
          className="bg-white rounded-2xl border border-slate-200/90 p-7 sm:p-4 shadow-xs space-y-6 sm:space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <MdOutlineMedicalInformation className="text-blue-600 text-lg shrink-0" />
              <span>Personal &amp; Medical Demographics</span>
            </h2>
            <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100">
              Private &amp; Secure
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-1 gap-5 sm:gap-4">
            {/* Full Name */}
            <div>
              <label htmlFor="name" className="block text-xs font-bold text-slate-700 mb-1.5">
                Full Legal Name <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <FaUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs pointer-events-none" />
                <input
                  type="text"
                  id="name"
                  {...register("name")}
                  placeholder="Enter your full name"
                  className="w-full min-h-[44px] pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 font-medium placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 focus:bg-white transition-[border-color,box-shadow,background-color] duration-150"
                />
              </div>
            </div>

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
                  {...register("email")}
                  placeholder="you@example.com"
                  className="w-full min-h-[44px] pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 font-medium placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 focus:bg-white transition-[border-color,box-shadow,background-color] duration-150"
                />
              </div>
            </div>

            {/* Mobile Number */}
            <div>
              <label htmlFor="mobile" className="block text-xs font-bold text-slate-700 mb-1.5">
                Mobile Number <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <FaPhoneAlt className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs pointer-events-none" />
                <input
                  type="tel"
                  id="mobile"
                  {...register("mobile")}
                  placeholder="Enter mobile number"
                  className="w-full min-h-[44px] pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 font-medium placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 focus:bg-white transition-[border-color,box-shadow,background-color] duration-150"
                />
              </div>
            </div>

            {/* Date of Birth */}
            <div>
              <label htmlFor="dob" className="block text-xs font-bold text-slate-700 mb-1.5">
                Date of Birth <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <FaCalendarAlt className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs pointer-events-none" />
                <input
                  type="date"
                  id="dob"
                  {...register("dob")}
                  className="w-full min-h-[44px] pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 font-medium focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 focus:bg-white transition-[border-color,box-shadow,background-color] duration-150"
                />
              </div>
            </div>

            {/* Gender Selector (Pills) */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Gender <span className="text-rose-500">*</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                {["male", "female", "other"].map((gen) => (
                  <label
                    key={gen}
                    className={`cc-icon-badge text-center py-2.5 px-3 min-h-[44px] flex items-center justify-center rounded-xl text-xs font-bold capitalize cursor-pointer border ${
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

            {/* Blood Group */}
            <div>
              <label htmlFor="bloodGroup" className="block text-xs font-bold text-slate-700 mb-1.5">
                Blood Group <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <FaTint className="absolute left-3.5 top-1/2 -translate-y-1/2 text-rose-500 text-xs pointer-events-none" />
                <select
                  id="bloodGroup"
                  {...register("bloodGroup")}
                  className="w-full min-h-[44px] pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 font-medium focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 focus:bg-white transition-[border-color,box-shadow,background-color] duration-150 cursor-pointer"
                >
                  <option value="">Select Blood Group</option>
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Residential Address & Location */}
        <div
          data-enter="2"
          className="bg-white rounded-2xl border border-slate-200/90 p-7 sm:p-4 shadow-xs space-y-6 sm:space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <MdOutlineHome className="text-blue-600 text-lg shrink-0" />
              <span>Residential Address &amp; Location</span>
            </h2>
            <span className="text-[11px] text-slate-400">
              Pincode auto-fills City and State
            </span>
          </div>

          <div className="grid grid-cols-3 md:grid-cols-1 gap-5 sm:gap-4">
            {/* Pincode */}
            <div>
              <label htmlFor="pincode" className="block text-xs font-bold text-slate-700 mb-1.5">
                Postal Pincode <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <FaMapMarkerAlt className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs pointer-events-none" />
                <input
                  type="text"
                  id="pincode"
                  {...register("pincode")}
                  onChange={handlePinCodeChange}
                  placeholder="Enter 6-digit pincode"
                  className="w-full min-h-[44px] pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 font-medium placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 focus:bg-white transition-[border-color,box-shadow,background-color] duration-150"
                />
              </div>
            </div>

            {/* City */}
            <div>
              <label htmlFor="city" className="block text-xs font-bold text-slate-700 mb-1.5">
                City / District
              </label>
              <div className="relative">
                <FaCity className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs pointer-events-none" />
                <input
                  type="text"
                  id="city"
                  {...register("city")}
                  placeholder="City"
                  className="w-full min-h-[44px] pl-10 pr-4 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-sm text-slate-900 font-medium focus:outline-none"
                />
              </div>
            </div>

            {/* State */}
            <div>
              <label htmlFor="state" className="block text-xs font-bold text-slate-700 mb-1.5">
                State / Province
              </label>
              <div className="relative">
                <FaGlobeAmericas className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs pointer-events-none" />
                <input
                  type="text"
                  id="state"
                  {...register("state")}
                  placeholder="State"
                  className="w-full min-h-[44px] pl-10 pr-4 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-sm text-slate-900 font-medium focus:outline-none"
                />
              </div>
            </div>

            {/* Full Street Address */}
            <div className="col-span-3 md:col-span-1">
              <label htmlFor="address" className="block text-xs font-bold text-slate-700 mb-1.5">
                Street Address &amp; House / Apartment No. <span className="text-rose-500">*</span>
              </label>
              <textarea
                id="address"
                {...register("address")}
                rows="3"
                placeholder="House / Flat No., Street, Landmark"
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 font-medium placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 focus:bg-white transition-[border-color,box-shadow,background-color] duration-150 resize-none"
              />
            </div>
          </div>
        </div>

        {/* Action Button Strip */}
        <div className="flex flex-row sm:flex-col items-center sm:items-stretch justify-between gap-4 pt-2">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <FaShieldAlt className="text-emerald-600 text-xs shrink-0" />
            <span>Changes update immediately across your medical profile.</span>
          </div>

          <button
            type="submit"
            className="cc-btn-lift inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-7 py-3 min-h-[46px] sm:w-full rounded-xl text-sm font-bold shadow-xs hover:shadow-md cursor-pointer shrink-0"
          >
            <FaSave className="text-xs" />
            <span>Save Profile Changes</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default UserGeneralDetails;