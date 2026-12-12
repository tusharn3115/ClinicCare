import React, { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaUserMd,
  FaHospital,
  FaShieldAlt,
  FaCalendarCheck,
  FaHeartbeat,
  FaAward,
  FaCheckCircle,
  FaMapMarkerAlt,
} from "react-icons/fa";
import { MdVerified, MdOutlineHealthAndSafety, MdMedicalServices } from "react-icons/md";
import { HiOutlineSparkles } from "react-icons/hi2";
import ClinicCareLogo from "../../components/Common/ClinicCareLogo";

const stats = [
  { label: "Verified Specialists", value: "500+" },
  { label: "Partner Clinics in Tricity", value: "85+" },
  { label: "Successful Consultations", value: "10,000+" },
  { label: "Patient Satisfaction", value: "99.4%" },
];

const values = [
  {
    icon: MdVerified,
    title: "100% Verified Practitioners",
    desc: "Every physician and clinical specialist is vetted with medical licenses, degrees, and government council certifications.",
  },
  {
    icon: MdOutlineHealthAndSafety,
    title: "NABH Accredited Standards",
    desc: "We ensure our partnered clinics maintain sterilized operation theatres, digital records, and modern diagnostic facilities.",
  },
  {
    icon: FaCalendarCheck,
    title: "Instant Digital Appointments",
    desc: "Direct appointment scheduling with live calendar slots, eliminating waiting times and crowded waiting rooms.",
  },
  {
    icon: FaHeartbeat,
    title: "Patient-Centric Care",
    desc: "Transparent consultation fees, genuine verified patient reviews, and comprehensive medical management in Chandigarh & Panchkula.",
  },
];

const AboutUs = () => {
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans text-slate-800 pb-24">
      {/* Hero Banner */}
      <section className="bg-white border-b border-slate-200/80 pt-14 pb-16">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-3.5 py-1.5 rounded-full text-xs font-bold border border-blue-100 mb-4">
            <HiOutlineSparkles className="text-blue-600" /> Dedicated Healthcare Network
          </div>

          <h1 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight max-w-3xl mx-auto leading-tight">
            Connecting You with the Finest Healthcare in{" "}
            <span className="text-blue-600">Tricity</span>
          </h1>

          <p className="text-sm md:text-base text-slate-500 max-w-2xl mx-auto mt-4 leading-relaxed">
            ClinicCare is an advanced digital healthcare platform engineered to make finding reputable doctors, specialist clinics, and seamless consultations fast, transparent, and hassle-free.
          </p>

          {/* Quick CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-4 mt-8">
            <Link
              to="/our-doctors"
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl text-xs font-bold shadow-sm hover:shadow-md transition-all flex items-center gap-2"
            >
              <FaUserMd /> Find Doctors
            </Link>
            <Link
              to="/book-appointment"
              className="bg-slate-100 hover:bg-slate-200 text-slate-800 px-6 py-3 rounded-xl text-xs font-bold border border-slate-200 transition-colors flex items-center gap-2"
            >
              <FaCalendarCheck /> Book Appointment
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Counter Row */}
      <div className="max-w-6xl mx-auto px-6 -mt-8">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {stats.map((stat, i) => (
            <div key={i} className="space-y-1">
              <span className="text-2xl md:text-3xl font-black text-blue-600 block">
                {stat.value}
              </span>
              <span className="text-xs font-medium text-slate-500">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Our Mission & Values Section */}
      <div className="max-w-6xl mx-auto px-6 pt-16 space-y-16">
        <section>
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-100">
              Why ClinicCare
            </span>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mt-3">
              Built on Trust, Verified Quality &amp; Precision
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {values.map((v, index) => {
              const Icon = v.icon;
              return (
                <div
                  key={index}
                  className="bg-white rounded-3xl border border-slate-200/80 p-6 md:p-8 shadow-sm hover:border-blue-500 hover:shadow-md transition-all flex items-start gap-5"
                >
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-xl flex-shrink-0 border border-blue-100">
                    <Icon />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 mb-2">
                      {v.title}
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      {v.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Location & Coverage Section */}
        <section className="bg-white rounded-3xl border border-slate-200/80 p-8 md:p-10 shadow-sm">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="space-y-4 max-w-xl text-left">
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-100">
                Location Coverage
              </span>
              <h3 className="text-2xl md:text-3xl font-extrabold text-slate-900">
                Serving Chandigarh, Panchkula &amp; Greater Tricity
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Whether you need a cardiologist in Sector 35, a dermatologist in Sector 17, an orthopedic surgeon in Panchkula Sector 14, or pediatric dental care, ClinicCare brings top specialists right to your fingertips.
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                {["Sector 17, Chandigarh", "Sector 35-C, Chandigarh", "Sector 14, Panchkula", "Sector 22-B, Chandigarh", "Sector 8-C, Chandigarh"].map((loc, idx) => (
                  <span
                    key={idx}
                    className="bg-slate-50 text-slate-700 text-xs font-medium px-3 py-1.5 rounded-full border border-slate-200 flex items-center gap-1.5"
                  >
                    <FaMapMarkerAlt className="text-blue-600 text-[10px]" /> {loc}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-3 w-full sm:w-auto">
              <Link
                to="/near-by-clinic"
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3.5 rounded-xl text-xs font-bold shadow-sm transition-all text-center flex items-center justify-center gap-2"
              >
                <FaHospital /> Explore Clinics on Map
              </Link>
              <Link
                to="/our-doctors"
                className="bg-slate-100 hover:bg-slate-200 text-slate-800 px-6 py-3.5 rounded-xl text-xs font-bold border border-slate-200 transition-colors text-center"
              >
                Browse All Doctors
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default AboutUs;
