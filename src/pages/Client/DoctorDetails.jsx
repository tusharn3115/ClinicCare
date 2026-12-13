import React, { useEffect, useRef, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  FaMapMarkerAlt,
  FaGraduationCap,
  FaStar,
  FaCalendarCheck,
  FaChevronLeft,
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
import { generate } from "../../lib/ui-generation";

const LearnChevron = () => (
  <span className="t-learn-chevron" aria-hidden="true">
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path className="t-learn-arm t-learn-arm-top" d="M6 4L10 8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <path className="t-learn-arm t-learn-arm-bot" d="M10 8L6 12" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  </span>
);

const getInitials = (name = "") => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "DR";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const DoctorDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [doctorData, setDoctorData] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [hasMoreReviews, setHasMoreReviews] = useState(false);
  const [activeTab, setActiveTab] = useState("services");
  const [copied, setCopied] = useState(false);

  const doctorNameRef = useRef(null);
  const statsBarRef = useRef(null);
  const playedForIdRef = useRef(null);

  const fetchDoctorInfo = async () => {
    try {
      dispatch(showLoader());
      const res = await getDoctorServicesByIdApi(id);
      if (res?.success && res?.data) {
        setDoctorData(res.data);
      } else {
        setDoctorData(null);
      }
    } catch (error) {
      console.error(error);
      setDoctorData(null);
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
      if (res?.status && Array.isArray(res?.data)) {
        setReviews(res.data);
        setHasMoreReviews(Boolean(res.hasMore));
      } else {
        setReviews([]);
        setHasMoreReviews(false);
      }
    } catch (error) {
      console.error(error);
      setReviews([]);
      setHasMoreReviews(false);
    }
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    playedForIdRef.current = null;
    fetchDoctorInfo();
    fetchReviews();
  }, [id]);

  // transitions-ui-generation: trace doctor name & reveal stats bar once data + fonts load
  useEffect(() => {
    if (!doctorData?.doctorInfo?.name || playedForIdRef.current === id) return;

    let cancelled = false;
    const runs = [];

    const runProfileGeneration = async () => {
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
      if (cancelled) return;

      playedForIdRef.current = id;

      if (doctorNameRef.current) {
        runs.push(
          generate(doctorNameRef.current, {
            variant: "text",
            duration: 1800,
          })
        );
      }

      if (statsBarRef.current) {
        runs.push(
          generate(statsBarRef.current, {
            variant: "generation",
            mode: "skeleton",
            duration: 1300,
            delay: 120,
          })
        );
      }
    };

    runProfileGeneration();

    return () => {
      cancelled = true;
      runs.forEach((run) => run?.cancel?.());
    };
  }, [doctorData, id]);

  const handleBack = () => {
    if (window.history.length > 2) {
      navigate(-1);
    } else {
      navigate("/our-doctors");
    }
  };

  const scrollToSection = (sectionId) => {
    setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 50);
  };

  const handleBookClick = (e) => {
    e.preventDefault();
    setActiveTab("services");
    scrollToSection("profile-tabs");
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const openGoogleMaps = (lat, lng) => {
    if (!lat || !lng) return;
    window.open(`https://www.google.com/maps?q=${lat},${lng}`, "_blank");
  };

  const doctorInfo = doctorData?.doctorInfo || {};
  const clinicList = Array.isArray(doctorData?.clinicInfo)
    ? doctorData.clinicInfo.flat().filter(Boolean)
    : Array.isArray(doctorData?.clinics)
      ? doctorData.clinics.filter(Boolean)
      : [];
  const servicesList = Array.isArray(doctorData?.services) ? doctorData.services : [];
  const highlightsList = Array.isArray(doctorInfo.highlights)
    ? doctorInfo.highlights.filter(Boolean)
    : [];
  const hobbiesList = Array.isArray(doctorInfo.hobbies)
    ? doctorInfo.hobbies.filter(Boolean)
    : [];
  const avgRating =
    typeof doctorData?.averageRating === "number" ? doctorData.averageRating : null;
  const primaryClinic = clinicList[0] || {};
  const username = doctorInfo.name
    ? doctorInfo.name.toLowerCase().replace(/\s+/g, "_")
    : "";

  return (
    <div className="min-h-screen bg-slate-50/60 font-sans text-gray-800 pb-20 sm:pb-14 overflow-x-hidden">
      <div className="max-w-5xl mx-auto px-6 sm:px-4 pt-6 sm:pt-4">
        {/* Top Navigation Row */}
        <div className="flex items-center justify-between gap-3 mb-5 sm:mb-4">
          <button
            type="button"
            onClick={handleBack}
            className="cc-btn-lift inline-flex items-center gap-2 text-xs font-semibold text-gray-600 hover:text-blue-600 bg-white px-3.5 py-2 min-h-[38px] rounded-full border border-gray-200 shadow-xs cursor-pointer"
          >
            <FaChevronLeft className="text-[10px]" />
            <span>Back</span>
          </button>

          {username && (
            <span className="text-xs font-semibold text-gray-500 tracking-wide truncate sm:hidden">
              @{username}
            </span>
          )}

          <button
            type="button"
            onClick={handleShare}
            className="cc-btn-lift inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-blue-600 bg-white px-3.5 py-2 min-h-[38px] rounded-full border border-gray-200 shadow-xs cursor-pointer"
          >
            {copied ? (
              <>
                <FaCheck className="text-emerald-600 text-xs" />
                <span>Link Copied</span>
              </>
            ) : (
              <>
                <FaShareAlt className="text-xs" />
                <span>Share</span>
              </>
            )}
          </button>
        </div>

        {/* Profile Card */}
        <div data-enter className="bg-white rounded-2xl border border-gray-200/90 shadow-sm overflow-hidden mb-8 sm:mb-6">
          {/* Cover Banner */}
          <div className="h-44 sm:h-28 bg-blue-600 relative overflow-hidden">
            <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:18px_18px]" />
            <div className="absolute top-4 right-4 sm:top-3 sm:right-3 bg-white/15 backdrop-blur-sm text-white text-xs sm:text-[11px] font-semibold px-3 py-1 rounded-full border border-white/25">
              Verified Medical Practice
            </div>
          </div>

          {/* Avatar & Action Buttons Row */}
          <div className="px-8 md:px-6 sm:px-4 pb-8 sm:pb-6">
            <div className="flex flex-row sm:flex-col items-end sm:items-start justify-between gap-4 -mt-16 sm:-mt-12 mb-5">
              {/* Profile Avatar */}
              <div className="relative inline-block shrink-0">
                <div className="w-32 h-32 sm:w-24 sm:h-24 rounded-full p-1 bg-white shadow-md border border-gray-100">
                  {doctorInfo.profileUrl ? (
                    <img
                      src={doctorInfo.profileUrl}
                      alt={`Dr. ${doctorInfo.name || "Doctor"}`}
                      className="w-full h-full rounded-full object-cover object-top bg-slate-100"
                    />
                  ) : (
                    <div className="w-full h-full rounded-full bg-blue-100 text-blue-600 font-bold text-3xl sm:text-2xl flex items-center justify-center">
                      {getInitials(doctorInfo.name)}
                    </div>
                  )}
                </div>
                <span
                  className="absolute bottom-1.5 right-1.5 bg-blue-600 text-white p-1.5 rounded-full shadow-sm border-2 border-white"
                  title="Verified Doctor"
                >
                  <MdVerified className="text-sm sm:text-xs" />
                </span>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2.5 sm:w-full">
                <button
                  type="button"
                  onClick={handleBookClick}
                  className="cc-btn-lift bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 min-h-[42px] sm:flex-1 rounded-xl text-xs font-bold shadow-xs cursor-pointer inline-flex items-center justify-center gap-1.5"
                >
                  <FaCalendarCheck className="text-xs" />
                  <span>Book Appointment</span>
                </button>
                {primaryClinic.contactNumber && (
                  <a
                    href={`tel:${primaryClinic.contactNumber}`}
                    className="cc-btn-lift w-[42px] h-[42px] rounded-xl bg-slate-100 hover:bg-slate-200 text-gray-700 inline-flex items-center justify-center border border-gray-200 shrink-0"
                    title="Call Clinic"
                    aria-label="Call Clinic"
                  >
                    <BsTelephone className="text-sm" />
                  </a>
                )}
              </div>
            </div>

            {/* Name, Specialty & Location */}
            <div className="text-left space-y-2 mb-6">
              <div>
                <h1
                  ref={doctorNameRef}
                  className="text-3xl sm:text-2xl font-bold text-gray-900 tracking-tight flex flex-wrap items-center gap-2"
                >
                  <span>{doctorInfo.name ? `Dr. ${doctorInfo.name}` : "Doctor Profile"}</span>
                  {doctorInfo.name && <MdVerified className="text-blue-600 text-xl shrink-0" />}
                </h1>
                {username && (
                  <p className="text-xs text-gray-400 font-medium mt-0.5">
                    @{username}
                  </p>
                )}
              </div>

              {doctorInfo.specialization && (
                <p className="text-sm font-semibold text-blue-700 flex items-center gap-1.5">
                  <FaStethoscope className="text-xs shrink-0" />
                  <span>{doctorInfo.specialization}</span>
                </p>
              )}

              {doctorInfo.degree && (
                <p className="text-sm sm:text-xs text-gray-600 font-medium flex items-center gap-1.5">
                  <FaGraduationCap className="text-gray-400 text-sm shrink-0" />
                  <span>{doctorInfo.degree}</span>
                </p>
              )}

              {(primaryClinic.name || primaryClinic.address || primaryClinic.city) && (
                <p className="text-sm sm:text-xs text-gray-500 flex items-start gap-1.5 pt-0.5">
                  <FaMapMarkerAlt className="text-blue-600 text-xs shrink-0 mt-1" />
                  <span>
                    {[primaryClinic.name, primaryClinic.address, primaryClinic.city]
                      .filter(Boolean)
                      .join(", ")}
                  </span>
                </p>
              )}
            </div>

            {/* Stats Bar */}
            <div ref={statsBarRef} className="grid grid-cols-3 gap-2 py-4 border-y border-gray-100 text-center">
              <div className="px-2">
                <span className="text-lg sm:text-base font-bold text-gray-900 block tabular-nums">
                  {doctorInfo.experience ? `${doctorInfo.experience} Yrs` : "—"}
                </span>
                <span className="text-xs sm:text-[11px] text-gray-500 font-medium">
                  Experience
                </span>
              </div>

              <div className="px-2 border-x border-gray-100">
                <button
                  type="button"
                  onClick={() => scrollToSection("reviews-section")}
                  className="hover:opacity-80 transition-opacity cursor-pointer inline-flex flex-col items-center"
                >
                  <span className="text-lg sm:text-base font-bold text-gray-900 inline-flex items-center justify-center gap-1 tabular-nums">
                    <FaStar className="text-amber-400 text-xs" />
                    {avgRating !== null ? avgRating.toFixed(1) : "—"}
                  </span>
                  <span className="text-xs sm:text-[11px] text-gray-500 font-medium">
                    {reviews.length} {reviews.length === 1 ? "Review" : "Reviews"}
                  </span>
                </button>
              </div>

              <div className="px-2">
                <button
                  type="button"
                  onClick={handleBookClick}
                  className="hover:opacity-80 transition-opacity cursor-pointer inline-flex flex-col items-center"
                >
                  <span className="text-lg sm:text-base font-bold text-blue-600 block tabular-nums">
                    {servicesList.length}
                  </span>
                  <span className="text-xs sm:text-[11px] text-gray-500 font-medium">
                    {servicesList.length === 1 ? "Service" : "Services"}
                  </span>
                </button>
              </div>
            </div>

            {/* Dynamic Highlights */}
            {highlightsList.length > 0 && (
              <div className="pt-6 text-left">
                <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3 flex items-center gap-1.5">
                  <HiOutlineSparkles className="text-blue-600 text-sm" />
                  <span>Highlights</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {highlightsList.map((item, idx) => (
                    <span
                      key={`${item}-${idx}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50/70 text-blue-800 text-xs font-medium border border-blue-100"
                    >
                      <HiOutlineSparkles className="text-blue-600 text-xs shrink-0" />
                      <span>{item}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Dynamic Interests / Hobbies */}
            {hobbiesList.length > 0 && (
              <div className="pt-5 text-left">
                <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2.5">
                  Interests
                </p>
                <div className="flex flex-wrap gap-2">
                  {hobbiesList.map((hobby, idx) => (
                    <span
                      key={`${hobby}-${idx}`}
                      className="inline-flex items-center px-3 py-1.5 rounded-full bg-slate-100 text-slate-700 text-xs font-medium border border-slate-200/80"
                    >
                      {hobby}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sliding Tabs: Services & Clinics Only (Reviews moved below) */}
        <div
          id="profile-tabs"
          className="relative bg-white rounded-2xl border border-gray-200/90 shadow-xs p-1.5 grid grid-cols-2 mb-6"
        >
          {/* Sliding active pill */}
          <div
            aria-hidden="true"
            className="cc-tab-pill absolute top-1.5 bottom-1.5 left-1.5 w-[calc(50%-6px)] rounded-xl bg-blue-600 shadow-xs pointer-events-none"
            style={{
              transform: activeTab === "clinics" ? "translateX(100%)" : "translateX(0%)",
            }}
          />

          <button
            type="button"
            onClick={() => setActiveTab("services")}
            className={`relative z-10 py-2.5 min-h-[42px] rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors duration-200 cursor-pointer ${
              activeTab === "services"
                ? "text-white"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            <BsGrid3X3 />
            <span>Services ({servicesList.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("clinics")}
            className={`relative z-10 py-2.5 min-h-[42px] rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors duration-200 cursor-pointer ${
              activeTab === "clinics"
                ? "text-white"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            <FaHospital />
            <span>Clinics ({clinicList.length})</span>
          </button>
        </div>

        {/* Tab Content: Services */}
        {activeTab === "services" && (
          <div id="services-section" className="cc-panel-enter mb-12 sm:mb-10">
            {servicesList.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-1 gap-4 text-left">
                {servicesList.map((item, index) => (
                  <div
                    key={item.serviceId || item._id || index}
                    className="cc-card-hover bg-white rounded-2xl border border-gray-200/90 p-5 sm:p-4 shadow-xs hover:border-blue-300 hover:shadow-md flex flex-col justify-between h-full"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        {item.specialty && (
                          <span className="bg-blue-50 text-blue-700 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border border-blue-100">
                            {item.specialty}
                          </span>
                        )}
                        {item.duration && (
                          <span className="text-[11px] text-gray-500 font-medium inline-flex items-center gap-1 ml-auto">
                            <FaClock className="text-[10px]" /> {item.duration} mins
                          </span>
                        )}
                      </div>

                      <h3 className="text-base font-bold text-gray-900 mb-1.5">
                        {item.treatmentName}
                      </h3>

                      {item.description && (
                        <p className="text-xs text-gray-500 leading-relaxed line-clamp-3 mb-5">
                          {item.description}
                        </p>
                      )}
                    </div>

                    <div className="pt-3.5 mt-auto border-t border-gray-100 flex items-center justify-between gap-3">
                      {item.fees !== undefined && item.fees !== null ? (
                        <div>
                          <span className="text-[10px] uppercase font-bold text-gray-400 block">
                            Fee
                          </span>
                          <span className="text-base font-bold text-gray-900 tabular-nums">
                            ₹{item.fees}
                          </span>
                        </div>
                      ) : (
                        <span />
                      )}

                      <Link
                        to={`/user/book-appointment-form/${item._id || item.serviceId}`}
                        className="cc-btn-lift inline-flex items-center justify-center gap-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 px-5 py-2.5 min-h-[38px] rounded-xl shadow-xs"
                      >
                        <FaCalendarCheck className="text-xs" />
                        <span>Book</span>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-8 border border-gray-200 text-center text-gray-500 text-sm">
                No services listed for this doctor yet.
              </div>
            )}
          </div>
        )}

        {/* Tab Content: Clinics */}
        {activeTab === "clinics" && (
          <div className="cc-panel-enter space-y-4 mb-12 sm:mb-10 text-left">
            {clinicList.length > 0 ? (
              clinicList.map((clinicItem, index) => {
                const photos = Array.isArray(clinicItem.clinicPhotos)
                  ? clinicItem.clinicPhotos.filter(Boolean)
                  : [];

                return (
                  <div
                    key={clinicItem._id || index}
                    className="cc-card-hover bg-white rounded-2xl border border-gray-200/90 overflow-hidden shadow-xs hover:border-blue-300 flex flex-row sm:flex-col"
                  >
                    <div className="cc-photo-frame w-60 sm:w-full h-44 sm:h-44 bg-slate-100 shrink-0 flex items-center justify-center">
                      {photos[0] ? (
                        <img
                          src={photos[0]}
                          alt={clinicItem.name || "Clinic"}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <FaHospital className="text-3xl text-slate-300" />
                      )}
                    </div>

                    <div className="p-5 sm:p-4 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        {clinicItem.city && (
                          <span className="text-[11px] text-blue-600 font-bold inline-flex items-center gap-1 mb-1">
                            <FaHospital />
                            <span>{clinicItem.city}</span>
                          </span>
                        )}
                        <h3 className="text-lg sm:text-base font-bold text-gray-900 mb-1">
                          {clinicItem.name}
                        </h3>
                        {(clinicItem.address || clinicItem.city) && (
                          <p className="text-xs text-gray-500 flex items-start gap-1.5 mt-1">
                            <FaMapMarkerAlt className="text-blue-600 text-xs shrink-0 mt-0.5" />
                            <span>
                              {[clinicItem.address, clinicItem.city, clinicItem.state]
                                .filter(Boolean)
                                .join(", ")}
                            </span>
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-gray-100">
                        <Link
                          to={`/about-clinic/${clinicItem._id}`}
                          className="cc-btn-lift text-center text-xs font-bold text-gray-700 bg-slate-50 hover:bg-slate-100 py-2 px-4 min-h-[38px] rounded-xl border border-gray-200 inline-flex items-center justify-center"
                        >
                          About Clinic
                        </Link>
                        {clinicItem.lat && clinicItem.long && (
                          <button
                            type="button"
                            onClick={() => openGoogleMaps(clinicItem.lat, clinicItem.long)}
                            className="cc-btn-lift text-center text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 py-2 px-4 min-h-[38px] rounded-xl border border-blue-100 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <FaDirections className="text-xs" />
                            <span>Get Directions</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="bg-white rounded-2xl p-8 border border-gray-200 text-center text-gray-500 text-sm">
                No clinics linked to this doctor yet.
              </div>
            )}
          </div>
        )}

        {/* Dedicated Patient Reviews Section (Separate from Tabs, Below) */}
        <section id="reviews-section" className="pt-8 border-t border-gray-200/80 text-left">
          <div className="flex flex-row sm:flex-col items-end sm:items-start justify-between gap-3 mb-6">
            <div>
              <p className="text-blue-600 font-bold text-xs tracking-widest uppercase mb-1 flex items-center gap-1.5">
                <BsChatSquareHeart className="text-sm" />
                <span>Patient Reviews</span>
              </p>
              <h2 className="text-2xl sm:text-xl font-bold text-gray-900">
                What Patients Say
              </h2>
            </div>

            {reviews.length > 0 && (
              <Link
                to={`/show-ratings/${id}?limit=10&sortBy=latest`}
                className="t-learn inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 min-h-[36px] shrink-0"
              >
                <span className="cc-underline">
                  {hasMoreReviews ? "View all reviews" : `See all (${reviews.length})`}
                </span>
                <LearnChevron />
              </Link>
            )}
          </div>

          {reviews.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-1 gap-4">
              {reviews.map((rev, index) => {
                const numericRating = Number(rev.rating) || 0;
                const filledStars = Math.round(numericRating);
                const reviewerName = rev.userName || "Verified Patient";

                return (
                  <div
                    key={rev._id || index}
                    className="cc-card-hover bg-white rounded-2xl border border-gray-200/90 p-5 sm:p-4 shadow-xs flex flex-col justify-between h-full"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <FaStar
                              key={star}
                              className={`text-xs ${
                                star <= filledStars ? "text-amber-400" : "text-gray-200"
                              }`}
                            />
                          ))}
                          {numericRating > 0 && (
                            <span className="ml-1.5 text-xs font-semibold text-gray-600 tabular-nums">
                              {numericRating.toFixed(1)}
                            </span>
                          )}
                        </div>
                        {rev.date && (
                          <span className="text-[11px] text-gray-400 font-medium">
                            {rev.date}
                          </span>
                        )}
                      </div>

                      {rev.comment && (
                        <p className="text-sm sm:text-xs text-gray-700 leading-relaxed mb-4">
                          &ldquo;{rev.comment}&rdquo;
                        </p>
                      )}
                    </div>

                    <div className="pt-3 mt-auto border-t border-gray-100 flex items-center gap-3">
                      {rev.profileUrl ? (
                        <img
                          src={rev.profileUrl}
                          alt={reviewerName}
                          className="w-9 h-9 rounded-full object-cover border border-gray-100 shrink-0"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-600 text-xs font-bold flex items-center justify-center shrink-0">
                          {getInitials(reviewerName)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <span className="font-bold text-gray-900 text-xs block truncate">
                          {reviewerName}
                        </span>
                        <span className="text-[11px] text-gray-400">
                          Verified Patient
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-10 sm:p-6 border border-gray-200/90 text-center">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-xl mx-auto mb-3 border border-blue-100">
                <BsChatSquareHeart />
              </div>
              <p className="text-sm font-semibold text-gray-800 mb-1">
                No reviews yet
              </p>
              <p className="text-xs text-gray-500">
                Patient feedback will appear here after completed consultations.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default DoctorDetails;
