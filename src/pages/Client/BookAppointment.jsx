import React, { useEffect, useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaMapMarkerAlt,
  FaStar,
  FaShieldAlt,
  FaCalendarCheck,
  FaStethoscope,
} from "react-icons/fa";
import { BsCalendarDate } from "react-icons/bs";
import { FiSearch, FiX } from "react-icons/fi";
import { getUniqueCitiesApi } from "../../Utils/services/apis/CommonApi";
import { hideLoader, showLoader } from "../../redux/Slices/LoaderState";
import { useDispatch } from "react-redux";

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

const BookAppointment = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [data, setData] = useState([]);
  const [cities, setCities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCity, setSelectedCity] = useState("all");
  const [selectedSpecialty, setSelectedSpecialty] = useState("all");

  const fetchInitialData = async () => {
    setIsLoading(true);
    dispatch(showLoader());
    try {
      const res = await getUniqueCitiesApi();
      if (res?.success && res?.data) {
        setCities(Array.isArray(res.data.cities) ? res.data.cities.filter(Boolean) : []);
        setData(Array.isArray(res.data.doctors) ? res.data.doctors : []);
      } else {
        setCities([]);
        setData([]);
      }
    } catch (error) {
      console.error(error);
      setCities([]);
      setData([]);
    } finally {
      setIsLoading(false);
      dispatch(hideLoader());
    }
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchInitialData();
  }, []);

  const clearAllFilters = () => {
    setSearchTerm("");
    setSelectedCity("all");
    setSelectedSpecialty("all");
  };

  // Derive unique specialties dynamically from API data
  const dynamicSpecialties = useMemo(() => {
    const set = new Set();
    data.forEach((item) => {
      const raw =
        item.specialty ||
        (item.services && (item.services.specialty || item.services[0]?.specialty)) ||
        item.specialization?.split("&")[0];
      const cleaned = raw?.trim();
      if (cleaned) set.add(cleaned);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [data]);

  // Client-side search combined with active filter selections
  const filteredData = useMemo(() => {
    return data.filter((item) => {
      const name = (item.doctorName || item.name || "").toLowerCase();
      const clinicName = (item.clinic?.name || "").toLowerCase();
      const clinicAddr = (item.clinic?.address || "").toLowerCase();
      const clinicCity = (item.clinic?.city || "").toLowerCase();
      const treatment = (
        item.treatmentName ||
        (item.services && (item.services.treatmentName || item.services[0]?.treatmentName)) ||
        ""
      ).toLowerCase();
      const spec = (
        item.specialty ||
        item.specialization ||
        (item.services && (item.services.specialty || item.services[0]?.specialty)) ||
        ""
      ).toLowerCase();

      let matchesSearch = true;
      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase();
        matchesSearch =
          name.includes(term) ||
          clinicName.includes(term) ||
          clinicAddr.includes(term) ||
          clinicCity.includes(term) ||
          treatment.includes(term) ||
          spec.includes(term);
      }

      let matchesCity = true;
      if (selectedCity !== "all") {
        const cityLower = selectedCity.toLowerCase();
        matchesCity =
          clinicCity.includes(cityLower) || clinicAddr.includes(cityLower);
      }

      let matchesSpecialty = true;
      if (selectedSpecialty !== "all") {
        const specLower = selectedSpecialty.toLowerCase();
        matchesSpecialty =
          spec.includes(specLower) || treatment.includes(specLower);
      }

      return matchesSearch && matchesCity && matchesSpecialty;
    });
  }, [data, searchTerm, selectedCity, selectedSpecialty]);

  const hasActiveFilters =
    selectedCity !== "all" || selectedSpecialty !== "all" || searchTerm.trim() !== "";

  return (
    <div className="font-sans text-gray-800 bg-slate-50/60 min-h-screen pb-20 sm:pb-14 overflow-x-hidden">
      {/* Hero / Header Section */}
      <section className="pt-14 pb-10 lg:pt-12 sm:pt-8 sm:pb-6 bg-white border-b border-gray-200/80">
        <div className="max-w-7xl mx-auto px-6 sm:px-4 text-center">
          <p className="text-blue-600 font-bold text-sm sm:text-xs tracking-widest uppercase mb-2">
            Online Appointment Booking
          </p>
          <h1 className="text-4xl lg:text-3xl sm:text-2xl font-bold text-gray-900 mb-3 tracking-tight">
            Find the Right Doctor for Your Care
          </h1>
          <p className="text-gray-500 text-base sm:text-sm max-w-2xl mx-auto leading-relaxed mb-7 sm:mb-5">
            Filter by city, treatment, and specialty to book directly with verified doctors near you.
          </p>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto relative mb-6 sm:mb-4">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by doctor, clinic, treatment, or specialty..."
              aria-label="Search doctors and treatments"
              className="w-full min-h-[46px] bg-white border border-gray-300 rounded-full pl-11 pr-11 py-2.5 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-[border-color,box-shadow] duration-150 shadow-xs"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 w-9 h-9 rounded-full flex items-center justify-center"
              >
                <FiX className="text-base" />
              </button>
            )}
          </div>

          {/* Dynamic Filter Container */}
          {(cities.length > 0 || dynamicSpecialties.length > 0 || hasActiveFilters) && (
            <div className="max-w-4xl mx-auto bg-slate-50/90 border border-gray-200/90 rounded-2xl p-4 sm:p-3.5 space-y-3.5 sm:space-y-3 shadow-xs text-left">
              {/* 1. Location Filter Row */}
              {cities.length > 0 && (
                <div className="flex flex-row sm:flex-col items-center sm:items-start gap-3 sm:gap-2">
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-wider min-w-[92px] flex items-center gap-1.5 shrink-0">
                    <FaMapMarkerAlt className="text-blue-600 text-xs" /> Location
                  </span>
                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full sm:overflow-x-auto sm:no-scrollbar sm:pb-0.5">
                    <button
                      type="button"
                      onClick={() => setSelectedCity("all")}
                      className={`cc-icon-badge px-3.5 py-2 min-h-[36px] rounded-full text-xs font-semibold whitespace-nowrap shrink-0 ${
                        selectedCity === "all"
                          ? "bg-blue-600 text-white shadow-xs"
                          : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-200"
                      }`}
                    >
                      All Cities
                    </button>
                    {cities.map((city) => {
                      const isActive = selectedCity === city;
                      return (
                        <button
                          key={city}
                          type="button"
                          onClick={() => setSelectedCity(city)}
                          className={`cc-icon-badge px-3.5 py-2 min-h-[36px] rounded-full text-xs font-semibold whitespace-nowrap shrink-0 ${
                            isActive
                              ? "bg-blue-600 text-white shadow-xs"
                              : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-200"
                          }`}
                        >
                          {city}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Divider */}
              {cities.length > 0 && dynamicSpecialties.length > 0 && (
                <div className="border-t border-gray-200/80" />
              )}

              {/* 2. Specialty Filter Row */}
              {dynamicSpecialties.length > 0 && (
                <div className="flex flex-row sm:flex-col items-center sm:items-start gap-3 sm:gap-2">
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-wider min-w-[92px] flex items-center gap-1.5 shrink-0">
                    <FaStethoscope className="text-blue-600 text-xs" /> Specialty
                  </span>
                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full sm:overflow-x-auto sm:no-scrollbar sm:pb-0.5">
                    <button
                      type="button"
                      onClick={() => setSelectedSpecialty("all")}
                      className={`cc-icon-badge px-3.5 py-2 min-h-[36px] rounded-full text-xs font-semibold whitespace-nowrap shrink-0 ${
                        selectedSpecialty === "all"
                          ? "bg-blue-600 text-white shadow-xs"
                          : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-200"
                      }`}
                    >
                      All Specialties
                    </button>
                    {dynamicSpecialties.map((spec) => {
                      const isActive = selectedSpecialty === spec;
                      return (
                        <button
                          key={spec}
                          type="button"
                          onClick={() => setSelectedSpecialty(spec)}
                          className={`cc-icon-badge px-3.5 py-2 min-h-[36px] rounded-full text-xs font-semibold whitespace-nowrap shrink-0 ${
                            isActive
                              ? "bg-blue-600 text-white shadow-xs"
                              : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-200"
                          }`}
                        >
                          {spec}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Active Filters Summary & Reset */}
              {hasActiveFilters && (
                <div className="pt-2.5 border-t border-gray-200/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-1.5 text-gray-500">
                    <span>Active:</span>
                    {selectedCity !== "all" && (
                      <span className="bg-blue-100/70 text-blue-800 font-semibold px-2 py-0.5 rounded-full">
                        {selectedCity}
                      </span>
                    )}
                    {selectedSpecialty !== "all" && (
                      <span className="bg-blue-100/70 text-blue-800 font-semibold px-2 py-0.5 rounded-full">
                        {selectedSpecialty}
                      </span>
                    )}
                    {searchTerm.trim() && (
                      <span className="bg-gray-200/80 text-gray-700 font-semibold px-2 py-0.5 rounded-full">
                        “{searchTerm.trim()}”
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="font-semibold text-rose-600 hover:text-rose-700 underline underline-offset-2 min-h-[32px]"
                  >
                    Reset filters
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Doctor Cards Grid Section */}
      <section className="py-12 sm:py-8">
        <div className="max-w-7xl mx-auto px-6 sm:px-4">
          {/* Section Header */}
          <div className="flex items-center justify-between gap-3 mb-7 sm:mb-5">
            <div>
              <h2 className="text-2xl sm:text-xl font-bold text-gray-900">
                Available Doctors
              </h2>
              <p className="text-sm sm:text-xs text-gray-500 mt-0.5">
                {isLoading ? (
                  "Loading available doctors..."
                ) : (
                  <>
                    Showing <span className="font-semibold text-gray-800">{filteredData.length}</span> verified doctor{filteredData.length !== 1 ? "s" : ""}
                  </>
                )}
              </p>
            </div>
          </div>

          {/* Loading Skeletons */}
          {isLoading ? (
            <div className="grid grid-cols-3 lg:grid-cols-2 md:grid-cols-1 gap-6 sm:gap-4">
              {[0, 1, 2].map((skeleton) => (
                <div
                  key={skeleton}
                  className="bg-white border border-gray-200/80 rounded-2xl overflow-hidden animate-pulse"
                >
                  <div className="h-56 sm:h-48 w-full bg-slate-200" />
                  <div className="p-6 sm:p-4 space-y-3">
                    <div className="h-5 w-40 bg-slate-200 rounded" />
                    <div className="h-3.5 w-28 bg-slate-100 rounded" />
                    <div className="h-14 w-full bg-slate-100 rounded-xl" />
                    <div className="grid grid-cols-2 gap-2.5 pt-2">
                      <div className="h-10 bg-slate-100 rounded-lg" />
                      <div className="h-10 bg-slate-200 rounded-lg" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredData.length > 0 ? (
            <div className="grid grid-cols-3 lg:grid-cols-2 md:grid-cols-1 gap-6 sm:gap-4">
              {filteredData.map((doctor, index) => {
                const doctorId = doctor.doctorId || doctor._id;
                const doctorName = doctor.doctorName || doctor.name;
                const serviceId =
                  doctor.serviceId ||
                  (doctor.services && (doctor.services.serviceId || doctor.services[0]?._id));
                const treatmentName =
                  doctor.treatmentName ||
                  (doctor.services && (doctor.services.treatmentName || doctor.services[0]?.treatmentName));
                const specialtyName =
                  doctor.specialty ||
                  (doctor.services && (doctor.services.specialty || doctor.services[0]?.specialty)) ||
                  doctor.specialization;
                const specialtyLabel = specialtyName
                  ? specialtyName.split("&")[0].trim()
                  : "";
                const fees = doctor.fees ?? doctor.services?.[0]?.fees;
                const numericRating =
                  typeof doctor.avgRating === "number" ? doctor.avgRating : null;

                return (
                  <div
                    key={`${doctorId || index}-${serviceId || "default"}`}
                    className="cc-card-hover bg-white border border-gray-200/90 rounded-2xl overflow-hidden hover:border-blue-300 hover:shadow-[0_12px_32px_rgba(15,23,42,0.08)] flex flex-col group shadow-xs"
                  >
                    {/* Top Image Container */}
                    <div className="cc-photo-frame relative h-56 sm:h-48 w-full bg-slate-100 border-b border-gray-100 flex items-center justify-center">
                      {doctor.profileUrl ? (
                        <img
                          src={doctor.profileUrl}
                          alt={`Dr. ${doctorName || "Doctor"}`}
                          className="w-full h-full object-cover object-top"
                        />
                      ) : (
                        <div className="w-20 h-20 rounded-full bg-blue-100 text-blue-600 font-bold text-2xl flex items-center justify-center">
                          {getInitials(doctorName)}
                        </div>
                      )}

                      {/* Specialization Badge */}
                      {specialtyLabel && (
                        <div className="absolute top-3 left-3 max-w-[65%]">
                          <span className="inline-block truncate max-w-full bg-white/95 backdrop-blur-sm text-blue-700 font-semibold text-xs px-3 py-1 rounded-full shadow-sm border border-gray-200/80">
                            {specialtyLabel}
                          </span>
                        </div>
                      )}

                      {/* Rating Badge */}
                      {numericRating !== null && (
                        <div className="absolute top-3 right-3">
                          <Link
                            to={`/show-ratings/${doctorId}?limit=10&sortBy=latest`}
                            className="bg-white/95 backdrop-blur-sm text-gray-900 font-bold text-xs px-2.5 py-1 rounded-full inline-flex items-center gap-1 shadow-sm border border-gray-200/80 hover:text-blue-600"
                          >
                            <FaStar className="text-amber-400 text-xs" />
                            <span>{numericRating.toFixed(1)}</span>
                          </Link>
                        </div>
                      )}
                    </div>

                    {/* Card Body */}
                    <div className="p-6 sm:p-4 flex-1 flex flex-col">
                      <div className="mb-2.5">
                        <Link to={`/doctor-details/${doctorId}`}>
                          <h3 className="text-xl sm:text-lg font-bold text-gray-900 group-hover:text-blue-600 transition-colors duration-150 line-clamp-1">
                            Dr. {doctorName}
                          </h3>
                        </Link>
                        {doctor.degree && (
                          <p className="text-xs text-gray-500 font-medium mt-0.5 line-clamp-1">
                            {doctor.degree}
                          </p>
                        )}
                      </div>

                      {/* Experience & Verified Tag */}
                      <div className="flex flex-wrap items-center gap-2 text-xs text-gray-600 mb-4 sm:mb-3">
                        {doctor.experience && (
                          <span className="bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded-full font-medium border border-blue-100">
                            {doctor.experience} Years Exp.
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full font-medium border border-emerald-100">
                          <FaShieldAlt className="text-[11px] text-emerald-600" /> Verified
                        </span>
                      </div>

                      {/* Clinic Info Box */}
                      <div className="bg-slate-50 rounded-xl p-3 border border-gray-200/80 mb-4">
                        <p className="text-sm font-bold text-gray-900 line-clamp-1">
                          {doctor.clinic?.name || "Partner Clinic"}
                        </p>
                        {(doctor.clinic?.address || doctor.clinic?.city) && (
                          <p className="text-xs text-gray-500 flex items-center gap-1.5 mt-1 line-clamp-1">
                            <FaMapMarkerAlt className="text-blue-600 text-xs shrink-0" />
                            <span>
                              {[doctor.clinic?.address, doctor.clinic?.city]
                                .filter(Boolean)
                                .join(", ")}
                            </span>
                          </p>
                        )}
                      </div>

                      {/* Treatment & Pricing */}
                      <div className="mt-auto pt-3.5 border-t border-gray-100 flex items-center justify-between gap-2 mb-4">
                        <div className="min-w-0 flex-1">
                          <p className="text-[11px] text-gray-400 font-medium uppercase tracking-wider">
                            Treatment
                          </p>
                          <p className="text-xs text-gray-800 font-semibold line-clamp-1 mt-0.5">
                            {treatmentName || "Consultation"}
                          </p>
                        </div>
                        {fees !== undefined && fees !== null && (
                          <div className="text-right shrink-0">
                            <p className="text-[11px] text-gray-400 font-medium uppercase tracking-wider">
                              Fee
                            </p>
                            <p className="text-base font-bold text-gray-900 tabular-nums">
                              ₹{fees}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="grid grid-cols-2 gap-2.5">
                        <Link
                          to={`/doctor-details/${doctorId}`}
                          className="cc-btn-lift text-center bg-white hover:bg-gray-50 text-gray-700 font-semibold text-xs py-2.5 px-3 min-h-[42px] rounded-xl border border-gray-300 inline-flex items-center justify-center"
                        >
                          View Profile
                        </Link>
                        <Link
                          to={
                            serviceId
                              ? `/user/book-appointment-form/${serviceId}`
                              : `/service-plans/${doctorId}`
                          }
                          className="cc-btn-lift text-center bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs py-2.5 px-3 min-h-[42px] rounded-xl shadow-xs inline-flex items-center justify-center gap-1.5"
                        >
                          <FaCalendarCheck className="text-xs" />
                          <span>Book Now</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* Empty State */
            <div className="text-center py-14 px-6 bg-white rounded-2xl border border-gray-200 max-w-lg mx-auto shadow-xs">
              <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center text-2xl mx-auto mb-4 border border-blue-100">
                <FaStethoscope />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-1">
                No Doctors Found
              </h3>
              <p className="text-gray-500 text-sm mb-6 max-w-sm mx-auto">
                No doctors matched your current search and filter criteria. Try resetting your filters.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="cc-btn-lift bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm px-6 py-2.5 min-h-[44px] rounded-xl shadow-xs"
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="py-10 sm:py-6 max-w-7xl mx-auto px-6 sm:px-4">
        <div className="bg-blue-600 rounded-2xl flex flex-row md:flex-col items-center justify-between gap-8 md:gap-6 p-10 lg:p-8 sm:p-6 relative overflow-hidden shadow-md">
          <div className="absolute top-0 right-0 -mt-20 -mr-20 w-64 h-64 bg-blue-500 rounded-full opacity-50 blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-64 h-64 bg-blue-700 rounded-full opacity-50 blur-3xl pointer-events-none" />

          <div className="flex flex-row md:flex-col items-center md:text-center gap-5 sm:gap-3.5 relative z-10">
            <div className="w-14 h-14 sm:w-12 sm:h-12 rounded-full bg-white flex items-center justify-center text-blue-600 text-xl shrink-0 shadow-xs">
              <BsCalendarDate />
            </div>
            <div>
              <h3 className="text-2xl lg:text-xl font-bold text-white mb-1">
                Need Help Finding a Clinic?
              </h3>
              <p className="text-blue-100 text-sm sm:text-xs max-w-lg">
                View all nearby clinics on the interactive map or browse our full specialist directory.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate("/our-doctors")}
            className="t-learn cc-btn-lift relative z-10 bg-white hover:bg-gray-50 text-blue-600 px-7 py-3 min-h-[44px] sm:w-full rounded-xl inline-flex items-center justify-center gap-2 font-bold whitespace-nowrap shadow-md text-sm shrink-0"
          >
            <span>All Doctors</span>
            <LearnChevron />
          </button>
        </div>
      </section>
    </div>
  );
};

export default BookAppointment;
