import React, { useState } from "react";
import { FaCloudUploadAlt, FaCamera, FaSave, FaTrash } from "react-icons/fa";
import { MdVerified } from "react-icons/md";
import { HiOutlineSparkles } from "react-icons/hi2";
import { useDispatch, useSelector } from "react-redux";
import { hideLoader, showLoader } from "../../redux/Slices/LoaderState";
import { updateMeUserProfileByIdApi } from "../../Utils/services/apis/User/UserPersonalApi";
import { showAlert } from "../../redux/Slices/AlertToggleState";
import { fetchMyUserDetails } from "../../redux/Slices/GetMyActiveUserDetails";

const getInitials = (name = "") => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "PT";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const UserProfileChange = () => {
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const { getMyUserDetails } = useSelector((state) => state.getMyUserDetails);
  const dispatch = useDispatch();

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith("image/")) {
      setSelectedImage(file);
      setPreviewUrl(URL.createObjectURL(file));
    } else if (file) {
      dispatch(
        showAlert({
          message: "Please select a valid image file (JPEG, PNG, or WebP).",
          type: "failed",
        })
      );
    }
  };

  const updateUserProfilePhoto = async () => {
    if (!selectedImage) {
      dispatch(
        showAlert({
          message: "Please select a new profile photo to upload.",
          type: "failed",
        })
      );
      return;
    }

    const formData = new FormData();
    formData.append("profileImage", selectedImage);

    dispatch(showLoader());

    try {
      const res = await updateMeUserProfileByIdApi(formData);
      if (res?.success) {
        dispatch(fetchMyUserDetails());
        dispatch(
          showAlert({
            message: res.message || "Profile photo updated successfully!",
            type: "success",
          })
        );
        setSelectedImage(null);
      }
    } catch (error) {
      console.error(error);
      dispatch(
        showAlert({
          message: error?.response?.data?.message || "Failed to update profile image",
          type: "failed",
        })
      );
    } finally {
      dispatch(hideLoader());
    }
  };

  const activePhoto = previewUrl || getMyUserDetails?.profileUrl || "";

  return (
    <div className="p-8 lg:p-6 sm:p-4 max-w-4xl w-full mx-auto overflow-x-hidden">
      {/* Top Header */}
      <div className="mb-8 sm:mb-6">
        <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-bold border border-blue-100 mb-2.5">
          <HiOutlineSparkles className="text-blue-600" />
          <span>Patient Identity</span>
        </div>
        <h1 className="text-3xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Change Profile Picture
        </h1>
        <p className="text-sm sm:text-xs text-slate-500 mt-1.5">
          Upload a clear photo for easy identification at clinic appointments.
        </p>
      </div>

      <div
        data-enter
        className="bg-white rounded-2xl border border-slate-200/90 p-8 sm:p-5 shadow-xs"
      >
        <div className="flex flex-row md:flex-col items-center gap-10 md:gap-6">
          {/* Avatar Preview */}
          <div className="flex flex-col items-center shrink-0">
            <div className="relative">
              {activePhoto ? (
                <img
                  src={activePhoto}
                  alt="Profile Preview"
                  className="w-40 h-40 sm:w-32 sm:h-32 rounded-2xl object-cover border-4 border-slate-100 shadow-sm bg-slate-100"
                />
              ) : (
                <div className="w-40 h-40 sm:w-32 sm:h-32 rounded-2xl bg-blue-100 text-blue-600 font-bold text-4xl sm:text-3xl flex items-center justify-center border-4 border-slate-100 shadow-sm">
                  {getInitials(getMyUserDetails?.name)}
                </div>
              )}
              <span className="absolute -bottom-2 -right-2 bg-emerald-600 text-white p-2 rounded-xl text-xs border-2 border-white shadow-xs">
                <MdVerified />
              </span>
            </div>
            <span className="text-sm font-bold text-slate-800 mt-3 text-center">
              {getMyUserDetails?.name || "Patient Account"}
            </span>
            <span className="text-xs text-slate-400">
              {previewUrl ? "New Preview" : "Current Photo"}
            </span>
          </div>

          {/* Upload Dropzone */}
          <div className="flex-1 w-full space-y-4">
            <label
              htmlFor="imageUpload"
              className="flex flex-col items-center justify-center p-8 sm:p-6 border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-2xl bg-slate-50 hover:bg-blue-50/30 transition-[border-color,background-color] duration-150 cursor-pointer text-center group"
            >
              <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-blue-600 text-xl shadow-xs mb-3">
                <FaCloudUploadAlt />
              </div>
              <span className="text-sm sm:text-xs font-bold text-slate-800 group-hover:text-blue-600 transition-colors">
                Click to browse an image file
              </span>
              <span className="text-xs text-slate-400 mt-1">
                Supports JPG, PNG, and WebP
              </span>
              <input
                type="file"
                id="imageUpload"
                className="hidden"
                accept="image/*"
                onChange={handleImageUpload}
              />
            </label>

            {selectedImage && (
              <div className="flex items-center justify-between gap-2 p-3 bg-blue-50 border border-blue-100 rounded-xl text-xs">
                <div className="flex items-center gap-2 text-blue-800 font-semibold min-w-0">
                  <FaCamera className="text-blue-600 shrink-0" />
                  <span className="truncate">{selectedImage.name}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedImage(null);
                    setPreviewUrl(null);
                  }}
                  className="text-rose-600 hover:text-rose-700 p-1.5 shrink-0 cursor-pointer"
                  title="Remove selected image"
                  aria-label="Remove selected image"
                >
                  <FaTrash />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={updateUserProfilePhoto}
              disabled={!selectedImage}
              className={`cc-btn-lift w-full min-h-[46px] py-3 px-6 rounded-xl text-sm font-bold shadow-xs flex items-center justify-center gap-2 ${
                selectedImage
                  ? "bg-blue-600 hover:bg-blue-700 text-white cursor-pointer hover:shadow-md"
                  : "bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200"
              }`}
            >
              <FaSave className="text-xs" />
              <span>Save &amp; Update Profile Photo</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfileChange;
