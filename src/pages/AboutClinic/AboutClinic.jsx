import React, { useEffect, useRef, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaClock,
  FaShieldAlt,
  FaUserMd,
  FaCalendarCheck,
  FaDirections,
  FaChevronLeft,
  FaHospital,
  FaStethoscope,
} from "react-icons/fa";
import { MdVerified } from "react-icons/md";
import { BsClockHistory } from "react-icons/bs";
import { getClinicDetailsByIdApi } from "../../Utils/services/apis/CommonApi";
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

const convertTo12Hour = (time24) => {
  if (!time24) return "";
  const [hours, minutes] = time24.split(":");
  let h = parseInt(hours, 10);
  if (Number.isNaN(h)) return time24;
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h < 10 ? "0" : ""}${h}:${minutes} ${ampm}`;
};

const AboutClinic = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const clinicTitleRef = useRef(null);
  const scheduleRef = useRef(null);
  const playedTitleRef = useRef(null);
  const playedScheduleRef = useRef(false);

  const [clinic, setClinic] = useState(null);
  const [doctor, setDoctor] = useState(null);
  const [services, setServices] = useState([]);
  const [stats, setStats] = useState(null);
  const [selectedPhoto, setSelectedPhoto] = useState(0);

  const fetchClinicData = async () => {
    try {
      dispatch(showLoader());
      const res = await getClinicDetailsByIdApi(id);
      if (res?.status) {
        setClinic(res.clinic || null);
        setDoctor(res.doctor || null);
        setServices(Array.isArray(res.services) ? res.services : []);
        setStats(res.stats || null);
        setSelectedPhoto(0);
      }
    } catch (error) {
      console.error(error);
      dispatch(
        showAlert({
          message: error?.response?.data?.message || "Error loading clinic data",
          type: "failed",
        })
      );
    } finally {
      dispatch(hideLoader());
    }
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    playedTitleRef.current = null;
    playedScheduleRef.current = false;
    fetchClinicData();
  }, [id]);

  // Minimal transitions-ui-generation: trace clinic name once loaded
  useEffect(() => {
    if (!clinic?.name || playedTitleRef.current === id) return;

    let cancelled = false;
    let run = null;

    const runTitle = async () => {
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
      if (cancelled || !clinicTitleRef.current) return;
      playedTitleRef.current = id;
      run = generate(clinicTitleRef.current, {
        variant: "text",
        duration: 1800,
      });
    };

    runTitle();

    return () => {
      cancelled = true;
      run?.cancel?.();
    };
  }, [clinic?.name, id]);

  // Minimal transitions-ui-generation: reveal schedule card once scrolled into view
  useEffect(() => {
    if (!clinic?.day?.length || !scheduleRef.current || playedScheduleRef.current) return;

    const target = scheduleRef.current;
    let run = null;

    const start = () => {
      if (playedScheduleRef.current) return;
      playedScheduleRef.current = true;
      run = generate(target, {
        variant: "generation",
        mode: "skeleton",
        duration: 1300,
      });
    };

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            start();
            observer.disconnect();
          }
        },
        { threshold: 0.2 }
      );
      observer.observe(target);
      return () => {
        observer.disconnect();
        run?.cancel?.();
      };
    }

    start();
    return () => {
      run?.cancel?.();
    };
  }, [clinic?.day]);

  const openGoogleMaps = (lat, lng) => {
    if (!lat || !lng) return;
    window.open(`https://www.google.com/maps?q=${lat},${lng}`, "_blank");
  };

  const currentDayName = new Date().toLocaleDateString("en-US", {
    weekday: "long",
  });

  const todaySchedule = clinic?.day?.find(
    (d) => d.name?.toLowerCase() === currentDayName.toLowerCase()
  );

  const photos = Array.isArray(clinic?.clinicPhotos)
    ? clinic.clinicPhotos.filter(Boolean)
    : [];

  const fullAddress = [clinic?.address, clinic?.city, clinic?.state]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="min-h-screen bg-slate-50/60 font-sans text-slate-800 pb-20 sm:pb-14 overflow-x-hidden">
      {/* Top Header & Breadcrumb */}
      <section className="bg-white border-b border-slate-200/80 pt-8 pb-10 sm:pt-6 sm:pb-7">
        <div className="max-w-7xl mx-auto px-6 sm:px-4">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6 sm:mb-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="cc-btn-lift inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-blue-600 bg-slate-50 hover:bg-slate-100 px-3.5 py-2 min-h-[38px] rounded-xl border border-slate-200 shadow-xs"
            >
              <FaChevronLeft className="text-[10px]" />
              <span>Back</span>
            </button>

            <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200 inline-flex items-center gap-1.5">
              <MdVerified className="text-emerald-600 text-sm" />
              <span>Verified Healthcare Center</span>
            </span>
          </div>

          {/* Main Clinic Header */}
          <div className="flex flex-row lg:flex-col items-end lg:items-start justify-between gap-6 lg:gap-5">
            <div className="min-w-0">
              {clinic?.city && (
                <div className="flex flex-wrap items-center gap-2 mb-2.5">
                  <span className="text-xs font-bold uppercase tracking-widest text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-100">
                    {clinic.city}
                  </span>
                </div>
              )}

              <h1
                ref={clinicTitleRef}
                className="text-4xl lg:text-3xl sm:text-2xl font-bold text-slate-900 tracking-tight mb-3"
              >
                {clinic?.name || "Clinic Details"}
              </h1>

              {/* Location & Today Hours */}
              <div className="flex flex-wrap items-center gap-y-2 gap-x-5 text-sm sm:text-xs text-slate-600 font-medium">
                {fullAddress && (
                  <span className="inline-flex items-start gap-1.5 text-slate-700">
                    <FaMapMarkerAlt className="text-blue-600 text-xs shrink-0 mt-1" />
                    <span>{fullAddress}</span>
                  </span>
                )}

                {todaySchedule && (
                  <span className="inline-flex items-center gap-1.5 text-slate-700">
                    <BsClockHistory className="text-blue-600 text-xs shrink-0" />
                    <span>Today:</span>
                    {todaySchedule.status === "closed" ? (
                      <span className="text-rose-600 font-bold">Closed</span>
                    ) : (
                      <span className="text-emerald-700 font-bold">
                        Open ({convertTo12Hour(todaySchedule.openingTime)} –{" "}
                        {convertTo12Hour(todaySchedule.closingTime)})
                      </span>
                    )}
                  </span>
                )}
              </div>
            </div>

            {/* Action Buttons: Phone puts Call + Directions on ONE line, Book below */}
            <div className="flex flex-wrap items-center gap-2.5 lg:w-full sm:grid sm:grid-cols-2 shrink-0">
              {clinic?.contactNumber && (
                <a
                  href={`tel:${clinic.contactNumber}`}
                  className="cc-btn-lift inline-flex items-center justify-center gap-2 text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 px-4 py-3 min-h-[42px] rounded-xl border border-slate-200 shadow-xs whitespace-nowrap"
                >
                  <FaPhoneAlt className="text-blue-600 text-xs shrink-0" />
                  <span className="truncate">{clinic.contactNumber}</span>
                </a>
              )}

              {clinic?.lat && clinic?.long && (
                <button
                  type="button"
                  onClick={() => openGoogleMaps(clinic.lat, clinic.long)}
                  className="cc-btn-lift inline-flex items-center justify-center gap-2 text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 px-4 py-3 min-h-[42px] rounded-xl border border-slate-200 shadow-xs whitespace-nowrap"
                >
                  <FaDirections className="text-blue-600 text-sm shrink-0" />
                  <span>Directions</span>
                </button>
              )}

              {services.length > 0 && (
                <a
                  href="#services-section"
                  className="cc-btn-lift sm:col-span-2 inline-flex items-center justify-center gap-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 px-5 py-3 min-h-[42px] rounded-xl shadow-xs whitespace-nowrap"
                >
                  <FaCalendarCheck className="text-xs shrink-0" />
                  <span>Book Appointment</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 sm:px-4 py-10 sm:py-7 space-y-10 sm:space-y-8">
        {/* Gallery & Facility Standards */}
        <section
          data-enter
          className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-4 shadow-xs"
        >
          <div className="flex flex-row lg:flex-col gap-8 lg:gap-6 items-start">
            {/* Gallery Left */}
            <div className="w-7/12 lg:w-full">
              <div className="cc-photo-frame h-96 md:h-72 sm:h-56 rounded-2xl bg-slate-100 border border-slate-200 mb-3 relative flex items-center justify-center">
                {photos.length > 0 ? (
                  <>
                    <img
                      src={photos[selectedPhoto] || photos[0]}
                      alt={clinic?.name || "Clinic Facility"}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-sm text-white text-[11px] font-medium px-3 py-1 rounded-full">
                      Photo {selectedPhoto + 1} of {photos.length}
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center text-slate-400 gap-2">
                    <FaHospital className="text-4xl text-slate-300" />
                    <span className="text-xs font-medium">No clinic photos uploaded yet</span>
                  </div>
                )}
              </div>

              {photos.length > 1 && (
                <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
                  {photos.map((p, idx) => (
                    <button
                      key={`${p}-${idx}`}
                      type="button"
                      onClick={() => setSelectedPhoto(idx)}
                      className={`w-20 h-14 sm:w-16 sm:h-12 rounded-xl overflow-hidden shrink-0 border-2 transition-[border-color,opacity] duration-150 cursor-pointer ${
                        selectedPhoto === idx
                          ? "border-blue-600 opacity-100"
                          : "border-slate-200 opacity-60 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={p}
                        alt={`Clinic photo ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Live Clinic Overview Right (Dynamic from res.stats & res.clinic) */}
            <div className="w-5/12 lg:w-full flex flex-col justify-between self-stretch gap-5">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-100">
                  Clinic Overview
                </span>
                <h2 className="text-xl sm:text-lg font-bold text-slate-900 mt-3 mb-2">
                  Live Activity &amp; Details
                </h2>

                {/* Dynamic Stats Grid */}
                <div className="grid grid-cols-2 gap-3 mt-4">
                  <div className="bg-slate-50 rounded-xl border border-slate-200/70 p-4">
                    <span className="text-2xl font-bold text-blue-600 block tabular-nums">
                      {typeof stats?.totalServices === "number" ? stats.totalServices : services.length}
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      Services Offered
                    </span>
                  </div>
                  <div className="bg-slate-50 rounded-xl border border-slate-200/70 p-4">
                    <span className="text-2xl font-bold text-slate-900 block tabular-nums">
                      {typeof stats?.totalAppointments === "number" ? stats.totalAppointments : "—"}
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      Total Appointments
                    </span>
                  </div>
                  <div className="bg-slate-50 rounded-xl border border-slate-200/70 p-4">
                    <span className="text-2xl font-bold text-emerald-600 block tabular-nums">
                      {typeof stats?.todayAppointments === "number" ? stats.todayAppointments : "—"}
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      Today&apos;s Visits
                    </span>
                  </div>
                  <div className="bg-slate-50 rounded-xl border border-slate-200/70 p-4">
                    <span className="text-2xl font-bold text-slate-900 block tabular-nums">
                      {typeof stats?.upcomingAppointments === "number" ? stats.upcomingAppointments : "—"}
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      Upcoming Visits
                    </span>
                  </div>
                </div>

                {/* Dynamic Clinic Contact Metadata */}
                {(clinic?.contactNumber || clinic?.pincode || clinic?.state || clinic?.city) && (
                  <div className="mt-4 space-y-2.5 text-xs">
                    {clinic?.contactNumber && (
                      <div className="flex items-center justify-between gap-2 p-3 bg-white rounded-xl border border-slate-200/70">
                        <span className="text-slate-500 font-medium inline-flex items-center gap-2">
                          <FaPhoneAlt className="text-blue-600 text-[11px]" /> Phone
                        </span>
                        <a
                          href={`tel:${clinic.contactNumber}`}
                          className="font-semibold text-slate-900 hover:text-blue-600"
                        >
                          {clinic.contactNumber}
                        </a>
                      </div>
                    )}
                    {(clinic?.city || clinic?.state || clinic?.pincode) && (
                      <div className="flex items-center justify-between gap-2 p-3 bg-white rounded-xl border border-slate-200/70">
                        <span className="text-slate-500 font-medium inline-flex items-center gap-2">
                          <FaMapMarkerAlt className="text-blue-600 text-[11px]" /> Location
                        </span>
                        <span className="font-semibold text-slate-900 text-right truncate">
                          {[clinic?.city, clinic?.state, clinic?.pincode].filter(Boolean).join(", ")}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Resident Doctor (7 cols) & Operating Hours (5 cols) */}
        <div className="grid grid-cols-12 lg:grid-cols-1 gap-6 items-start">
          {doctor && (
            <div className="col-span-7 lg:col-span-1 bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-4 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-sm shrink-0">
                    <FaUserMd />
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Lead Consultant
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      Primary physician at this clinic
                    </p>
                  </div>
                </div>

                {doctor._id && (
                  <Link
                    to={`/doctor-details/${doctor._id}`}
                    className="t-learn inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700"
                  >
                    <span className="cc-underline">Full Profile</span>
                    <LearnChevron />
                  </Link>
                )}
              </div>

              <div className="flex flex-row sm:flex-col items-center sm:items-start gap-5 sm:gap-4">
                {doctor.profileUrl ? (
                  <img
                    src={doctor.profileUrl}
                    alt={doctor.name ? `Dr. ${doctor.name}` : "Doctor"}
                    className="w-24 h-24 sm:w-20 sm:h-20 rounded-2xl object-cover object-top border border-slate-200 shrink-0 bg-slate-100"
                  />
                ) : (
                  <div className="w-24 h-24 sm:w-20 sm:h-20 rounded-2xl bg-blue-100 text-blue-600 font-bold text-2xl flex items-center justify-center shrink-0">
                    {getInitials(doctor.name)}
                  </div>
                )}

                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-xl sm:text-lg font-bold text-slate-900">
                      Dr. {doctor.name}
                    </h4>
                    <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-100 inline-flex items-center gap-1">
                      <FaShieldAlt className="text-[8px]" /> Verified
                    </span>
                  </div>

                  {(doctor.specialization || doctor.degree) && (
                    <p className="text-xs font-semibold text-blue-600">
                      {[doctor.specialization, doctor.degree].filter(Boolean).join(" • ")}
                    </p>
                  )}

                  {doctor.experience && (
                    <p className="text-xs text-slate-500">
                      Experience:{" "}
                      <span className="font-semibold text-slate-800">
                        {doctor.experience} Years
                      </span>
                    </p>
                  )}
                </div>
              </div>

              {Array.isArray(doctor.highlights) && doctor.highlights.filter(Boolean).length > 0 && (
                <div className="mt-6 pt-5 border-t border-slate-100">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                    Clinical Focus &amp; Highlights
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {doctor.highlights.filter(Boolean).map((h, i) => (
                      <span
                        key={`${h}-${i}`}
                        className="bg-slate-50 text-slate-700 text-xs font-medium px-3 py-1.5 rounded-full border border-slate-200"
                      >
                        {h}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Weekly Operating Hours */}
          <div
            ref={scheduleRef}
            className={`${
              doctor ? "col-span-5" : "col-span-12"
            } lg:col-span-1 bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-4 shadow-xs`}
          >
            <div className="flex items-center gap-2.5 mb-5 pb-4 border-b border-slate-100">
              <span className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-sm shrink-0">
                <FaClock />
              </span>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Weekly Operating Hours
                </h3>
                <p className="text-[11px] text-slate-400">
                  Consultation timings across the week
                </p>
              </div>
            </div>

            <div className="space-y-2">
              {Array.isArray(clinic?.day) && clinic.day.length > 0 ? (
                clinic.day.map((dayItem, index) => {
                  const isToday =
                    dayItem.name?.toLowerCase() === currentDayName.toLowerCase();
                  const isClosed = dayItem.status === "closed";

                  return (
                    <div
                      key={dayItem.name || index}
                      className={`flex items-center justify-between gap-2 p-2.5 rounded-xl text-xs ${
                        isToday
                          ? "bg-blue-50/80 border border-blue-200 text-blue-950 font-bold"
                          : "bg-slate-50/70 border border-slate-100 text-slate-700"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{dayItem.name}</span>
                        {isToday && (
                          <span className="bg-blue-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-md">
                            Today
                          </span>
                        )}
                      </div>

                      <div className="text-right">
                        {isClosed ? (
                          <span className="text-rose-600 font-bold bg-rose-50 px-2 py-0.5 rounded-md border border-rose-100 text-[10px]">
                            Closed
                          </span>
                        ) : (
                          <span className="font-medium text-slate-800 tabular-nums">
                            {convertTo12Hour(dayItem.openingTime)} –{" "}
                            {convertTo12Hour(dayItem.closingTime)}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-xs text-slate-400 py-4 text-center">
                  Schedule details available at clinic reception.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Available Services Section */}
        <section id="services-section" className="pt-2">
          <div className="mb-6 sm:mb-4">
            <span className="text-xs font-bold uppercase tracking-widest text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-100">
              Treatments
            </span>
            <h2 className="text-2xl sm:text-xl font-bold text-slate-900 mt-2.5">
              Services Available at this Clinic
            </h2>
          </div>

          {services.length > 0 ? (
            <div className="grid grid-cols-3 lg:grid-cols-2 md:grid-cols-1 gap-5 sm:gap-3.5">
              {services.map((item) => (
                <div
                  key={item.serviceId}
                  className="cc-card-hover bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-4 shadow-xs hover:border-blue-300 hover:shadow-md flex flex-col justify-between h-full"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      {item.specialty && (
                        <span className="bg-blue-50 text-blue-700 text-xs font-semibold px-2.5 py-0.5 rounded-full border border-blue-100">
                          {item.specialty}
                        </span>
                      )}
                      {item.duration && (
                        <span className="text-xs text-slate-500 font-medium inline-flex items-center gap-1 ml-auto">
                          <FaClock className="text-[10px]" /> {item.duration} mins
                        </span>
                      )}
                    </div>

                    <h3 className="text-lg sm:text-base font-bold text-slate-900 mb-2">
                      {item.treatmentName}
                    </h3>

                    {item.description && (
                      <p className="text-xs text-slate-500 leading-relaxed line-clamp-3 mb-5">
                        {item.description}
                      </p>
                    )}
                  </div>

                  <div className="pt-4 mt-auto border-t border-slate-100 flex items-center justify-between gap-3">
                    {item.fees !== undefined && item.fees !== null ? (
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">
                          Fee
                        </span>
                        <span className="text-lg font-bold text-slate-900 tabular-nums">
                          ₹{item.fees}
                        </span>
                      </div>
                    ) : (
                      <span />
                    )}

                    <Link
                      to={`/user/book-appointment-form/${item.serviceId}`}
                      className="cc-btn-lift inline-flex items-center justify-center gap-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 px-4 py-2.5 min-h-[40px] rounded-xl shadow-xs"
                    >
                      <FaCalendarCheck className="text-xs" />
                      <span>Book Now</span>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
              No services listed for this clinic yet.
            </div>
          )}
        </section>

        {/* Location Map Section */}
        {clinic?.lat && clinic?.long && (
          <section className="pt-2">
            <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-4 shadow-xs overflow-hidden">
              <div className="flex flex-row sm:flex-col items-center sm:items-start justify-between gap-3 mb-4">
                <div>
                  <h3 className="text-lg sm:text-base font-bold text-slate-900">
                    Location &amp; Access
                  </h3>
                  {fullAddress && (
                    <p className="text-xs text-slate-500 mt-0.5">{fullAddress}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => openGoogleMaps(clinic.lat, clinic.long)}
                  className="t-learn inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 shrink-0 cursor-pointer"
                >
                  <span className="cc-underline">Open Google Maps</span>
                  <LearnChevron />
                </button>
              </div>

              <div className="w-full h-80 sm:h-64 rounded-xl overflow-hidden border border-slate-200">
                <iframe
                  title="Clinic Location"
                  src={`https://maps.google.com/maps?width=600&height=400&hl=en&q=${clinic.lat},${clinic.long}&t=&z=14&ie=UTF8&iwloc=B&output=embed`}
                  width="100%"
                  height="100%"
                  allowFullScreen=""
                  loading="lazy"
                  className="border-0"
                />
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default AboutClinic;
