import React, { useEffect, useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaMapMarkerAlt,
  FaStar,
  FaShieldAlt,
  FaCalendarCheck,
  FaStethoscope,
  FaChevronRight,
} from "react-icons/fa";
import { BsCalendarDate } from "react-icons/bs";
import { FiSearch, FiX } from "react-icons/fi";
import {
  getUniqueCitiesApi,
  getTreatmentNamesByCityApi,
  getSpecialtiesByTreatmentApi,
  getDoctorsByCityTreatmentAndSpecialtyApi,
} from "../../Utils/services/apis/CommonApi";
import { hideLoader, showLoader } from "../../redux/Slices/LoaderState";
import { useDispatch } from "react-redux";

const specialtiesList = [
  { label: "All Specialists", value: "all" },
  { label: "Cardiology", value: "Cardiology" },
  { label: "Dermatology", value: "Dermatology" },
  { label: "Pediatrics", value: "Pediatrics" },
  { label: "Orthopedics", value: "Orthopedics" },
  { label: "Neurology", value: "Neurology" },
];

const BookAppointment = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [data, setData] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [cities, setCities] = useState([]);
  const [selectedCity, setSelectedCity] = useState("all");
  const [selectedSpecialty, setSelectedSpecialty] = useState("all");

  const fetchInitialData = async () => {
    dispatch(showLoader());
    try {
      const res = await getUniqueCitiesApi();
      if (res?.success) {
        setCities(res.data.cities || ["Chandigarh", "Panchkula"]);
        setData(res.data.doctors || []);
      }
    } catch (error) {
      console.error(error);
    } finally {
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
    fetchInitialData();
  };

  // Client-side search combined with active API filter data
  const filteredData = useMemo(() => {
    return data.filter((item) => {
      const name = (item.doctorName || item.name || "").toLowerCase();
      const clinicName = (item.clinic?.name || "").toLowerCase();
      const clinicAddr = (item.clinic?.address || "").toLowerCase();
      const clinicCity = (item.clinic?.city || "").toLowerCase();
      const treatment = (
        item.treatmentName ||
        (item.services && item.services[0]?.treatmentName) ||
        item.services?.treatmentName ||
        ""
      ).toLowerCase();
      const spec = (
        item.specialty ||
        item.specialization ||
        (item.services && item.services[0]?.specialty) ||
        ""
      ).toLowerCase();

      // Search keyword filter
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

      // City filter
      let matchesCity = true;
      if (selectedCity !== "all") {
        const cityLower = selectedCity.toLowerCase();
        matchesCity =
          clinicCity.includes(cityLower) || clinicAddr.includes(cityLower);
      }

      // Specialty filter
      let matchesSpecialty = true;
      if (selectedSpecialty !== "all") {
        const specLower = selectedSpecialty.toLowerCase();
        matchesSpecialty =
          spec.includes(specLower) || treatment.includes(specLower);
      }

      return matchesSearch && matchesCity && matchesSpecialty;
    });
  }, [data, searchTerm, selectedCity, selectedSpecialty]);

  return (
    <div className="font-sans text-gray-800 bg-slate-50/60 min-h-screen pb-20">
      {/* Hero / Header Section */}
      <section className="pt-14 pb-10 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-blue-600 font-bold text-sm tracking-widest uppercase mb-2">
            Online Appointment Booking
          </p>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4 tracking-tight">
            Find the Right Doctor for Your Care
          </h1>
          <p className="text-gray-500 text-base md:text-lg max-w-2xl mx-auto leading-relaxed mb-8">
            Filter by city, treatment, and medical specialty to book with certified healthcare professionals in Chandigarh &amp; Panchkula.
          </p>

          {/* Minimal Search Bar */}
          <div className="max-w-2xl mx-auto relative mb-6">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by doctor name, clinic, treatment, condition..."
              className="w-full bg-white border border-gray-300 rounded-full pl-11 pr-10 py-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all shadow-sm font-medium"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1"
                title="Clear search"
              >
                <FiX className="text-base" />
              </button>
            )}
          </div>

          {/* Filter Container: Separated Location & Specialty */}
          <div className="max-w-3xl mx-auto bg-slate-50/80 border border-gray-200 rounded-2xl p-4 space-y-3.5 shadow-sm text-left">
            {/* 1. Location Filter Row */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider min-w-[90px] flex items-center gap-1.5">
                <FaMapMarkerAlt className="text-blue-600 text-xs" /> Location:
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { label: "All Tricity", value: "all" },
                  { label: "Chandigarh", value: "Chandigarh" },
                  { label: "Panchkula", value: "Panchkula" },
                ].map((loc) => {
                  const isActive = selectedCity === loc.value;
                  return (
                    <button
                      key={loc.value}
                      onClick={() => setSelectedCity(loc.value)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 flex items-center gap-1.5 ${
                        isActive
                          ? "bg-blue-600 text-white shadow-sm shadow-blue-600/30"
                          : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-200"
                      }`}
                    >
                      {loc.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Divider */}
            <div className="border-t border-gray-200/80" />

            {/* 2. Specialty Filter Row */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider min-w-[90px] flex items-center gap-1.5">
                <FaStethoscope className="text-blue-600 text-xs" /> Specialty:
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {specialtiesList.map((spec) => {
                  const isActive = selectedSpecialty === spec.value;
                  return (
                    <button
                      key={spec.value}
                      onClick={() => setSelectedSpecialty(spec.value)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${
                        isActive
                          ? "bg-blue-600 text-white shadow-sm shadow-blue-600/30"
                          : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-200"
                      }`}
                    >
                      {spec.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Filters Summary & Reset */}
            {(selectedCity !== "all" || selectedSpecialty !== "all" || searchTerm) && (
              <div className="pt-2 border-t border-gray-200/80 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-gray-500">
                  <span>Filtered:</span>
                  {selectedCity !== "all" && (
                    <span className="bg-blue-100/70 text-blue-800 font-bold px-2 py-0.5 rounded">
                      {selectedCity}
                    </span>
                  )}
                  {selectedSpecialty !== "all" && (
                    <span className="bg-blue-100/70 text-blue-800 font-bold px-2 py-0.5 rounded">
                      {selectedSpecialty}
                    </span>
                  )}
                </div>

                <button
                  onClick={clearAllFilters}
                  className="font-semibold text-red-500 hover:text-red-700 underline"
                >
                  Reset all filters
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Doctor Cards Grid Section */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-6">
          {/* Section Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                Available Doctors
              </h2>
              <p className="text-sm text-gray-500 mt-0.5">
                Showing <span className="font-semibold text-gray-800">{filteredData.length}</span> verified doctor{filteredData.length !== 1 ? "s" : ""} in Tricity
              </p>
            </div>
          </div>

          {/* Cards Grid */}
          {filteredData.length > 0 ? (
            <div className="grid grid-cols-3 lg:grid-cols-2 md:grid-cols-1 gap-7">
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
                const fees = doctor.fees || (doctor.services && doctor.services[0]?.fees);

                return (
                  <div
                    key={index}
                    className="bg-white border border-gray-300 rounded-2xl overflow-hidden hover:border-blue-500 hover:shadow-lg transform hover:-translate-y-1 transition-all duration-300 flex flex-col group shadow-sm"
                  >
                    {/* Top Image Container */}
                    <div className="relative h-60 w-full bg-slate-100 overflow-hidden border-b border-gray-200">
                      <img
                        src={
                          doctor.profileUrl ||
                          "https://images.pexels.com/photos/8376277/pexels-photo-8376277.jpeg?auto=compress&cs=tinysrgb&w=600"
                        }
                        alt={`Dr. ${doctorName || "Doctor"}`}
                        className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                      />

                      {/* Specialization Badge */}
                      <div className="absolute top-3.5 left-3.5">
                        <span className="bg-white/95 backdrop-blur-sm text-blue-700 font-semibold text-xs px-3 py-1 rounded-full shadow-sm border border-gray-200">
                          {specialtyName ? specialtyName.split("&")[0].trim() : "Specialist"}
                        </span>
                      </div>

                      {/* Rating Badge */}
                      <div className="absolute top-3.5 right-3.5">
                        <Link
                          to={`/show-ratings/${doctorId}?limit=10&sortBy=latest`}
                          className="bg-white/95 backdrop-blur-sm text-gray-900 font-bold text-xs px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm border border-gray-200 hover:text-blue-600 transition-colors"
                        >
                          <FaStar className="text-amber-400 text-xs" />
                          <span>{doctor.avgRating || "5.0"}</span>
                        </Link>
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="p-6 flex-1 flex flex-col">
                      {/* Doctor Name & Degree */}
                      <div className="mb-2.5">
                        <Link to={`/doctor-details/${doctorId}`}>
                          <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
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
                      <div className="flex items-center gap-2.5 text-xs text-gray-600 mb-4">
                        <span className="bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded font-medium border border-blue-100">
                          {doctor.experience || "10+"} Years Exp.
                        </span>
                        <span className="flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-medium border border-emerald-100">
                          <FaShieldAlt className="text-xs text-emerald-600" /> Verified
                        </span>
                      </div>

                      {/* Clinic Info Box */}
                      <div className="bg-slate-50 rounded-xl p-3 border border-gray-200 mb-5">
                        <p className="text-sm font-bold text-gray-900 line-clamp-1">
                          {doctor.clinic?.name || "Specialist Clinic"}
                        </p>
                        <p className="text-xs text-gray-500 flex items-center gap-1.5 mt-1 line-clamp-1">
                          <FaMapMarkerAlt className="text-blue-600 text-xs flex-shrink-0" />
                          <span>
                            {doctor.clinic?.address || doctor.clinic?.city}, {doctor.clinic?.city || "Chandigarh"}
                          </span>
                        </p>
                      </div>

                      {/* Treatment & Pricing */}
                      <div className="mt-auto pt-3.5 border-t border-gray-200 flex items-center justify-between mb-5">
                        <div className="flex-1 pr-2">
                          <p className="text-[11px] text-gray-400 font-medium uppercase tracking-wider">
                            Treatment
                          </p>
                          <p className="text-xs text-gray-800 font-semibold line-clamp-1 mt-0.5">
                            {treatmentName || "Consultation"}
                          </p>
                        </div>
                        {fees && (
                          <div className="text-right">
                            <p className="text-[11px] text-gray-400 font-medium uppercase tracking-wider">
                              Fee
                            </p>
                            <p className="text-base font-bold text-gray-900">
                              ₹{fees}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="grid grid-cols-2 gap-2.5">
                        <Link
                          to={`/doctor-details/${doctorId}`}
                          className="text-center bg-white hover:bg-gray-50 text-gray-700 font-medium text-xs py-2.5 px-3 rounded-lg border border-gray-300 transition-colors"
                        >
                          View Profile
                        </Link>
                        <Link
                          to={
                            serviceId
                              ? `/user/book-appointment-form/${serviceId}`
                              : `/service-plans/${doctorId}`
                          }
                          className="text-center bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs py-2.5 px-3 rounded-lg shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-1.5"
                        >
                          <FaCalendarCheck className="text-xs" /> Book Now
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* Empty State */
            <div className="text-center py-16 bg-white rounded-2xl border border-gray-200 max-w-xl mx-auto shadow-sm">
              <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center text-2xl mx-auto mb-4 border border-blue-100">
                <FaStethoscope />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-1">
                No Doctors Found
              </h3>
              <p className="text-gray-500 text-sm mb-6 max-w-sm mx-auto">
                No doctors matched your current search and filter criteria. Try searching with different keywords or resetting filters.
              </p>
              <button
                onClick={clearAllFilters}
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm px-6 py-2.5 rounded-lg shadow-sm transition-colors"
              >
                Reset All Filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Bottom CTA Banner (Aligned with Homepage) */}
      <section className="py-12 max-w-6xl mx-auto px-6">
        <div className="bg-blue-600 rounded-2xl flex flex-row md:flex-col items-center justify-between p-10 relative overflow-hidden shadow-lg">
          {/* Background decorative circles */}
          <div className="absolute top-0 right-0 -mt-20 -mr-20 w-64 h-64 bg-blue-500 rounded-full opacity-50 blur-3xl" />
          <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-64 h-64 bg-blue-700 rounded-full opacity-50 blur-3xl" />

          <div className="flex items-center gap-6 relative z-10 mb-6 md:mb-0">
            <div className="w-14 h-14 rounded-full bg-white flex items-center justify-center text-blue-600 text-xl shrink-0 shadow-sm">
              <BsCalendarDate />
            </div>
            <div>
              <h3 className="text-2xl md:text-xl font-bold text-white mb-1">
                Need Help Finding a Clinic?
              </h3>
              <p className="text-blue-100 text-sm max-w-lg">
                View all nearby clinics on the interactive map or browse our full specialist directory.
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate("/our-doctors")}
            className="relative z-10 bg-white hover:bg-gray-50 text-blue-600 px-7 py-3 rounded-lg flex items-center gap-2 font-bold transition-transform hover:scale-105 duration-300 whitespace-nowrap shadow-md text-sm"
          >
            All Doctors <FaChevronRight className="text-xs ml-1" />
          </button>
        </div>
      </section>
    </div>
  );
};

export default BookAppointment;
