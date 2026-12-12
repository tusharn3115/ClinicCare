import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaMapMarkerAlt,
  FaDirections,
  FaHospital,
  FaUserMd,
  FaCrosshairs,
  FaSearch,
  FaClock,
  FaChevronRight,
  FaShieldAlt,
} from "react-icons/fa";
import { MdVerified, MdOutlineMedicalServices } from "react-icons/md";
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
  const [selectedCity, setSelectedCity] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [isNearbyMode, setIsNearbyMode] = useState(false);

  const fetchAllClinics = async () => {
    try {
      dispatch(showLoader());
      const res = await findAllClinicInMapApi();
      if (res?.status && res?.data) {
        setAllClinics(res.data);
        setDisplayedClinics(res.data);
      } else {
        setAllClinics([]);
        setDisplayedClinics([]);
      }
    } catch (error) {
      console.error(error);
      dispatch(
        showAlert({ message: "Error fetching clinics.", type: "failed" })
      );
    } finally {
      dispatch(hideLoader());
    }
  };

  const fetchNearbyClinics = async (latitude, longitude) => {
    try {
      dispatch(showLoader());
      const res = await findNearbyClinicsApi(latitude, longitude);
      if (res?.status && res.data?.length > 0) {
        setDisplayedClinics(res.data);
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
    const googleMapsUrl = `https://www.google.com/maps?q=${lat},${lng}`;
    window.open(googleMapsUrl, "_blank");
  };

  // Filter clinics by city and search query
  const filteredClinics = (isNearbyMode ? displayedClinics : allClinics).filter(
    (clinic) => {
      const matchesCity =
        selectedCity === "All" ||
        clinic.city?.toLowerCase() === selectedCity.toLowerCase();
      const matchesSearch =
        !searchQuery ||
        clinic.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        clinic.address?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        clinic.doctorId?.name?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCity && matchesSearch;
    }
  );

  return (
    <div className="min-h-screen bg-slate-50/60 font-sans text-gray-800 pb-24">
      {/* Top Banner / Header */}
      <section className="bg-white border-b border-gray-200 pt-10 pb-8">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-bold border border-blue-100 mb-3">
                <HiOutlineSparkles className="text-blue-600" /> Tricity Clinic Network
              </div>
              <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight">
                Find Partner Clinics
              </h1>
              <p className="text-xs md:text-sm text-gray-500 mt-2 max-w-xl">
                Explore accredited healthcare clinics and specialized medical centers across Chandigarh and Panchkula on the interactive map.
              </p>
            </div>

            {/* Live Location Trigger Button */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={getCurrentLocation}
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl text-xs font-bold shadow-sm hover:shadow-md transition-all cursor-pointer"
              >
                <FaCrosshairs className="text-sm" />
                <span>Use My Location (GPS)</span>
              </button>

              {isNearbyMode && (
                <button
                  type="button"
                  onClick={() => {
                    setIsNearbyMode(false);
                    setDisplayedClinics(allClinics);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-gray-600 bg-slate-100 hover:bg-slate-200 px-4 py-3 rounded-xl border border-gray-200 transition-colors cursor-pointer"
                >
                  Show All
                </button>
              )}
            </div>
          </div>

          {/* Filter Bar (Search + Location Pills) */}
          <div className="mt-8 pt-6 border-t border-gray-100 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by clinic name, doctor, or address..."
                className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
              />
            </div>

            {/* City Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {["All", "Chandigarh", "Panchkula"].map((city) => (
                <button
                  key={city}
                  type="button"
                  onClick={() => setSelectedCity(city)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    selectedCity === city
                      ? "bg-blue-600 text-white shadow-sm"
                      : "bg-slate-50 text-gray-700 hover:bg-slate-100 border border-gray-200"
                  }`}
                >
                  {city === "All" ? "All Tricity" : city}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-6 pt-8 space-y-10">
        {/* Interactive Map Showcase */}
        <section className="bg-white rounded-3xl border border-gray-300 p-6 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-sm">
                <FaHospital />
              </span>
              <div>
                <h2 className="text-base font-bold text-gray-900">
                  {isNearbyMode
                    ? "Clinics Near Your Location (10 Km Radius)"
                    : "Tricity Clinics Interactive Map"}
                </h2>
                <p className="text-[11px] text-gray-400">
                  Click on any marker to view resident doctor and clinic address
                </p>
              </div>
            </div>

            <span className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
              {filteredClinics.length} Facilities Active
            </span>
          </div>

          <div className="rounded-2xl overflow-hidden border border-gray-200">
            <ClinicMapComponent
              clinicData={filteredClinics}
              status={isNearbyMode}
            />
          </div>
        </section>

        {/* Clinics Cards Grid */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-100">
                Partner Facilities
              </span>
              <h2 className="text-2xl font-bold text-gray-900 mt-2">
                Available Clinics ({filteredClinics.length})
              </h2>
            </div>
          </div>

          {filteredClinics.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredClinics.map((clinic) => {
                const photos = clinic.clinicPhotos || [];
                const photoSrc =
                  photos[0] ||
                  "https://images.pexels.com/photos/668298/pexels-photo-668298.jpeg?auto=compress&cs=tinysrgb&w=800";

                return (
                  <div
                    key={clinic._id}
                    className="bg-white rounded-3xl border border-gray-300 overflow-hidden shadow-sm hover:border-blue-500 hover:shadow-lg transition-all duration-200 flex flex-col justify-between"
                  >
                    {/* Top Image Container */}
                    <div>
                      <div className="h-48 w-full bg-slate-100 relative overflow-hidden">
                        <img
                          src={photoSrc}
                          alt={clinic.name}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm text-gray-900 text-xs font-bold px-3 py-1 rounded-full border border-gray-200 shadow-sm flex items-center gap-1">
                          <FaHospital className="text-blue-600 text-xs" />
                          <span>{clinic.city || "Chandigarh"}</span>
                        </span>
                      </div>

                      {/* Content Body */}
                      <div className="p-6 space-y-3">
                        <div className="flex items-center justify-between">
                          <h3 className="text-lg font-bold text-gray-900 line-clamp-1">
                            {clinic.name}
                          </h3>
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100 flex-shrink-0">
                            Verified
                          </span>
                        </div>

                        {clinic.doctorId && (
                          <div className="flex items-center gap-2 text-xs font-semibold text-blue-600">
                            <FaUserMd className="text-xs" />
                            <span>Dr. {clinic.doctorId.name}</span>
                          </div>
                        )}

                        <p className="text-xs text-gray-500 flex items-start gap-1.5 leading-relaxed">
                          <FaMapMarkerAlt className="text-blue-600 text-xs flex-shrink-0 mt-0.5" />
                          <span>
                            {clinic.address}, {clinic.city}
                          </span>
                        </p>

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
                    <div className="p-6 pt-0 border-t border-gray-100 grid grid-cols-2 gap-3 mt-4">
                      <Link
                        to={`/about-clinic/${clinic._id}`}
                        className="text-center text-xs font-bold text-gray-700 bg-slate-50 hover:bg-slate-100 py-2.5 px-3 rounded-xl border border-gray-300 transition-colors"
                      >
                        View Clinic
                      </Link>

                      {clinic.lat && clinic.long && (
                        <button
                          type="button"
                          onClick={() => openGoogleMaps(clinic.lat, clinic.long)}
                          className="text-center text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 py-2.5 px-3 rounded-xl border border-blue-100 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <FaDirections className="text-xs" /> Map
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-12 border border-gray-300 text-center text-gray-400 text-xs">
              No clinics match your selected filters. Try searching for a different location.
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default NearByClinic;
