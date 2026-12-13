import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaUserMd,
  FaHospital,
  FaCalendarCheck,
  FaHeartbeat,
  FaMapMarkerAlt,
} from "react-icons/fa";
import { MdVerified, MdOutlineHealthAndSafety } from "react-icons/md";
import { HiOutlineSparkles } from "react-icons/hi2";
import { getTotalPlatformStatsApi, getUniqueCitiesApi } from "../../Utils/services/apis/CommonApi";
import { generate } from "../../lib/ui-generation";

const VALUES = [
  {
    index: "01",
    icon: MdVerified,
    title: "Verified Practitioners",
    tag: "Licensed doctors",
    desc: "Every physician and clinical specialist is vetted with medical licenses, degrees, and government council certifications.",
    badgeClass: "bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white",
    hoverBorder: "hover:border-blue-200",
    tagClass: "bg-blue-50 text-blue-700",
  },
  {
    index: "02",
    icon: MdOutlineHealthAndSafety,
    title: "Accredited Standards",
    tag: "Clinical safety",
    desc: "Partnered clinics prioritize clean treatment rooms, structured digital records, and modern diagnostic facilities.",
    badgeClass: "bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white",
    hoverBorder: "hover:border-emerald-200",
    tagClass: "bg-emerald-50 text-emerald-700",
  },
  {
    index: "03",
    icon: FaCalendarCheck,
    title: "Instant Digital Appointments",
    tag: "Live scheduling",
    desc: "Direct appointment booking with live calendar slots, eliminating guesswork and long waiting room queues.",
    badgeClass: "bg-sky-100 text-blue-700 group-hover:bg-blue-700 group-hover:text-white",
    hoverBorder: "hover:border-blue-200",
    tagClass: "bg-sky-100 text-blue-700",
  },
  {
    index: "04",
    icon: FaHeartbeat,
    title: "Patient-Centric Care",
    tag: "Transparent fees",
    desc: "Upfront consultation fees, verified patient reviews, and organized follow-up care all in one place.",
    badgeClass: "bg-rose-50 text-rose-500 group-hover:bg-rose-500 group-hover:text-white",
    hoverBorder: "hover:border-rose-200",
    tagClass: "bg-rose-50 text-rose-700",
  },
];

const LearnChevron = () => (
  <span className="t-learn-chevron" aria-hidden="true">
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path className="t-learn-arm t-learn-arm-top" d="M6 4L10 8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <path className="t-learn-arm t-learn-arm-bot" d="M10 8L6 12" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  </span>
);

const formatStatValue = (value) => {
  if (typeof value !== "number" || Number.isNaN(value)) return "—";
  if (value >= 1000000) return `${(value / 1000000).toFixed(1).replace(/\.0$/, "")}M+`;
  if (value >= 10000) return `${(value / 1000).toFixed(1).replace(/\.0$/, "")}K+`;
  return value.toLocaleString();
};

const AboutUs = () => {
  const heroTitleRef = useRef(null);
  const heroSubRef = useRef(null);
  const statsCardRef = useRef(null);
  const statsPlayedRef = useRef(false);

  const [platformStats, setPlatformStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState(false);

  const [cities, setCities] = useState([]);
  const [citiesLoading, setCitiesLoading] = useState(true);

  // Scroll to top & fetch live API data
  useEffect(() => {
    window.scrollTo(0, 0);

    let isMounted = true;

    const fetchStats = async () => {
      try {
        setStatsLoading(true);
        setStatsError(false);
        const data = await getTotalPlatformStatsApi();
        if (isMounted) {
          setPlatformStats(data || null);
        }
      } catch (error) {
        if (isMounted) {
          setStatsError(true);
          setPlatformStats(null);
        }
      } finally {
        if (isMounted) {
          setStatsLoading(false);
        }
      }
    };

    const fetchCities = async () => {
      try {
        setCitiesLoading(true);
        const res = await getUniqueCitiesApi();
        const cityList = res?.data?.cities;
        if (isMounted && Array.isArray(cityList)) {
          setCities(cityList.filter(Boolean));
        }
      } catch (error) {
        if (isMounted) {
          setCities([]);
        }
      } finally {
        if (isMounted) {
          setCitiesLoading(false);
        }
      }
    };

    fetchStats();
    fetchCities();

    return () => {
      isMounted = false;
    };
  }, []);

  // transitions-ui-generation: hero headline & subtitle once fonts load
  useEffect(() => {
    let cancelled = false;
    const runs = [];

    const runHero = async () => {
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
      if (cancelled) return;

      if (heroTitleRef.current) {
        runs.push(
          generate(heroTitleRef.current, {
            variant: "text",
            duration: 2100,
          })
        );
      }

      if (heroSubRef.current) {
        runs.push(
          generate(heroSubRef.current, {
            variant: "small-text",
            delay: 280,
            duration: 1400,
          })
        );
      }
    };

    runHero();

    return () => {
      cancelled = true;
      runs.forEach((run) => run?.cancel?.());
    };
  }, []);

  // transitions-ui-generation: reveal live stats card when API data arrives
  useEffect(() => {
    if (statsLoading || statsError || !platformStats || !statsCardRef.current || statsPlayedRef.current) {
      return;
    }

    statsPlayedRef.current = true;
    const run = generate(statsCardRef.current, {
      variant: "generation",
      mode: "skeleton",
      duration: 1500,
    });

    return () => {
      run?.cancel?.();
    };
  }, [statsLoading, statsError, platformStats]);

  const statItems = [
    { label: "Verified Doctors", value: platformStats?.totalDoctors },
    { label: "Partner Clinics", value: platformStats?.totalClinics },
    { label: "Appointments", value: platformStats?.totalAppointments },
    { label: "Registered Users", value: platformStats?.totalUsers },
  ];

  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans text-slate-800 pb-20 sm:pb-14 overflow-x-hidden">
      {/* Hero Banner */}
      <section className="bg-white border-b border-slate-200/80 pt-16 pb-20 lg:pt-14 lg:pb-18 md:pt-12 md:pb-16 sm:pt-10 sm:pb-14">
        <div className="max-w-7xl mx-auto px-6 sm:px-4 text-center">
          <div
            data-enter="2"
            className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-3.5 py-1.5 rounded-full text-xs font-bold border border-blue-100 mb-5 sm:mb-4"
          >
            <HiOutlineSparkles className="text-blue-600" />
            <span>Dedicated Healthcare Network</span>
          </div>

          <h1
            ref={heroTitleRef}
            className="text-5xl xl:text-4xl md:text-3xl sm:text-2xl font-bold text-slate-900 tracking-tight max-w-3xl mx-auto leading-tight"
          >
            Connecting You with Trusted{" "}
            <span className="text-blue-600">Healthcare</span>
          </h1>

          <p
            ref={heroSubRef}
            className="text-base sm:text-sm text-slate-500 max-w-2xl mx-auto mt-5 sm:mt-4 leading-relaxed"
          >
            ClinicCare is a modern digital healthcare platform built to make finding verified doctors, partner clinics, and seamless appointments fast, transparent, and hassle-free.
          </p>

          {/* Quick CTAs */}
          <div
            data-enter="3"
            className="flex flex-row sm:flex-col items-center justify-center gap-3.5 sm:gap-3 mt-8 sm:mt-6"
          >
            <Link
              to="/our-doctors"
              className="cc-btn-lift bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 min-h-[44px] sm:w-full sm:max-w-xs rounded-xl text-sm font-semibold shadow-sm hover:shadow-md inline-flex items-center justify-center gap-2"
            >
              <FaUserMd />
              <span>Find Doctors</span>
            </Link>
            <Link
              to="/book-appointment"
              className="cc-btn-lift bg-slate-100 hover:bg-slate-200 text-slate-800 px-6 py-3 min-h-[44px] sm:w-full sm:max-w-xs rounded-xl text-sm font-semibold border border-slate-200 inline-flex items-center justify-center gap-2"
            >
              <FaCalendarCheck className="text-blue-600" />
              <span>Book Appointment</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Live Stats Counter Row */}
      <div className="max-w-7xl mx-auto px-6 sm:px-4 -mt-9 sm:-mt-8">
        <div
          ref={statsCardRef}
          className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-8 lg:p-6 sm:p-5"
        >
          {statsError && !statsLoading ? (
            <p className="text-center text-sm text-slate-500">
              Live platform statistics are currently unavailable. Please check back shortly.
            </p>
          ) : (
            <div className="grid grid-cols-4 md:grid-cols-2 gap-6 sm:gap-4 text-center">
              {statItems.map((stat, idx) => (
                <div
                  key={stat.label}
                  className={`flex flex-col items-center justify-center px-2 ${
                    idx !== statItems.length - 1 ? "border-r border-slate-100 md:border-r-0" : ""
                  }`}
                >
                  {statsLoading ? (
                    <div className="h-9 w-16 rounded-md bg-slate-200 animate-pulse mb-2" />
                  ) : (
                    <span className="text-3xl xl:text-2xl sm:text-2xl font-bold text-blue-600 tabular-nums mb-1">
                      {formatStatValue(stat.value)}
                    </span>
                  )}
                  <span className="text-sm sm:text-xs font-medium text-slate-500">
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Our Mission & Values Section */}
      <div className="max-w-7xl mx-auto px-6 sm:px-4 pt-16 lg:pt-14 sm:pt-12 space-y-16 sm:space-y-12">
        <section>
          <div className="text-center max-w-2xl mx-auto mb-12 md:mb-8 sm:mb-6">
            <span className="text-xs font-bold uppercase tracking-widest text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
              Why ClinicCare
            </span>
            <h2 className="text-3xl md:text-2xl sm:text-xl font-bold text-slate-900 mt-4 sm:mt-3">
              Built on Trust, Verified Quality &amp; Precision
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-1 gap-6 lg:gap-5 sm:gap-3">
            {VALUES.map((v) => {
              const Icon = v.icon;
              return (
                <div
                  key={v.title}
                  className={`cc-card-hover bg-white rounded-2xl border border-slate-200/80 p-8 lg:p-6 sm:p-4 hover:shadow-[0_10px_30px_rgba(15,23,42,0.06)] ${v.hoverBorder} flex items-start gap-5 sm:gap-3.5 group h-full`}
                >
                  <div
                    className={`cc-icon-badge w-12 h-12 sm:w-11 sm:h-11 rounded-2xl sm:rounded-xl flex items-center justify-center text-2xl sm:text-xl shrink-0 ${v.badgeClass}`}
                  >
                    <Icon />
                  </div>

                  <div className="flex flex-col flex-grow min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-2 sm:mb-1">
                      <h3 className="text-lg sm:text-base font-bold text-slate-900 leading-snug">
                        {v.title}
                      </h3>
                      <span className="text-xs font-semibold tracking-wider text-slate-300 group-hover:text-slate-400 tabular-nums shrink-0 sm:hidden">
                        {v.index}
                      </span>
                    </div>
                    <p className="text-sm sm:text-xs text-slate-500 leading-relaxed mb-4 sm:mb-2.5">
                      {v.desc}
                    </p>
                    <div>
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs sm:text-[11px] font-semibold ${v.tagClass}`}>
                        {v.tag}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Live Location & Coverage Section */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-10 lg:p-8 md:p-6 sm:p-5 shadow-sm">
          <div className="flex flex-row lg:flex-col items-center lg:items-start justify-between gap-8 lg:gap-6">
            <div className="space-y-4 max-w-2xl text-left w-full">
              <span className="inline-flex items-center text-xs font-bold uppercase tracking-widest text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
                Active Coverage
              </span>
              <h3 className="text-3xl md:text-2xl sm:text-xl font-bold text-slate-900 leading-snug">
                {cities.length > 0
                  ? `Serving ${cities.length} ${cities.length === 1 ? "City" : "Cities"} Across Our Network`
                  : "Find Partner Clinics Near You"}
              </h3>
              <p className="text-sm sm:text-xs text-slate-500 leading-relaxed">
                Explore live clinic locations, check doctor availability, and book consultations directly with verified clinics near you.
              </p>

              {/* Dynamic City Pills from /v1/get-cities */}
              {citiesLoading ? (
                <div className="flex flex-wrap gap-2 pt-1">
                  {[0, 1, 2, 3].map((item) => (
                    <div key={item} className="h-8 w-28 rounded-full bg-slate-100 animate-pulse" />
                  ))}
                </div>
              ) : cities.length > 0 ? (
                <div className="flex flex-wrap gap-2 pt-1">
                  {cities.map((city) => (
                    <Link
                      key={city}
                      to="/book-appointment"
                      className="cc-icon-badge bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-700 text-xs font-medium px-3.5 py-2 min-h-[36px] rounded-full border border-slate-200 hover:border-blue-200 inline-flex items-center gap-1.5"
                    >
                      <FaMapMarkerAlt className="text-blue-600 text-[10px] shrink-0" />
                      <span>{city}</span>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 pt-1">
                  Explore our clinic map to browse currently registered locations.
                </p>
              )}
            </div>

            <div className="flex flex-col gap-3 w-auto lg:w-full lg:flex-row sm:flex-col shrink-0">
              <Link
                to="/near-by-clinic"
                className="t-learn cc-btn-lift bg-blue-600 hover:bg-blue-700 text-white px-6 py-3.5 min-h-[44px] rounded-xl text-sm font-semibold shadow-sm inline-flex items-center justify-center gap-2 whitespace-nowrap lg:flex-1"
              >
                <FaHospital />
                <span>Explore Clinics on Map</span>
                <LearnChevron />
              </Link>
              <Link
                to="/our-doctors"
                className="t-learn cc-btn-lift bg-slate-100 hover:bg-slate-200 text-slate-800 px-6 py-3.5 min-h-[44px] rounded-xl text-sm font-semibold border border-slate-200 inline-flex items-center justify-center gap-1.5 whitespace-nowrap lg:flex-1"
              >
                <span className="cc-underline">Browse All Doctors</span>
                <LearnChevron />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default AboutUs;
