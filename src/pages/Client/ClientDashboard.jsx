import React, { useEffect, useRef, useState } from 'react';
import Header from '../../components/Common/Header';
import Footer from '../../components/Common/Footer';
import { useNavigate } from 'react-router-dom';
import { BsCalendarDate } from "react-icons/bs";
import { FaStar, FaShieldAlt, FaHospital, FaHeartbeat, FaStethoscope, FaUserMd } from 'react-icons/fa';
import { MdOutlineMedicalServices, MdOutlineScience, MdHealthAndSafety } from "react-icons/md";
import { getRecentRatingsApi, getTotalPlatformStatsApi } from '../../Utils/services/apis/CommonApi';
import { generate } from '../../lib/ui-generation';

const WHY_CHOOSE_US = [
  {
    index: '01',
    title: 'Experienced Doctors',
    tag: 'Verified credentials',
    description: 'Highly qualified and experienced doctors across various specialties.',
    icon: FaShieldAlt,
    badgeClass: 'bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white',
    hoverBorder: 'hover:border-blue-200',
    accentBar: 'bg-blue-600',
    tagClass: 'bg-blue-50 text-blue-700',
  },
  {
    index: '02',
    title: 'Advanced Facilities',
    tag: 'Modern equipment',
    description: 'State-of-the-art clinics equipped with modern medical technology.',
    icon: FaHospital,
    badgeClass: 'bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white',
    hoverBorder: 'hover:border-emerald-200',
    accentBar: 'bg-emerald-600',
    tagClass: 'bg-emerald-50 text-emerald-700',
  },
  {
    index: '03',
    title: 'Patient Focused Care',
    tag: 'Personalized support',
    description: 'Personalized care and support at every step of your journey.',
    icon: FaHeartbeat,
    badgeClass: 'bg-rose-50 text-rose-500 group-hover:bg-rose-500 group-hover:text-white',
    hoverBorder: 'hover:border-rose-200',
    accentBar: 'bg-rose-500',
    tagClass: 'bg-rose-50 text-rose-700',
  },
];

const SERVICES_OVERVIEW = [
  {
    index: '01',
    title: 'General Medicine',
    description: 'Complete primary care for routine checkups, acute illness, and ongoing family health.',
    icon: FaStethoscope,
    featured: true,
    spanClass: 'col-span-3 lg:col-span-2 sm:col-span-1',
    badgeClass: 'bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white',
    hoverBorder: 'hover:border-blue-200',
  },
  {
    index: '02',
    title: 'Diagnostics',
    description: 'Accurate lab testing and modern diagnostic imaging for faster, clearer decisions.',
    icon: MdOutlineScience,
    featured: true,
    spanClass: 'col-span-3 lg:col-span-1 sm:col-span-1',
    badgeClass: 'bg-sky-100 text-blue-700 group-hover:bg-blue-700 group-hover:text-white',
    hoverBorder: 'hover:border-blue-200',
  },
  {
    index: '03',
    title: 'Specialist Care',
    description: 'Direct access to experienced doctors across multiple medical specializations.',
    icon: MdOutlineMedicalServices,
    featured: false,
    spanClass: 'col-span-2 lg:col-span-1 sm:col-span-1',
    badgeClass: 'bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white',
    hoverBorder: 'hover:border-emerald-200',
  },
  {
    index: '04',
    title: 'Preventive Care',
    description: 'Regular screenings and proactive checkups designed to catch issues early.',
    icon: MdHealthAndSafety,
    featured: false,
    spanClass: 'col-span-2 lg:col-span-1 sm:col-span-1',
    badgeClass: 'bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white',
    hoverBorder: 'hover:border-amber-200',
  },
  {
    index: '05',
    title: 'Health Programs',
    description: 'Structured wellness plans tailored to your long-term health goals.',
    icon: FaHeartbeat,
    featured: false,
    spanClass: 'col-span-2 lg:col-span-1 sm:col-span-1',
    badgeClass: 'bg-rose-50 text-rose-500 group-hover:bg-rose-500 group-hover:text-white',
    hoverBorder: 'hover:border-rose-200',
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
  if (typeof value !== 'number' || Number.isNaN(value)) return '—';
  if (value >= 1000000) return `${(value / 1000000).toFixed(1).replace(/\.0$/, '')}M+`;
  if (value >= 10000) return `${(value / 1000).toFixed(1).replace(/\.0$/, '')}K+`;
  return value.toLocaleString();
};

const getInitials = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'P';
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const ClientDashboard = () => {
  const navigate = useNavigate();

  const heroTitleRef = useRef(null);
  const heroSubRef = useRef(null);
  const impactGridRef = useRef(null);
  const impactPlayedRef = useRef(false);

  const [platformStats, setPlatformStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState(false);

  const [ratings, setRatings] = useState([]);
  const [ratingsLoading, setRatingsLoading] = useState(true);
  const [activeSlide, setActiveSlide] = useState(0);

  const reviewsPerSlide = 3;
  const totalSlides = Math.ceil(ratings.length / reviewsPerSlide);
  const visibleRatings = ratings.slice(
    activeSlide * reviewsPerSlide,
    activeSlide * reviewsPerSlide + reviewsPerSlide
  );

  // Play transitions-ui-generation on the hero headline & subtitle once fonts settle
  useEffect(() => {
    let cancelled = false;
    const runs = [];

    const runHeroGeneration = async () => {
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
      if (cancelled) return;

      if (heroTitleRef.current) {
        runs.push(
          generate(heroTitleRef.current, {
            variant: 'text',
            duration: 2200,
          })
        );
      }

      if (heroSubRef.current) {
        runs.push(
          generate(heroSubRef.current, {
            variant: 'small-text',
            delay: 300,
            duration: 1500,
          })
        );
      }
    };

    runHeroGeneration();

    return () => {
      cancelled = true;
      runs.forEach((run) => run?.cancel?.());
    };
  }, []);

  // Fetch live platform stats & recent ratings
  useEffect(() => {
    window.scrollTo(0, 0);

    let isMounted = true;

    const fetchPlatformStats = async () => {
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

    const fetchRecentRatings = async () => {
      try {
        setRatingsLoading(true);
        const res = await getRecentRatingsApi(9);
        if (isMounted && Array.isArray(res?.data)) {
          setRatings(res.data);
          setActiveSlide(0);
        }
      } catch (error) {
        if (isMounted) {
          setRatings([]);
        }
      } finally {
        if (isMounted) {
          setRatingsLoading(false);
        }
      }
    };

    fetchPlatformStats();
    fetchRecentRatings();

    return () => {
      isMounted = false;
    };
  }, []);

  // Play transitions-ui-generation (fine-dot generation variant) once live stats arrive
  useEffect(() => {
    if (statsLoading || statsError || !platformStats || !impactGridRef.current || impactPlayedRef.current) {
      return;
    }

    const target = impactGridRef.current;
    let run = null;

    const startGeneration = () => {
      if (impactPlayedRef.current) return;
      impactPlayedRef.current = true;
      run = generate(target, {
        variant: 'generation',
        mode: 'skeleton',
        duration: 1600,
      });
    };

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            startGeneration();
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

    startGeneration();
    return () => {
      run?.cancel?.();
    };
  }, [statsLoading, statsError, platformStats]);

  const impactItems = [
    { label: 'Appointments', value: platformStats?.totalAppointments },
    { label: 'Clinics', value: platformStats?.totalClinics },
    { label: 'Doctors', value: platformStats?.totalDoctors },
    { label: 'Patients', value: platformStats?.totalPatients },
    { label: 'Services', value: platformStats?.totalServices },
    { label: 'Registered Users', value: platformStats?.totalUsers },
  ];

  return (
    <div className="font-sans text-gray-800 bg-white overflow-x-hidden">
      <Header />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white">
        {/* Desktop / Tablet Landscape Background Image */}
        <div
          className="absolute inset-0 bg-cover bg-[75%_15%] bg-no-repeat md:hidden"
          style={{ backgroundImage: "url('/heroimg.png')" }}
          aria-hidden="true"
        />
        {/* Soft left gradient scrim for crisp text readability on laptops & tablets */}
        <div
          className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/80 to-transparent lg:from-white/95 lg:via-white/85 lg:to-white/25 md:hidden"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-4 pt-16 pb-24 lg:pt-14 lg:pb-20 md:pt-10 md:pb-12">
          <div className="grid grid-cols-2 md:grid-cols-1 gap-10 lg:gap-8 items-center min-h-[480px] lg:min-h-[420px] md:min-h-0">
            {/* Left Content */}
            <div className="max-w-xl md:max-w-full">
              <h1
                ref={heroTitleRef}
                className="text-5xl xl:text-4xl md:text-3xl sm:text-3xl font-bold leading-tight mb-6 sm:mb-4 text-gray-900"
              >
                Compassionate Care <br className="sm:hidden" />
                for a <span className="text-blue-600">Healthier You</span>
              </h1>
              <p
                ref={heroSubRef}
                className="text-lg lg:text-base sm:text-sm text-gray-600 mb-8 sm:mb-6 max-w-lg leading-relaxed"
              >
                ClinicCare is here to provide you with trusted medical care, modern facilities and a patient-first approach.
              </p>

              <div data-enter="2" className="flex flex-wrap items-center gap-4 mb-10 sm:mb-6">
                <button
                  onClick={() => navigate('/book-appointment')}
                  className="cc-btn-lift bg-blue-600 hover:bg-blue-700 text-white px-8 py-3.5 sm:px-6 sm:py-3 min-h-[44px] sm:w-full rounded-xl flex items-center justify-center gap-2 font-semibold hover:shadow-lg hover:shadow-blue-600/25"
                >
                  Book an Appointment <BsCalendarDate />
                </button>
              </div>

              {/* Badges */}
              <div data-enter="3" className="flex flex-wrap items-center gap-3 sm:gap-2 text-sm sm:text-xs font-medium text-gray-700">
                <div className="cc-icon-badge flex items-center gap-2.5 bg-blue-50/90 px-4 py-2 sm:px-3 sm:py-1.5 rounded-full border border-blue-100 hover:bg-blue-50">
                  <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs shrink-0">
                    <FaUserMd />
                  </div>
                  Qualified Doctors
                </div>
                <div className="cc-icon-badge flex items-center gap-2.5 bg-blue-50/90 px-4 py-2 sm:px-3 sm:py-1.5 rounded-full border border-blue-100 hover:bg-blue-50">
                  <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs shrink-0">
                    <FaHospital />
                  </div>
                  Modern Clinics
                </div>
                <div className="cc-icon-badge flex items-center gap-2.5 bg-blue-50/90 px-4 py-2 sm:px-3 sm:py-1.5 rounded-full border border-blue-100 hover:bg-blue-50">
                  <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs shrink-0">
                    <FaHeartbeat />
                  </div>
                  24/7 Support
                </div>
              </div>
            </div>

            {/* Mobile-only framed hero image so text never overlaps the doctor */}
            <div data-enter="2" className="hidden md:block w-full mt-2">
              <div className="cc-photo-frame w-full rounded-2xl border border-gray-100 shadow-sm bg-blue-50/40">
                <img
                  src="/heroimg.png"
                  alt="Smiling ClinicCare doctor"
                  className="w-full aspect-[16/10] sm:aspect-[4/3] object-cover object-[70%_15%]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-20 lg:py-16 md:py-12 bg-white">
        <div className="max-w-7xl mx-auto px-6 sm:px-4">
          <div className="text-center mb-14 md:mb-8 sm:mb-6">
            <p className="text-blue-600 font-bold text-sm sm:text-xs tracking-widest uppercase mb-2">Why Choose Us</p>
            <h2 className="text-3xl md:text-2xl sm:text-xl font-bold text-gray-900">Your Health is Our Priority</h2>
            <p className="text-gray-500 text-sm sm:text-xs max-w-xl mx-auto mt-3 leading-relaxed">
              Every clinic on our network is vetted for quality, clinical safety, and a calm patient experience.
            </p>
          </div>

          <div className="grid grid-cols-3 lg:grid-cols-1 gap-6 lg:gap-4 sm:gap-3">
            {WHY_CHOOSE_US.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className={`cc-card-hover relative overflow-hidden bg-white border border-gray-200/80 rounded-2xl p-8 lg:p-6 sm:p-4 hover:shadow-[0_10px_30px_rgba(15,23,42,0.06)] ${item.hoverBorder} text-left flex flex-col lg:flex-row lg:items-center lg:gap-5 sm:gap-3.5 h-full group`}
                >
                  {/* Subtle top/left accent stripe */}
                  <span
                    aria-hidden="true"
                    className={`absolute top-0 left-0 right-0 h-1 lg:right-auto lg:bottom-0 lg:w-1 lg:h-auto ${item.accentBar} opacity-0 group-hover:opacity-100 transition-opacity duration-200`}
                  />

                  {/* Icon + Index Row (Desktop) */}
                  <div className="flex items-start justify-between w-full lg:w-auto mb-6 lg:mb-0">
                    <div
                      className={`cc-icon-badge w-14 h-14 sm:w-11 sm:h-11 rounded-2xl sm:rounded-xl flex items-center justify-center text-2xl sm:text-xl shrink-0 ${item.badgeClass}`}
                    >
                      <Icon />
                    </div>
                    <span className="text-xs font-semibold tracking-wider text-gray-300 group-hover:text-gray-400 tabular-nums lg:hidden">
                      {item.index}
                    </span>
                  </div>

                  {/* Body */}
                  <div className="flex flex-col flex-grow min-w-0">
                    <h3 className="text-xl lg:text-lg sm:text-base font-bold text-gray-900 mb-2 sm:mb-1 leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-gray-500 text-sm sm:text-xs leading-relaxed mb-5 lg:mb-3 sm:mb-2 flex-grow">
                      {item.description}
                    </p>
                    <div>
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs sm:text-[11px] font-semibold ${item.tagClass}`}>
                        {item.tag}
                      </span>
                    </div>
                  </div>

                  {/* Tablet Index */}
                  <span className="hidden lg:inline-flex sm:hidden text-xs font-semibold tracking-wider text-gray-300 tabular-nums shrink-0 self-start">
                    {item.index}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Our Services */}
      <section className="py-20 lg:py-16 md:py-12 bg-slate-50/60 border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-6 sm:px-4">
          {/* Header Row */}
          <div className="flex flex-row md:flex-col items-end md:items-center justify-between gap-4 mb-12 md:mb-8 sm:mb-6 md:text-center">
            <div className="max-w-xl">
              <p className="text-blue-600 font-bold text-sm sm:text-xs tracking-widest uppercase mb-2">
                Our Services
              </p>
              <h2 className="text-3xl md:text-2xl sm:text-xl font-bold text-gray-900">
                Comprehensive Healthcare Solutions
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/our-doctors')}
              className="t-learn inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 min-h-[44px] px-2 shrink-0 sm:hidden"
            >
              <span className="cc-underline">View all doctors</span>
              <LearnChevron />
            </button>
          </div>

          {/* Balanced Bento Grid: 6-col desktop (2+3), 2-col tablet (1+2+2), 1-col horizontal rows phone */}
          <div className="grid grid-cols-6 lg:grid-cols-2 sm:grid-cols-1 gap-5 sm:gap-3">
            {SERVICES_OVERVIEW.map((service) => {
              const Icon = service.icon;
              return (
                <button
                  key={service.title}
                  type="button"
                  onClick={() => navigate('/our-doctors')}
                  className={`${service.spanClass} ${service.hoverBorder} t-learn cc-card-hover text-left bg-white border border-gray-200/80 rounded-2xl ${service.featured ? 'p-8 lg:p-6' : 'p-7 lg:p-6'
                    } sm:p-4 sm:min-h-[72px] hover:shadow-[0_10px_30px_rgba(15,23,42,0.06)] group cursor-pointer flex flex-col sm:flex-row sm:items-center sm:gap-3.5 h-full w-full`}
                >
                  {/* Top Row (Desktop/Tablet): Icon + Index */}
                  <div className="flex items-start justify-between w-full sm:w-auto mb-6 sm:mb-0">
                    <div
                      className={`cc-icon-badge ${service.featured ? 'w-14 h-14 text-2xl' : 'w-12 h-12 text-xl'
                        } sm:w-11 sm:h-11 sm:text-xl rounded-2xl sm:rounded-xl flex items-center justify-center shrink-0 ${service.badgeClass}`}
                    >
                      <Icon />
                    </div>
                    <span className="text-xs font-semibold tracking-wider text-gray-300 group-hover:text-gray-400 tabular-nums sm:hidden">
                      {service.index}
                    </span>
                  </div>

                  {/* Body Copy */}
                  <div className="flex flex-col flex-grow min-w-0">
                    <h3
                      className={`${service.featured ? 'text-xl lg:text-lg' : 'text-lg'
                        } sm:text-base font-bold text-gray-900 mb-2 sm:mb-0.5 leading-snug`}
                    >
                      {service.title}
                    </h3>
                    <p className="text-gray-500 text-sm sm:text-xs mb-6 sm:mb-0 leading-relaxed flex-grow">
                      {service.description}
                    </p>

                    {/* Desktop/Tablet Action Link */}
                    <span className="text-blue-600 text-sm font-semibold inline-flex items-center gap-1.5 mt-auto sm:hidden">
                      <span className="cc-underline">Find Doctors</span>
                      <LearnChevron />
                    </span>
                  </div>

                  {/* Phone Trailing Arrow Button */}
                  <span className="hidden sm:inline-flex items-center justify-center w-8 h-8 rounded-full bg-slate-100 text-blue-600 shrink-0">
                    <LearnChevron />
                  </span>
                </button>
              );
            })}
          </div>

          {/* Mobile-only Browse All Link */}
          <div className="hidden sm:flex justify-center mt-5">
            <button
              type="button"
              onClick={() => navigate('/our-doctors')}
              className="t-learn cc-btn-lift w-full min-h-[44px] rounded-xl bg-white border border-gray-200 text-blue-600 text-sm font-semibold inline-flex items-center justify-center gap-1.5 shadow-xs"
            >
              <span className="cc-underline">Browse all doctors</span>
              <LearnChevron />
            </button>
          </div>
        </div>
      </section>

      {/* Our Impact Section (Dynamic from /v1/get-platform-stats) */}
      <section className="py-16 md:py-12 bg-gray-50 border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-6 sm:px-4 text-center">
          <p className="text-blue-600 font-bold text-sm sm:text-xs tracking-widest uppercase mb-2">Our Impact</p>
          <h2 className="text-3xl md:text-2xl sm:text-xl font-bold text-gray-900 mb-12 md:mb-8 sm:mb-6">
            Trusted Care, Proven Results
          </h2>

          {statsError && !statsLoading ? (
            <p className="text-sm text-gray-500">
              Live platform statistics are currently unavailable. Please check back shortly.
            </p>
          ) : (
            <div
              ref={impactGridRef}
              className="grid grid-cols-6 lg:grid-cols-3 sm:grid-cols-2 gap-6 sm:gap-3"
            >
              {impactItems.map((item, idx) => (
                <div
                  key={item.label}
                  className={`flex flex-col items-center justify-center px-3 py-4 lg:py-5 lg:bg-white lg:rounded-xl lg:border lg:border-gray-100 lg:shadow-xs ${idx !== impactItems.length - 1 ? 'border-r border-gray-200 lg:border-r-0' : ''
                    }`}
                >
                  {statsLoading ? (
                    <div className="h-9 w-16 rounded-md bg-gray-200 animate-pulse mb-2" />
                  ) : (
                    <h4 className="text-3xl xl:text-2xl md:text-2xl font-bold text-blue-600 mb-1.5">
                      {formatStatValue(item.value)}
                    </h4>
                  )}
                  <p className="text-gray-600 text-sm sm:text-xs font-medium">{item.label}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 md:py-12 bg-white">
        <div className="max-w-6xl mx-auto px-6 sm:px-4">
          <div className="bg-blue-600 rounded-2xl flex flex-row md:flex-col items-center justify-between gap-8 md:gap-6 p-12 lg:p-10 md:p-8 sm:p-6 relative overflow-hidden">
            {/* Background pattern circles */}
            <div className="absolute top-0 right-0 -mt-20 -mr-20 w-64 h-64 bg-blue-500 rounded-full opacity-50 blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-64 h-64 bg-blue-700 rounded-full opacity-50 blur-3xl pointer-events-none" />

            <div className="flex flex-row md:flex-col items-center md:text-center gap-6 sm:gap-4 relative z-10">
              <div className="w-16 h-16 sm:w-14 sm:h-14 rounded-full bg-white flex items-center justify-center text-blue-600 text-2xl sm:text-xl shrink-0">
                <BsCalendarDate />
              </div>
              <div>
                <h3 className="text-3xl lg:text-2xl sm:text-xl font-bold text-white mb-2">
                  Schedule Your Appointment Today
                </h3>
                <p className="text-blue-100 text-base md:text-sm max-w-lg">
                  Book online in less than a minute and take the first step toward better health.
                </p>
              </div>
            </div>

            <button
              onClick={() => navigate('/book-appointment')}
              className="t-learn cc-btn-lift relative z-10 bg-white hover:bg-gray-50 text-blue-600 px-8 py-3.5 sm:px-6 sm:py-3 min-h-[44px] sm:w-full rounded-xl flex items-center justify-center gap-2 font-bold whitespace-nowrap shadow-lg shrink-0"
            >
              Book Appointment
              <LearnChevron />
            </button>
          </div>
        </div>
      </section>

      {/* Testimonials (Dynamic from /v1/get-recent-ratings) */}
      {(ratingsLoading || ratings.length > 0) && (
        <section className="py-20 lg:py-16 md:py-12 bg-white border-t border-gray-50">
          <div className="max-w-7xl mx-auto px-6 sm:px-4">
            <div className="text-center mb-14 md:mb-8 sm:mb-6">
              <p className="text-blue-600 font-bold text-sm sm:text-xs tracking-widest uppercase mb-2">What Patients Say</p>
              <h2 className="text-3xl md:text-2xl sm:text-xl font-bold text-gray-900">Stories of Trust & Care</h2>
            </div>

            {ratingsLoading ? (
              <div className="grid grid-cols-3 lg:grid-cols-2 md:grid-cols-1 gap-8 lg:gap-6 md:gap-5 sm:gap-3">
                {[0, 1, 2].map((skeleton) => (
                  <div
                    key={skeleton}
                    className="border border-gray-100 bg-white rounded-2xl p-8 sm:p-5 animate-pulse"
                  >
                    <div className="h-6 w-6 bg-gray-200 rounded mb-4" />
                    <div className="h-4 w-full bg-gray-200 rounded mb-2" />
                    <div className="h-4 w-5/6 bg-gray-200 rounded mb-6" />
                    <div className="flex gap-1 mb-6">
                      {[0, 1, 2, 3, 4].map((s) => (
                        <div key={s} className="w-4 h-4 bg-gray-200 rounded" />
                      ))}
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-gray-200 shrink-0" />
                      <div className="space-y-2 flex-1">
                        <div className="h-3.5 w-24 bg-gray-200 rounded" />
                        <div className="h-3 w-16 bg-gray-100 rounded" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-3 lg:grid-cols-2 md:grid-cols-1 gap-8 lg:gap-6 md:gap-5 sm:gap-3">
                  {visibleRatings.map((review) => {
                    const filledStars = Math.round(Number(review.rating) || 0);
                    return (
                      <div
                        key={review._id}
                        className="cc-card-hover border border-gray-100 bg-white rounded-2xl p-8 sm:p-5 hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] hover:border-blue-100 flex flex-col h-full"
                      >
                        <div className="text-blue-500 text-5xl sm:text-4xl font-serif leading-none mb-3">"</div>
                        <p className="text-gray-600 text-sm leading-relaxed mb-6 sm:mb-4 flex-grow">
                          {review.comment}
                        </p>
                        <div className="flex items-center gap-1 text-sm mb-6 sm:mb-4">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <FaStar
                              key={star}
                              className={star <= filledStars ? 'text-yellow-400' : 'text-gray-200'}
                            />
                          ))}
                          <span className="ml-2 text-xs font-semibold text-gray-500">
                            {Number(review.rating).toFixed(1)}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 mt-auto">
                          {review.profileUrl ? (
                            <img
                              src={review.profileUrl}
                              alt={review.userName}
                              className="w-12 h-12 sm:w-10 sm:h-10 rounded-full object-cover border border-gray-100 shrink-0"
                            />
                          ) : (
                            <div className="w-12 h-12 sm:w-10 sm:h-10 rounded-full bg-blue-100 text-blue-600 font-bold text-sm flex items-center justify-center shrink-0">
                              {getInitials(review.userName)}
                            </div>
                          )}
                          <div className="min-w-0">
                            <h4 className="font-bold text-gray-900 text-sm truncate">{review.userName}</h4>
                            <p className="text-xs text-gray-400 truncate">
                              {review.doctorName ? `Review for Dr. ${review.doctorName}` : 'Verified Patient'}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Pagination dots based on real review count */}
                {totalSlides > 1 && (
                  <div className="flex justify-center gap-2 mt-10 sm:mt-6">
                    {Array.from({ length: totalSlides }).map((_, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => setActiveSlide(index)}
                        aria-label={`Show testimonial page ${index + 1}`}
                        className={`cc-dot h-2.5 rounded-full ${activeSlide === index ? 'w-6 bg-blue-600' : 'w-2.5 bg-gray-300 hover:bg-gray-400'
                          }`}
                      />
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
};

export default ClientDashboard;
