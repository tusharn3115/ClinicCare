import React, { useEffect, useState } from "react";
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
  FaStar,
  FaHospital,
  FaCheckCircle,
  FaRegHospital,
  FaStethoscope,
} from "react-icons/fa";
import { MdOutlineMedicalServices, MdOutlineHealthAndSafety, MdVerified } from "react-icons/md";
import { HiOutlineSparkles, HiOutlineBuildingOffice2 } from "react-icons/hi2";
import { BsClockHistory, BsTelephone } from "react-icons/bs";
import { getClinicDetailsByIdApi } from "../../Utils/services/apis/CommonApi";
import { hideLoader, showLoader } from "../../redux/Slices/LoaderState";
import { showAlert } from "../../redux/Slices/AlertToggleState";
import { useDispatch } from "react-redux";

const clinicAmenities = [
  { icon: MdOutlineHealthAndSafety, label: "NABH Protocol Sterilization" },
  { icon: FaStethoscope, label: "Advanced Diagnostics Onsite" },
  { icon: MdVerified, label: "Certified & Verified Doctors" },
  { icon: FaCalendarCheck, label: "Online Prior Bookings" },
];

const AboutClinic = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [clinic, setClinic] = useState(null);
  const [doctor, setDoctor] = useState(null);
  const [services, setServices] = useState([]);
  const [stats, setStats] = useState({});
  const [selectedPhoto, setSelectedPhoto] = useState(0);

  const fetchClinicData = async () => {
    try {
      dispatch(showLoader());
      const res = await getClinicDetailsByIdApi(id);
      if (res?.status) {
        setClinic(res.clinic || {});
        setDoctor(res.doctor || {});
        setServices(res.services || []);
        setStats(res.stats || {});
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
    fetchClinicData();
  }, [id]);

  const convertTo12Hour = (time24) => {
    if (!time24) return "";
    const [hours, minutes] = time24.split(":");
    let h = parseInt(hours, 10);
    const ampm = h >= 12 ? "PM" : "AM";
    h = h % 12 || 12;
    return `${h < 10 ? "0" : ""}${h}:${minutes} ${ampm}`;
  };

  const openGoogleMaps = (lat, lng) => {
    if (!lat || !lng) return;
    const url = `https://www.google.com/maps?q=${lat},${lng}`;
    window.open(url, "_blank");
  };

  const currentDayName = new Date().toLocaleDateString("en-US", {
    weekday: "long",
  });

  const todaySchedule = clinic?.day?.find(
    (d) => d.name?.toLowerCase() === currentDayName.toLowerCase()
  );

  const photos = clinic?.clinicPhotos?.length
    ? clinic.clinicPhotos
    : [
        "https://images.pexels.com/photos/668298/pexels-photo-668298.jpeg?auto=compress&cs=tinysrgb&w=1200",
        "https://images.pexels.com/photos/236380/pexels-photo-236380.jpeg?auto=compress&cs=tinysrgb&w=800",
        "https://images.pexels.com/photos/305565/pexels-photo-305565.jpeg?auto=compress&cs=tinysrgb&w=800",
      ];

  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans text-slate-800 pb-24">
      {/* Top Header & Breadcrumb */}
      <section className="bg-white border-b border-slate-200/80 pt-8 pb-10">
        <div className="max-w-7xl mx-auto px-6">
          {/* Breadcrumb row */}
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-blue-600 transition-colors bg-slate-50 hover:bg-slate-100 px-3.5 py-2 rounded-xl border border-slate-200 shadow-xs"
            >
              <FaChevronLeft className="text-[10px]" /> Back
            </button>

            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                Verified Tricity Healthcare Center
              </span>
            </div>
          </div>

          {/* Main Clinic Header Banner */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-bold uppercase tracking-widest text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-100">
                  {clinic?.city || "Tricity"} Practice
                </span>
                <span className="text-xs text-slate-400 font-medium">
                  ID: #{id ? id.slice(-6).toUpperCase() : "CLN-2026"}
                </span>
              </div>

              <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight mb-2.5">
                {clinic?.name || "Specialist Clinic"}
              </h1>

              {/* Location & Operating Hours quick tags */}
              <div className="flex flex-wrap items-center gap-y-2 gap-x-5 text-xs text-slate-600 font-medium">
                <span className="flex items-center gap-1.5 text-slate-700">
                  <FaMapMarkerAlt className="text-blue-600 text-xs" />
                  {clinic?.address || clinic?.city}, {clinic?.city || "Chandigarh"},{" "}
                  {clinic?.state || "India"}
                </span>

                <span className="flex items-center gap-1.5 text-slate-700">
                  <BsClockHistory className="text-blue-600 text-xs" />
                  Today:{" "}
                  {todaySchedule?.status === "closed" ? (
                    <span className="text-rose-600 font-bold">Closed Today</span>
                  ) : (
                    <span className="text-emerald-700 font-bold">
                      Open ({convertTo12Hour(todaySchedule?.openingTime)} -{" "}
                      {convertTo12Hour(todaySchedule?.closingTime)})
                    </span>
                  )}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3">
              {clinic?.contactNumber && (
                <a
                  href={`tel:${clinic.contactNumber}`}
                  className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 px-4 py-3 rounded-xl border border-slate-200 transition-colors shadow-xs"
                >
                  <FaPhoneAlt className="text-blue-600 text-xs" />
                  <span>{clinic.contactNumber}</span>
                </a>
              )}

              {clinic?.lat && clinic?.long && (
                <button
                  onClick={() => openGoogleMaps(clinic.lat, clinic.long)}
                  className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 px-4 py-3 rounded-xl border border-slate-200 transition-all shadow-xs"
                >
                  <FaDirections className="text-blue-600 text-sm" />
                  <span>Get Directions</span>
                </button>
              )}

              {services?.length > 0 && (
                <a
                  href="#services-section"
                  className="inline-flex items-center gap-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 px-5 py-3 rounded-xl shadow-sm hover:shadow-md transition-all"
                >
                  <FaCalendarCheck className="text-xs" />
                  <span>Book Appointment</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="max-w-7xl mx-auto px-6 py-10 space-y-12">
        {/* Gallery & Facility Amenities Strip */}
        <section className="bg-white rounded-3xl border border-slate-200/80 p-6 md:p-8 shadow-sm">
          <div className="flex flex-col lg:flex-row gap-8 items-start">
            {/* Gallery Left (8 cols) */}
            <div className="w-full lg:w-7/12">
              <div className="h-80 md:h-96 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 mb-3 relative">
                <img
                  src={photos[selectedPhoto] || photos[0]}
                  alt="Clinic Facility"
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-md text-white text-[11px] font-medium px-3 py-1 rounded-full">
                  Photo {selectedPhoto + 1} of {photos.length}
                </div>
              </div>

              {/* Thumbnails */}
              {photos.length > 1 && (
                <div className="flex items-center gap-3 overflow-x-auto pb-1">
                  {photos.map((p, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedPhoto(idx)}
                      className={`w-20 h-14 rounded-xl overflow-hidden flex-shrink-0 border-2 transition-all cursor-pointer ${
                        selectedPhoto === idx
                          ? "border-blue-600 ring-2 ring-blue-100 scale-102"
                          : "border-slate-200 opacity-60 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={p}
                        alt={`Thumb ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Facility Highlights Right (4 cols) */}
            <div className="w-full lg:w-5/12 flex flex-col justify-between self-stretch space-y-6">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-100">
                  Facility Standards
                </span>
                <h3 className="text-xl font-bold text-slate-900 mt-2 mb-3">
                  Modern Healthcare Infrastructure
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Equipped with modern sterilization systems, comfortable patient consultation suites, and digital medical records for seamless patient care.
                </p>

                {/* Amenity checklist */}
                <div className="mt-6 space-y-3">
                  {clinicAmenities.map((item, i) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={i}
                        className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200/60"
                      >
                        <div className="w-7 h-7 rounded-lg bg-white text-blue-600 flex items-center justify-center text-xs shadow-xs border border-slate-200">
                          <Icon />
                        </div>
                        <span className="text-xs font-semibold text-slate-800">
                          {item.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Consultation Guarantee Tag */}
              <div className="bg-blue-50/70 p-4 rounded-2xl border border-blue-100 flex items-center gap-3">
                <MdVerified className="text-blue-600 text-2xl flex-shrink-0" />
                <p className="text-[11px] text-blue-900 font-medium">
                  Verified medical practitioners registered with respective state medical councils.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 2-Column Section: Resident Physician (Left) & Working Hours (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Resident Doctor Profile (7 cols) */}
          {doctor && (
            <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/80 p-6 md:p-8 shadow-sm">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-sm">
                    <FaUserMd />
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Lead Consultant &amp; Physician
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      Primary healthcare provider at this center
                    </p>
                  </div>
                </div>

                {doctor._id && (
                  <Link
                    to={`/doctor-details/${doctor._id}`}
                    className="text-xs font-bold text-blue-600 hover:text-blue-700 underline"
                  >
                    Full Profile →
                  </Link>
                )}
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
                <img
                  src={
                    doctor.profileUrl ||
                    "https://images.pexels.com/photos/8376277/pexels-photo-8376277.jpeg?auto=compress&cs=tinysrgb&w=300"
                  }
                  alt={doctor.name || "Doctor"}
                  className="w-24 h-24 rounded-2xl object-cover object-top ring-2 ring-slate-100 border border-slate-200 flex-shrink-0"
                />

                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <h4 className="text-xl font-bold text-slate-900">
                      Dr. {doctor.name}
                    </h4>
                    <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-100 flex items-center gap-1">
                      <FaShieldAlt className="text-[8px]" /> Verified
                    </span>
                  </div>

                  <p className="text-xs font-semibold text-blue-600">
                    {doctor.specialization}
                    {doctor.degree && (
                      <span className="text-slate-400 font-normal">
                        {" "}
                        • {doctor.degree}
                      </span>
                    )}
                  </p>

                  <p className="text-xs text-slate-500">
                    Experience:{" "}
                    <span className="font-semibold text-slate-800">
                      {doctor.experience || "10+"} Years
                    </span>
                  </p>
                </div>
              </div>

              {/* Highlights tags */}
              {doctor.highlights && doctor.highlights.length > 0 && (
                <div className="mt-6 pt-5 border-t border-slate-100">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                    Clinical Focus &amp; Highlights
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {doctor.highlights.map((h, i) => (
                      <span
                        key={i}
                        className="bg-slate-50 text-slate-700 text-xs font-medium px-3 py-1 rounded-full border border-slate-200"
                      >
                        {h}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Operating Hours (5 cols) */}
          <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/80 p-6 md:p-8 shadow-sm">
            <div className="flex items-center gap-2.5 mb-5 pb-4 border-b border-slate-100">
              <span className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-sm">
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
              {clinic?.day && Array.isArray(clinic.day) && clinic.day.length > 0 ? (
                clinic.day.map((dayItem, index) => {
                  const isToday =
                    dayItem.name?.toLowerCase() === currentDayName.toLowerCase();
                  const isClosed = dayItem.status === "closed";

                  return (
                    <div
                      key={index}
                      className={`flex items-center justify-between p-2.5 rounded-xl text-xs transition-colors ${
                        isToday
                          ? "bg-blue-50/80 border border-blue-200 text-blue-950 font-bold"
                          : "bg-slate-50/60 border border-slate-100 text-slate-700"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{dayItem.name}</span>
                        {isToday && (
                          <span className="bg-blue-600 text-white text-[9px] font-bold px-1.5 py-0.2 rounded-md">
                            Today
                          </span>
                        )}
                      </div>

                      <div>
                        {isClosed ? (
                          <span className="text-rose-500 font-bold bg-rose-50 px-2 py-0.5 rounded-md border border-rose-100 text-[10px]">
                            Closed
                          </span>
                        ) : (
                          <span className="font-medium text-slate-800">
                            {convertTo12Hour(dayItem.openingTime)} -{" "}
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
        <section id="services-section" className="pt-4">
          <div className="flex items-center justify-between mb-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-100">
                Specialized Treatments
              </span>
              <h2 className="text-2xl font-bold text-slate-900 mt-2">
                Services Available at this Practice
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((item) => (
              <div
                key={item.serviceId}
                className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:border-blue-500 hover:shadow-md transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="bg-blue-50 text-blue-700 text-xs font-semibold px-2.5 py-0.5 rounded-full border border-blue-100">
                      {item.specialty || "Specialty Care"}
                    </span>
                    <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
                      <FaClock className="text-[10px]" /> {item.duration || 30} mins
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 mb-2">
                    {item.treatmentName}
                  </h3>

                  <p className="text-xs text-slate-500 leading-relaxed line-clamp-3 mb-6">
                    {item.description ||
                      "Complete clinical evaluation, specialist consultation, and individualized treatment management."}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">
                      Consultation Fee
                    </span>
                    <span className="text-xl font-extrabold text-blue-600">
                      ₹{item.fees}
                    </span>
                  </div>

                  <Link
                    to={`/user/book-appointment-form/${item.serviceId}`}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 px-4 py-2.5 rounded-xl shadow-xs transition-colors"
                  >
                    <FaCalendarCheck className="text-xs" />
                    <span>Book Now</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Location Map Section */}
        {clinic?.lat && clinic?.long && (
          <section className="pt-4">
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 md:p-8 shadow-sm overflow-hidden">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Location &amp; Access
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {clinic.address}, {clinic.city}
                  </p>
                </div>
                <button
                  onClick={() => openGoogleMaps(clinic.lat, clinic.long)}
                  className="text-xs font-bold text-blue-600 hover:text-blue-700 underline flex items-center gap-1 cursor-pointer"
                >
                  Open Google Maps <FaDirections className="text-xs" />
                </button>
              </div>

              <div className="w-full h-80 rounded-2xl overflow-hidden border border-slate-200">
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
