import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FiSearch, FiX } from "react-icons/fi";
import {
  FaMapMarkerAlt,
  FaDirections,
  FaHospital,
  FaUserMd,
  FaCrosshairs,
} from "react-icons/fa";
import { HiOutlineSparkles } from "react-icons/hi2";
import ClinicMapComponent from "../../components/ClinicMapComponent";
import { showAlert } from "../../redux/Slices/AlertToggleState";
import { hideLoader, showLoader } from "../../redux/Slices/LoaderState";
import { useDispatch } from "react-redux";
import {
  findAllClinicInMapApi,
  findNearbyClinicsApi,
} from "../../Utils/services/apis/CommonApi";

const NearByClinic = () => {
  const dispatch = useDispatch();
  const [allClinics, setAllClinics] = useState([]);
  const [displayedClinics, setDisplayedClinics] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCity, setSelectedCity] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [isNearbyMode, setIsNearbyMode] = useState(false);

  const fetchAllClinics = async () => {
    try {
      setIsLoading(true);
      dispatch(showLoader());
      const res = await findAllClinicInMapApi();
      if (res?.status && Array.isArray(res?.data)) {
        setAllClinics(res.data);
        setDisplayedClinics(res.data);
      } else {
        setAllClinics([]);
        setDisplayedClinics([]);
      }
    } catch (error) {
      console.error(error);
      setAllClinics([]);
      setDisplayedClinics([]);
      dispatch(
        showAlert({ message: "Error fetching clinics.", type: "failed" })
      );
    } finally {
      setIsLoading(false);
      dispatch(hideLoader());
    }
  };

  const fetchNearbyClinics = async (latitude, longitude) => {
    try {
      setIsLoading(true);
      dispatch(showLoader());
      const res = await findNearbyClinicsApi(latitude, longitude);
      if (res?.status && res.data?.length > 0) {
        setDisplayedClinics(res.data);
        setSelectedCity("All");
        setIsNearbyMode(true);
        dispatch(
          showAlert({
            message: `Found ${res.data.length} clinics within 10 km range.`,
            type: "success",
          })
        );
      } else {
        setIsNearbyMode(false);
        dispatch(
          showAlert({
            message: "No nearby clinics found within 10 km radius.",
            type: "warning",
          })
        );
      }
    } catch (error) {
      console.error(error);
      dispatch(
        showAlert({ message: "Error fetching nearby clinics.", type: "failed" })
      );
    } finally {
      setIsLoading(false);
      dispatch(hideLoader());
    }
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      dispatch(
        showAlert({
          message: "Geolocation is not supported by your browser.",
          type: "failed",
        })
      );
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        fetchNearbyClinics(latitude, longitude);
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          dispatch(
            showAlert({
              message: "Please allow location permissions in your browser.",
              type: "failed",
            })
          );
        } else {
          dispatch(
            showAlert({
              message: "Unable to retrieve your location. Please try again.",
              type: "failed",
            })
          );
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchAllClinics();
  }, []);

  const openGoogleMaps = (lat, lng) => {
    if (!lat || !lng) return;
    window.open(`https://www.google.com/maps?q=${lat},${lng}`, "_blank");
  };

  const activeSource = isNearbyMode ? displayedClinics : allClinics;

  // Derive unique cities dynamically from loaded clinics
  const dynamicCities = useMemo(() => {
    const set = new Set();
    activeSource.forEach((clinic) => {
      const city = clinic?.city?.trim();
      if (city) set.add(city);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [activeSource]);

  const filteredClinics = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return activeSource.filter((clinic) => {
      const matchesCity =
        selectedCity === "All" ||
        clinic.city?.toLowerCase() === selectedCity.toLowerCase();
      const matchesSearch =
        !query ||
        clinic.name?.toLowerCase().includes(query) ||
        clinic.address?.toLowerCase().includes(query) ||
        clinic.city?.toLowerCase().includes(query) ||
        clinic.doctorId?.name?.toLowerCase().includes(query);
      return matchesCity && matchesSearch;
    });
  }, [activeSource, selectedCity, searchQuery]);

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedCity("All");
    if (isNearbyMode) {
      setIsNearbyMode(false);
      setDisplayedClinics(allClinics);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/60 font-sans text-gray-800 pb-20 sm:pb-14 overflow-x-hidden">
      {/* Top Banner / Header */}
      <section className="bg-white border-b border-gray-200/80 pt-12 pb-8 sm:pt-8 sm:pb-6">
        <div className="max-w-7xl mx-auto px-6 sm:px-4">
          <div className="flex flex-row md:flex-col items-end md:items-start justify-between gap-6 md:gap-5">
            <div>
              <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-bold border border-blue-100 mb-3">
                <HiOutlineSparkles className="text-blue-600" />
                <span>Clinic Network</span>
              </div>
              <h1 className="text-4xl lg:text-3xl sm:text-2xl font-bold text-gray-900 tracking-tight">
                Find Partner Clinics
              </h1>
              <p className="text-sm sm:text-xs text-gray-500 mt-2 max-w-xl leading-relaxed">
                Explore verified clinics on the interactive map, filter by city, or locate facilities within 10 km using GPS.
              </p>
            </div>

            {/* Live Location Trigger Button */}
            <div className="flex flex-row sm:flex-col items-center gap-2.5 md:w-full shrink-0">
              <button
                type="button"
                onClick={getCurrentLocation}
                className="cc-btn-lift inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 min-h-[44px] sm:w-full rounded-xl text-xs font-bold shadow-xs cursor-pointer whitespace-nowrap"
              >
                <FaCrosshairs className="text-sm" />
                <span>Use My Location</span>
              </button>

              {isNearbyMode && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="cc-btn-lift inline-flex items-center justify-center gap-1 text-xs font-semibold text-gray-700 bg-slate-100 hover:bg-slate-200 px-4 py-3 min-h-[44px] sm:w-full rounded-xl border border-gray-200 cursor-pointer whitespace-nowrap"
                >
                  Show All Clinics
                </button>
              )}
            </div>
          </div>

          {/* Filter Bar */}
          <div className="mt-7 sm:mt-5 pt-5 border-t border-gray-100 flex flex-row md:flex-col items-center md:items-stretch justify-between gap-4 sm:gap-3">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md md:max-w-full">
              <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-base pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by clinic, doctor, or address..."
                aria-label="Search clinics"
                className="w-full min-h-[42px] pl-10 pr-10 py-2 bg-slate-50 border border-gray-200 rounded-xl text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-100 transition-[border-color,box-shadow,background-color] duration-150"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-700"
                >
                  <FiX className="text-base" />
                </button>
              )}
            </div>

            {/* Dynamic City Filter Pills */}
            {dynamicCities.length > 0 && (
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
                <button
                  type="button"
                  onClick={() => setSelectedCity("All")}
                  className={`cc-icon-badge px-4 py-2 min-h-[38px] rounded-full text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                    selectedCity === "All"
                      ? "bg-blue-600 text-white shadow-xs"
                      : "bg-slate-50 text-gray-700 hover:bg-slate-100 border border-gray-200"
                  }`}
                >
                  All Cities
                </button>
                {dynamicCities.map((city) => (
                  <button
                    key={city}
                    type="button"
                    onClick={() => setSelectedCity(city)}
                    className={`cc-icon-badge px-4 py-2 min-h-[38px] rounded-full text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                      selectedCity === city
                        ? "bg-blue-600 text-white shadow-xs"
                        : "bg-slate-50 text-gray-700 hover:bg-slate-100 border border-gray-200"
                    }`}
                  >
                    {city}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-6 sm:px-4 pt-8 sm:pt-6 space-y-10 sm:space-y-8">
        {/* Interactive Map Showcase */}
        <section className="bg-white rounded-2xl border border-gray-200/90 p-5 sm:p-3.5 shadow-xs overflow-hidden">
          <div className="flex flex-row sm:flex-col items-center sm:items-start justify-between gap-3 mb-4">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-sm shrink-0 border border-blue-100">
                <FaHospital />
              </span>
              <div className="min-w-0">
                <h2 className="text-base sm:text-sm font-bold text-gray-900 truncate">
                  {isNearbyMode
                    ? "Clinics Within 10 km"
                    : "Interactive Clinic Map"}
                </h2>
                <p className="text-xs text-gray-400">
                  Select a marker to view the doctor and clinic details
                </p>
              </div>
            </div>

            <span className="text-xs font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-100 shrink-0 tabular-nums">
              {filteredClinics.length} {filteredClinics.length === 1 ? "Clinic" : "Clinics"}
            </span>
          </div>

          <div className="rounded-xl overflow-hidden border border-gray-200">
            <ClinicMapComponent
              clinicData={filteredClinics}
              status={isNearbyMode}
            />
          </div>
        </section>

        {/* Clinics Cards Grid */}
        <section>
          <div className="flex items-center justify-between gap-3 mb-6 sm:mb-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-100">
                Partner Facilities
              </span>
              <h2 className="text-2xl sm:text-xl font-bold text-gray-900 mt-2.5">
                Available Clinics ({filteredClinics.length})
              </h2>
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-3 lg:grid-cols-2 md:grid-cols-1 gap-6 sm:gap-4">
              {[0, 1, 2].map((skeleton) => (
                <div
                  key={skeleton}
                  className="bg-white rounded-2xl border border-gray-200/80 overflow-hidden animate-pulse"
                >
                  <div className="h-44 w-full bg-slate-200" />
                  <div className="p-5 space-y-3">
                    <div className="h-5 w-44 bg-slate-200 rounded" />
                    <div className="h-3.5 w-28 bg-slate-100 rounded" />
                    <div className="h-3.5 w-full bg-slate-100 rounded" />
                    <div className="grid grid-cols-2 gap-2.5 pt-2">
                      <div className="h-10 bg-slate-100 rounded-xl" />
                      <div className="h-10 bg-slate-200 rounded-xl" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredClinics.length > 0 ? (
            <div className="grid grid-cols-3 lg:grid-cols-2 md:grid-cols-1 gap-6 sm:gap-4">
              {filteredClinics.map((clinic) => {
                const photos = Array.isArray(clinic.clinicPhotos)
                  ? clinic.clinicPhotos.filter(Boolean)
                  : [];

                return (
                  <div
                    key={clinic._id}
                    className="cc-card-hover bg-white rounded-2xl border border-gray-200/90 overflow-hidden shadow-xs hover:border-blue-300 hover:shadow-[0_12px_32px_rgba(15,23,42,0.08)] flex flex-col justify-between h-full"
                  >
                    <div>
                      <div className="cc-photo-frame h-48 sm:h-44 w-full bg-slate-100 relative flex items-center justify-center border-b border-gray-100">
                        {photos[0] ? (
                          <img
                            src={photos[0]}
                            alt={clinic.name || "Clinic"}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <FaHospital className="text-4xl text-slate-300" />
                        )}
                        {clinic.city && (
                          <span className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm text-gray-900 text-xs font-semibold px-3 py-1 rounded-full border border-gray-200/80 shadow-sm inline-flex items-center gap-1.5">
                            <FaHospital className="text-blue-600 text-[11px]" />
                            <span>{clinic.city}</span>
                          </span>
                        )}
                      </div>

                      <div className="p-5 sm:p-4 space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-lg sm:text-base font-bold text-gray-900 line-clamp-1">
                            {clinic.name}
                          </h3>
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100 shrink-0">
                            Verified
                          </span>
                        </div>

                        {clinic.doctorId?.name && (
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-600">
                            <FaUserMd className="text-xs shrink-0" />
                            <span className="truncate">Dr. {clinic.doctorId.name}</span>
                          </div>
                        )}

                        {(clinic.address || clinic.city) && (
                          <p className="text-xs text-gray-500 flex items-start gap-1.5 leading-relaxed">
                            <FaMapMarkerAlt className="text-blue-600 text-xs shrink-0 mt-0.5" />
                            <span>
                              {[clinic.address, clinic.city].filter(Boolean).join(", ")}
                            </span>
                          </p>
                        )}

                        {clinic.todayStatus && (
                          <div className="pt-1">
                            <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-100 inline-block">
                              {clinic.todayStatus}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Bottom Action Strip */}
                    <div className="p-5 sm:p-4 pt-3.5 border-t border-gray-100 grid grid-cols-2 gap-2.5">
                      <Link
                        to={`/about-clinic/${clinic._id}`}
                        className="cc-btn-lift text-center text-xs font-semibold text-gray-700 bg-slate-50 hover:bg-slate-100 py-2.5 px-3 min-h-[42px] rounded-xl border border-gray-200 inline-flex items-center justify-center"
                      >
                        View Clinic
                      </Link>

                      {clinic.lat && clinic.long && (
                        <button
                          type="button"
                          onClick={() => openGoogleMaps(clinic.lat, clinic.long)}
                          className="cc-btn-lift text-center text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 py-2.5 px-3 min-h-[42px] rounded-xl border border-blue-100 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <FaDirections className="text-xs" />
                          <span>Directions</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-12 sm:p-8 border border-gray-200/90 text-center max-w-lg mx-auto shadow-xs">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-2xl mx-auto mb-3 border border-blue-100">
                <FaHospital />
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-1">
                No clinics found
              </h3>
              <p className="text-xs text-gray-500 mb-5">
                No clinics match your selected filters. Try searching a different city or resetting filters.
              </p>
              {(selectedCity !== "All" || searchQuery || isNearbyMode) && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="cc-btn-lift bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-5 py-2.5 min-h-[42px] rounded-xl"
                >
                  Reset Filters
                </button>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default NearByClinic;
