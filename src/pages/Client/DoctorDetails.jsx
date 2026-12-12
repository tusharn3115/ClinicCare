import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  FaMapMarkerAlt,
  FaGraduationCap,
  FaStar,
  FaShieldAlt,
  FaCalendarCheck,
  FaChevronLeft,
  FaUserMd,
  FaHospital,
  FaClock,
  FaDirections,
  FaShareAlt,
  FaCheck,
  FaStethoscope,
} from "react-icons/fa";
import { MdVerified } from "react-icons/md";
import { HiOutlineSparkles } from "react-icons/hi2";
import { BsGrid3X3, BsChatSquareHeart, BsTelephone } from "react-icons/bs";
import { getDoctorServicesByIdApi } from "../../Utils/services/apis/CommonApi";
import { getAllRatingOfDoctor } from "../../Utils/services/apis/User/RatingApi";
import { hideLoader, showLoader } from "../../redux/Slices/LoaderState";
import { showAlert } from "../../redux/Slices/AlertToggleState";
import { useDispatch } from "react-redux";

const DoctorDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [doctorData, setDoctorData] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [activeTab, setActiveTab] = useState("services");
  const [copied, setCopied] = useState(false);

  const fetchDoctorInfo = async () => {
    try {
      dispatch(showLoader());
      const res = await getDoctorServicesByIdApi(id);
      if (res?.success && res?.data) {
        setDoctorData(res.data);
      }
    } catch (error) {
      console.error(error);
      dispatch(
        showAlert({
          message: error?.response?.data?.message || "Error loading doctor profile",
          type: "failed",
        })
      );
    } finally {
      dispatch(hideLoader());
    }
  };

  const fetchReviews = async () => {
    try {
      const res = await getAllRatingOfDoctor(id);
      if (res?.status && res?.data) {
        setReviews(res.data);
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchDoctorInfo();
    fetchReviews();
  }, [id]);

  const handleBack = () => {
    if (window.history.length > 2) {
      navigate(-1);
    } else {
      navigate("/our-doctors");
    }
  };

  const handleBookClick = (e) => {
    e.preventDefault();
    setActiveTab("services");
    setTimeout(() => {
      const el = document.getElementById("services-section");
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 50);
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const openGoogleMaps = (lat, lng) => {
    if (!lat || !lng) return;
    const url = `https://www.google.com/maps?q=${lat},${lng}`;
    window.open(url, "_blank");
  };

  const doctorInfo = doctorData?.doctorInfo || {};
  const clinicList = Array.isArray(doctorData?.clinicInfo)
    ? doctorData.clinicInfo.flat()
    : [];
  const servicesList = doctorData?.services || [];
  const avgRating = doctorData?.averageRating || 5.0;
  const primaryClinic = clinicList[0] || {};
  const username = (doctorInfo.name || "doctor").toLowerCase().replace(/\s+/g, "_");

  return (
    <div className="min-h-screen bg-slate-50/60 font-sans text-gray-800 pb-24">
      {/* Top Header Navigation */}
      <div className="max-w-4xl mx-auto px-4 pt-6 pb-2">
        <div className="flex items-center justify-between mb-4">
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center gap-2 text-xs font-semibold text-gray-600 hover:text-blue-600 transition-colors bg-white px-3.5 py-1.5 rounded-full border border-gray-300 shadow-sm cursor-pointer"
          >
            <FaChevronLeft className="text-[10px]" /> Back
          </button>

          <span className="text-xs font-bold text-gray-700 tracking-wide">
            @{username}
          </span>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-blue-600 transition-colors bg-white px-3.5 py-1.5 rounded-full border border-gray-300 shadow-sm cursor-pointer"
          >
            {copied ? (
              <>
                <FaCheck className="text-emerald-500 text-xs" /> Link Copied!
              </>
            ) : (
              <>
                <FaShareAlt className="text-xs" /> Share
              </>
            )}
          </button>
        </div>

        {/* Social Media Style Profile Card */}
        <div className="bg-white rounded-3xl border border-gray-300 shadow-sm overflow-hidden mb-8">
          {/* 1. Cover Banner */}
          <div className="h-36 md:h-48 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 relative overflow-hidden">
            <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />
            <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-md text-white text-xs font-bold px-3 py-1 rounded-full border border-white/30">
              Verified Medical Practice
            </div>
          </div>

          {/* 2. Avatar & Action Buttons Row */}
          <div className="px-6 md:px-8 pb-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-16 md:-mt-20 mb-5">
              {/* Profile Avatar with Story Ring */}
              <div className="relative inline-block self-start">
                <div className="w-28 h-28 md:w-36 md:h-36 rounded-full p-1 bg-gradient-to-tr from-amber-400 via-rose-500 to-blue-600 shadow-md">
                  <img
                    src={
                      doctorInfo.profileUrl ||
                      "https://images.pexels.com/photos/8376277/pexels-photo-8376277.jpeg?auto=compress&cs=tinysrgb&w=400"
                    }
                    alt={`Dr. ${doctorInfo.name || "Doctor"}`}
                    className="w-full h-full rounded-full object-cover object-top border-2 border-white bg-white"
                  />
                </div>
                <span className="absolute bottom-1 right-1 bg-blue-600 text-white p-1.5 rounded-full shadow-md border-2 border-white">
                  <MdVerified className="text-sm" />
                </span>
              </div>

              {/* Action Buttons (Compact, aligned to top-right) */}
              <div className="flex items-center gap-2.5 self-start sm:self-end">
                <button
                  type="button"
                  onClick={handleBookClick}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-full text-xs font-bold shadow-sm hover:shadow-md transition-all cursor-pointer inline-flex items-center gap-1.5"
                >
                  <FaCalendarCheck className="text-xs" /> Book Appointment
                </button>
                {primaryClinic.contactNumber && (
                  <a
                    href={`tel:${primaryClinic.contactNumber}`}
                    className="p-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-gray-700 text-xs transition-colors border border-gray-200"
                    title="Call Clinic"
                  >
                    <BsTelephone className="text-sm" />
                  </a>
                )}
              </div>
            </div>

            {/* 3. Name, Specialty & Bio */}
            <div className="text-left space-y-2 mb-6">
              <div>
                <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2">
                  Dr. {doctorInfo.name || "Specialist"}
                  <MdVerified className="text-blue-600 text-xl" />
                </h1>
                <p className="text-xs text-gray-400 font-medium">
                  @{username} • Medical Practitioner
                </p>
              </div>

              <p className="text-sm font-semibold text-blue-700 flex items-center gap-1.5">
                <FaStethoscope className="text-xs" />
                <span>{doctorInfo.specialization || "Physician"}</span>
              </p>

              {doctorInfo.degree && (
                <p className="text-xs text-gray-600 font-medium flex items-center gap-1.5">
                  <FaGraduationCap className="text-gray-400 text-sm" />
                  <span>{doctorInfo.degree}</span>
                </p>
              )}

              {primaryClinic.address && (
                <p className="text-xs text-gray-500 flex items-center gap-1.5 pt-0.5">
                  <FaMapMarkerAlt className="text-blue-600 text-xs" />
                  <span>
                    {primaryClinic.name}, {primaryClinic.address}, {primaryClinic.city || "Chandigarh"}
                  </span>
                </p>
              )}
            </div>

            {/* 4. Social Media Style Stats Bar */}
            <div className="grid grid-cols-3 gap-2 py-3 border-y border-gray-200 text-center">
              <div className="px-2">
                <span className="text-base md:text-lg font-extrabold text-gray-900 block">
                  {doctorInfo.experience || "10+"} Years
                </span>
                <span className="text-[11px] text-gray-500 font-medium">
                  Experience
                </span>
              </div>

              <div className="px-2 border-x border-gray-200">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("reviews");
                    setTimeout(() => {
                      document.getElementById("profile-tabs")?.scrollIntoView({ behavior: "smooth" });
                    }, 50);
                  }}
                  className="hover:opacity-80 transition-opacity cursor-pointer inline-block"
                >
                  <span className="text-base md:text-lg font-extrabold text-gray-900 flex items-center justify-center gap-1">
                    <FaStar className="text-amber-400 text-xs" /> {avgRating}
                  </span>
                  <span className="text-[11px] text-gray-500 font-medium">
                    {reviews.length} Reviews
                  </span>
                </button>
              </div>

              <div className="px-2">
                <button
                  type="button"
                  onClick={handleBookClick}
                  className="hover:opacity-80 transition-opacity cursor-pointer inline-block"
                >
                  <span className="text-base md:text-lg font-extrabold text-blue-600 block">
                    {servicesList.length}
                  </span>
                  <span className="text-[11px] text-gray-500 font-medium">
                    Services
                  </span>
                </button>
              </div>
            </div>

            {/* 5. Instagram-Style Story Highlights */}
            {doctorInfo.highlights && doctorInfo.highlights.length > 0 && (
              <div className="pt-6 pb-2 text-left">
                <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-3">
                  Highlights
                </p>
                <div className="flex items-center gap-4 overflow-x-auto pb-2 scrollbar-none">
                  {doctorInfo.highlights.map((h, i) => (
                    <div
                      key={i}
                      className="flex flex-col items-center gap-1.5 flex-shrink-0 cursor-default"
                    >
                      <div className="w-14 h-14 rounded-full p-0.5 bg-gradient-to-tr from-blue-400 to-indigo-600 flex items-center justify-center shadow-xs">
                        <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-blue-600 text-sm font-bold">
                          <HiOutlineSparkles />
                        </div>
                      </div>
                      <span className="text-[10px] font-semibold text-gray-700 max-w-[65px] text-center truncate">
                        {h}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 6. Instagram-Style Tab Bar */}
        <div id="profile-tabs" className="bg-white rounded-2xl border border-gray-300 shadow-sm p-1.5 flex items-center justify-around mb-8">
          <button
            type="button"
            onClick={() => setActiveTab("services")}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === "services"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-gray-600 hover:text-gray-900 hover:bg-slate-50"
            }`}
          >
            <BsGrid3X3 /> Services ({servicesList.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("clinics")}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === "clinics"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-gray-600 hover:text-gray-900 hover:bg-slate-50"
            }`}
          >
            <FaHospital /> Clinics ({clinicList.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("reviews")}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === "reviews"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-gray-600 hover:text-gray-900 hover:bg-slate-50"
            }`}
          >
            <BsChatSquareHeart /> Reviews ({reviews.length})
          </button>
        </div>

        {/* 7. Tab Content Sections */}
        {activeTab === "services" && (
          <div id="services-section" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-left">
              {servicesList.map((item, index) => (
                <div
                  key={index}
                  className="bg-white rounded-2xl border border-gray-300 p-5 shadow-sm hover:border-blue-500 hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="bg-blue-50 text-blue-700 text-[11px] font-semibold px-2 py-0.5 rounded-full border border-blue-100">
                        {item.specialty || "Specialty Care"}
                      </span>
                      <span className="text-[11px] text-gray-400 font-medium flex items-center gap-1">
                        <FaClock className="text-[9px]" /> {item.duration || 30} mins
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-gray-900 mb-1.5">
                      {item.treatmentName}
                    </h3>

                    <p className="text-xs text-gray-500 leading-relaxed line-clamp-3 mb-5">
                      {item.description ||
                        "Comprehensive medical evaluation, diagnosis review, and tailored treatment therapy."}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-gray-200 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-gray-400 block">
                        Fee
                      </span>
                      <span className="text-base font-extrabold text-blue-600">
                        ₹{item.fees}
                      </span>
                    </div>

                    <Link
                      to={`/user/book-appointment-form/${item._id || item.serviceId}`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-full shadow-xs transition-colors"
                    >
                      <FaCalendarCheck className="text-xs" />
                      <span>Book</span>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "clinics" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
            {clinicList.map((clinicItem, index) => {
              const photos = clinicItem.clinicPhotos || [];
              const photoSrc =
                photos[0] ||
                "https://images.pexels.com/photos/668298/pexels-photo-668298.jpeg?auto=compress&cs=tinysrgb&w=600";

              return (
                <div
                  key={index}
                  className="bg-white rounded-2xl border border-gray-300 overflow-hidden shadow-sm hover:border-blue-500 transition-all flex flex-col md:flex-row"
                >
                  <div className="w-full md:w-5/12 h-40 md:h-auto bg-slate-100 flex-shrink-0">
                    <img
                      src={photoSrc}
                      alt={clinicItem.name || "Clinic"}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <span className="text-[11px] text-blue-600 font-bold flex items-center gap-1 mb-1">
                        <FaHospital />
                        <span>{clinicItem.city || "Tricity"} Clinic</span>
                      </span>
                      <h3 className="text-base font-bold text-gray-900 mb-1">
                        {clinicItem.name}
                      </h3>
                      <p className="text-xs text-gray-500 flex items-start gap-1 mt-1">
                        <FaMapMarkerAlt className="text-blue-600 text-xs flex-shrink-0 mt-0.5" />
                        <span>
                          {clinicItem.address}, {clinicItem.city}
                        </span>
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gray-200">
                      <Link
                        to={`/about-clinic/${clinicItem._id}`}
                        className="text-center text-xs font-bold text-gray-700 bg-slate-50 hover:bg-slate-100 py-1.5 px-3 rounded-lg border border-gray-300 transition-colors"
                      >
                        About Clinic
                      </Link>
                      {clinicItem.lat && clinicItem.long && (
                        <button
                          type="button"
                          onClick={() =>
                            openGoogleMaps(clinicItem.lat, clinicItem.long)
                          }
                          className="text-center text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 py-1.5 px-3 rounded-lg border border-blue-100 transition-colors flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <FaDirections className="text-xs" /> Map
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === "reviews" && (
          <div className="space-y-4 text-left">
            {reviews.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {reviews.map((rev, index) => (
                  <div
                    key={index}
                    className="bg-white rounded-2xl border border-gray-300 p-4 shadow-sm flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <FaStar
                              key={i}
                              className={`text-xs ${
                                i < (rev.rating || 5)
                                  ? "text-amber-400"
                                  : "text-gray-200"
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-[10px] text-gray-400 font-medium">
                          Verified Patient
                        </span>
                      </div>

                      <p className="text-xs text-gray-700 italic mb-3">
                        &ldquo;{rev.review || "Very knowledgeable doctor with great care."}&rdquo;
                      </p>
                    </div>

                    <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px]">
                      <span className="font-bold text-gray-800">
                        {rev.patientName || rev.userId?.name || "Patient"}
                      </span>
                      <span className="text-gray-400">
                        {rev.createdAt
                          ? new Date(rev.createdAt).toLocaleDateString("en-US", {
                              month: "short",
                              year: "numeric",
                            })
                          : "Recent"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-8 border border-gray-300 text-center text-gray-400 text-xs">
                No patient reviews posted yet.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorDetails;
