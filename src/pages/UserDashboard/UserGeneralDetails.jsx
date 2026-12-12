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
import { MdVerified, MdOutlineMedicalInformation, MdOutlineHome } from "react-icons/md";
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
    <div className="p-6 md:p-10 max-w-5xl">
      {/* Top Page Header */}
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-bold border border-blue-100 mb-2">
          <HiOutlineSparkles className="text-blue-600" /> Patient Account Settings
        </div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
          Personal Profile &amp; Contact Details
        </h1>
        <p className="text-xs md:text-sm text-slate-500 mt-1">
          Update your medical profile, emergency contact information, and delivery address.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Section 1: Basic Personal & Medical Demographics */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 md:p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <MdOutlineMedicalInformation className="text-blue-600 text-lg" /> Personal &amp; Medical Demographics
            </h2>
            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100">
              Confidential &amp; Encrypted
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Full Name */}
            <div>
              <label htmlFor="name" className="block text-xs font-bold text-slate-700 mb-1.5">
                Full Legal Name <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <FaUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
                <input
                  type="text"
                  id="name"
                  {...register("name")}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-medium placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
                />
              </div>
            </div>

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
                  {...register("email")}
                  placeholder="you@example.com"
                  className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-medium placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
                />
              </div>
            </div>

            {/* Mobile Number */}
            <div>
              <label htmlFor="mobile" className="block text-xs font-bold text-slate-700 mb-1.5">
                Mobile Number <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <FaPhoneAlt className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
                <input
                  type="tel"
                  id="mobile"
                  {...register("mobile")}
                  placeholder="e.g. 9876543210"
                  className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-medium placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
                />
              </div>
            </div>

            {/* Date of Birth */}
            <div>
              <label htmlFor="dob" className="block text-xs font-bold text-slate-700 mb-1.5">
                Date of Birth <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <FaCalendarAlt className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
                <input
                  type="date"
                  id="dob"
                  {...register("dob")}
                  className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-medium focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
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
                    className={`text-center py-2.5 px-3 rounded-xl text-xs font-bold capitalize cursor-pointer border transition-all ${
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
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 md:p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <MdOutlineHome className="text-blue-600 text-lg" /> Residential Address &amp; Location
            </h2>
            <span className="text-[10px] text-slate-400">
              Pincode auto-resolves City and State
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Pincode */}
            <div>
              <label htmlFor="pincode" className="block text-xs font-bold text-slate-700 mb-1.5">
                Postal Pincode <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <FaMapMarkerAlt className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
                <input
                  type="text"
                  id="pincode"
                  {...register("pincode")}
                  onChange={handlePinCodeChange}
                  placeholder="e.g. 160017"
                  className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-medium placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
                />
              </div>
            </div>

            {/* City */}
            <div>
              <label htmlFor="city" className="block text-xs font-bold text-slate-700 mb-1.5">
                City / District
              </label>
              <div className="relative">
                <FaCity className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
                <input
                  type="text"
                  id="city"
                  {...register("city")}
                  placeholder="Chandigarh"
                  className="w-full pl-9 pr-4 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs text-slate-900 font-medium focus:outline-none"
                />
              </div>
            </div>

            {/* State */}
            <div>
              <label htmlFor="state" className="block text-xs font-bold text-slate-700 mb-1.5">
                State / Province
              </label>
              <div className="relative">
                <FaGlobeAmericas className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
                <input
                  type="text"
                  id="state"
                  {...register("state")}
                  placeholder="Chandigarh"
                  className="w-full pl-9 pr-4 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs text-slate-900 font-medium focus:outline-none"
                />
              </div>
            </div>

            {/* Full Street Address */}
            <div className="md:col-span-3">
              <label htmlFor="address" className="block text-xs font-bold text-slate-700 mb-1.5">
                Street Address &amp; House / Apartment No. <span className="text-rose-500">*</span>
              </label>
              <textarea
                id="address"
                {...register("address")}
                rows="3"
                placeholder="e.g. House No. 452, Sector 17-C, Near Main Market"
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-medium placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition-colors resize-none"
              />
            </div>
          </div>
        </div>

        {/* Action Button Strip */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <FaShieldAlt className="text-emerald-600 text-xs" />
            <span>Changes are updated in real-time across your medical records.</span>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-7 py-3 rounded-2xl text-xs font-bold shadow-sm hover:shadow-md transition-all cursor-pointer"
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