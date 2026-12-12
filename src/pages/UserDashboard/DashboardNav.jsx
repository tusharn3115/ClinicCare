import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaUserAlt,
  FaSignOutAlt,
  FaEdit,
  FaCalendarAlt,
  FaKey,
  FaUserCircle,
} from "react-icons/fa";
import { MdVerified, MdSecurity, MdMedicalServices } from "react-icons/md";
import UserNav from "./UserNav";
import LogoutModal from "../../components/Common/LogoutModal";
import { hideLoader, showLoader } from "../../redux/Slices/LoaderState";
import { fetchMyUserDetails } from "../../redux/Slices/GetMyActiveUserDetails";
import { showAlert } from "../../redux/Slices/AlertToggleState";
import { useDispatch, useSelector } from "react-redux";
import { getLocalStorage, removeLocalStorage } from "../../Utils/LocalStorage";

const DashboardNav = () => {
  const role = getLocalStorage("role");
  const { getMyUserDetails } = useSelector((state) => state.getMyUserDetails);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  useEffect(() => {
    try {
      dispatch(showLoader());
      dispatch(fetchMyUserDetails());
    } catch (error) {
      console.error(error);
    } finally {
      dispatch(hideLoader());
    }
  }, [dispatch]);

  const handleConfirmLogout = () => {
    removeLocalStorage("token");
    removeLocalStorage("role");
    removeLocalStorage("user");
    setShowLogoutModal(false);
    dispatch(
      showAlert({
        message: "You have been logged out successfully",
        type: "success",
      })
    );
    navigate("/auth/login");
  };

  const avatarSrc =
    getMyUserDetails?.profileUrl ||
    "https://images.pexels.com/photos/8376277/pexels-photo-8376277.jpeg?auto=compress&cs=tinysrgb&w=300";

  return (
    <>
      <aside className="w-64 min-h-[calc(100vh-80px)] bg-white border-r border-slate-200/80 p-6 flex flex-col justify-between flex-shrink-0">
        <div className="space-y-6">
          {/* User Mini Profile Header */}
          <div className="bg-slate-50 p-4 rounded-3xl border border-slate-200/80 text-center relative group">
            <div className="relative inline-block mx-auto mb-2">
              <img
                src={avatarSrc}
                alt={getMyUserDetails?.name || "Patient"}
                className="w-16 h-16 rounded-2xl object-cover border-2 border-white shadow-xs mx-auto"
              />
              <Link
                to="/user/user-profile-change"
                className="absolute -bottom-1 -right-1 bg-blue-600 hover:bg-blue-700 text-white p-1.5 rounded-xl text-xs shadow-xs transition-colors"
                title="Change Profile Photo"
              >
                <FaEdit />
              </Link>
            </div>

            <h2 className="text-sm font-bold text-slate-900 truncate">
              {getMyUserDetails?.name || "Patient Account"}
            </h2>
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100 mt-1">
              <MdVerified /> Verified Patient
            </span>
          </div>

          {/* Navigation Section */}
          <nav className="space-y-1.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 py-1">
              Menu
            </div>

            <UserNav
              link="/user/user-general-details"
              title="General Profile"
              icon={<FaUserAlt className="text-sm" />}
            />

            <UserNav
              link="/user/user-appointment?tab=today"
              title="My Appointments"
              icon={<FaCalendarAlt className="text-sm" />}
            />

            <UserNav
              link="/user/user-password-change"
              title="Password & Security"
              icon={<FaKey className="text-sm" />}
            />

            <UserNav
              link="/user/user-profile-change"
              title="Profile Photo"
              icon={<FaUserCircle className="text-sm" />}
            />
          </nav>
        </div>

        {/* Logout Action */}
        <div className="pt-6 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setShowLogoutModal(true)}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-100 transition-colors cursor-pointer"
          >
            <FaSignOutAlt className="text-base" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Logout Confirmation Modal */}
      <LogoutModal
        isOpen={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
        onConfirm={handleConfirmLogout}
      />
    </>
  );
};

export default DashboardNav;
