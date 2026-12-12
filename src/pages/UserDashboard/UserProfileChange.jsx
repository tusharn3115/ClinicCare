import React, { useState } from "react";
import { FaCloudUploadAlt, FaCamera, FaUserCircle, FaSave, FaTrash } from "react-icons/fa";
import { MdVerified, MdPhotoSizeSelectActual } from "react-icons/md";
import { HiOutlineSparkles } from "react-icons/hi2";
import { useDispatch, useSelector } from "react-redux";
import { hideLoader, showLoader } from "../../redux/Slices/LoaderState";
import { updateMeUserProfileByIdApi } from "../../Utils/services/apis/User/UserPersonalApi";
import { showAlert } from "../../redux/Slices/AlertToggleState";
import { fetchMyUserDetails } from "../../redux/Slices/GetMyActiveUserDetails";

const UserProfileChange = () => {
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const { getMyUserDetails } = useSelector((state) => state.getMyUserDetails);
  const dispatch = useDispatch();

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith("image/")) {
      setSelectedImage(file);
      setPreviewUrl(URL.createObjectURL(file));
    } else {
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

  const currentAvatar =
    previewUrl ||
    getMyUserDetails?.profileUrl ||
    "https://images.pexels.com/photos/8376277/pexels-photo-8376277.jpeg?auto=compress&cs=tinysrgb&w=300";

  return (
    <div className="p-6 md:p-10 max-w-4xl">
      {/* Top Header */}
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-bold border border-blue-100 mb-2">
          <HiOutlineSparkles className="text-blue-600" /> Patient Identity &amp; Avatar
        </div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
          Change Profile Picture
        </h1>
        <p className="text-xs md:text-sm text-slate-500 mt-1">
          Upload a clear photo for easy identification at clinical consultation counters.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/80 p-8 shadow-sm">
        <div className="flex flex-col md:flex-row items-center gap-10">
          {/* Avatar Preview */}
          <div className="flex flex-col items-center flex-shrink-0">
            <div className="relative">
              <img
                src={currentAvatar}
                alt="Profile Preview"
                className="w-40 h-40 rounded-3xl object-cover border-4 border-slate-100 shadow-md"
              />
              <span className="absolute -bottom-2 -right-2 bg-emerald-500 text-white p-2 rounded-xl text-xs border-2 border-white shadow-xs">
                <MdVerified />
              </span>
            </div>
            <span className="text-xs font-bold text-slate-700 mt-3">
              {getMyUserDetails?.name || "Patient Avatar"}
            </span>
            <span className="text-[10px] text-slate-400">Current Photo</span>
          </div>

          {/* Upload Dropzone */}
          <div className="flex-1 w-full space-y-4">
            <label
              htmlFor="imageUpload"
              className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-3xl bg-slate-50 hover:bg-blue-50/30 transition-all cursor-pointer text-center group"
            >
              <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-blue-600 text-xl shadow-xs group-hover:scale-110 transition-transform mb-3">
                <FaCloudUploadAlt />
              </div>
              <span className="text-xs font-bold text-slate-800 group-hover:text-blue-600 transition-colors">
                Click to browse or drop an image file
              </span>
              <span className="text-[11px] text-slate-400 mt-1">
                Supports JPG, PNG, and WebP (Max 5MB)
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
              <div className="flex items-center justify-between p-3 bg-blue-50 border border-blue-100 rounded-2xl text-xs">
                <div className="flex items-center gap-2 text-blue-800 font-semibold truncate">
                  <FaCamera className="text-blue-600 flex-shrink-0" />
                  <span className="truncate">{selectedImage.name}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedImage(null);
                    setPreviewUrl(null);
                  }}
                  className="text-rose-600 hover:text-rose-700 p-1 cursor-pointer"
                  title="Remove selected image"
                >
                  <FaTrash />
                </button>
              </div>
            )}

            {/* Save Button */}
            <button
              type="button"
              onClick={updateUserProfilePhoto}
              disabled={!selectedImage}
              className={`w-full py-3.5 px-6 rounded-2xl text-xs font-bold shadow-sm transition-all flex items-center justify-center gap-2 ${
                selectedImage
                  ? "bg-blue-600 hover:bg-blue-700 text-white cursor-pointer shadow-md hover:shadow-lg"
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
