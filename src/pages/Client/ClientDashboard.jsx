import React, { useEffect } from 'react';
import Header from '../../components/Common/Header';
import Footer from '../../components/Common/Footer';
import { useNavigate } from 'react-router-dom';
import { BsCalendarDate } from "react-icons/bs";
import { FaChevronRight, FaStar, FaShieldAlt, FaHospital, FaHeartbeat } from 'react-icons/fa';
import { MdOutlineMedicalServices, MdOutlineScience, MdHealthAndSafety } from "react-icons/md";
import { FaStethoscope, FaUserMd } from "react-icons/fa";

const ClientDashboard = () => {
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="font-sans text-gray-800 bg-white">
      <Header />

      {/* Hero Section */}
      <section
        className="relative pt-16 pb-24 overflow-hidden bg-cover bg-top bg-no-repeat"
        style={{ backgroundImage: "url('/heroimg.png')" }}
      >
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-1 gap-12 items-center relative min-h-[500px]">

          {/* Left Content */}
          <div className="z-10">
            <h1 className="text-6xl md:text-5xl font-bold leading-tight mb-6 text-gray-900">
              Compassionate Care <br />
              for a <span className="text-blue-600">Healthier You</span>
            </h1>
            <p className="text-lg text-gray-600 mb-8 max-w-lg">
              ClinicCare is here to provide you with trusted medical care, modern facilities and a patient-first approach.
            </p>
            <div className="flex flex-wrap items-center gap-6 mb-12">
              <button
                onClick={() => navigate('/book-appointment')}
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3.5 rounded flex items-center gap-2 font-medium transition-all duration-300 hover:shadow-lg hover:shadow-blue-600/30 transform hover:-translate-y-0.5"
              >
                Book an Appointment <BsCalendarDate />
              </button>
            </div>

            {/* Badges */}
            <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-gray-700">
              <div className="flex items-center gap-3 bg-blue-50/60 px-4 py-2 rounded-full border border-blue-50 hover:bg-blue-50 transition-colors">
                <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs">
                  <FaUserMd />
                </div>
                Qualified Doctors
              </div>
              <div className="flex items-center gap-3 bg-blue-50/60 px-4 py-2 rounded-full border border-blue-50 hover:bg-blue-50 transition-colors">
                <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs">
                  <FaHospital />
                </div>
                Modern Clinics
              </div>
              <div className="flex items-center gap-3 bg-blue-50/60 px-4 py-2 rounded-full border border-blue-50 hover:bg-blue-50 transition-colors">
                <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs">
                  <FaHeartbeat />
                </div>
                24/7 Support
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <p className="text-blue-600 font-bold text-sm tracking-widest uppercase mb-2">Why Choose Us</p>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900">Your Health is Our Priority</h2>
          </div>

          <div className="grid grid-cols-3 md:grid-cols-1 gap-8 max-w-6xl mx-auto">
            <div className="bg-white border border-gray-100 shadow-sm rounded-2xl p-10 hover:shadow-xl hover:border-blue-100 transform hover:-translate-y-1 transition-all duration-300 text-center flex flex-col items-center group">
              <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-3xl mb-6 group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
                <FaShieldAlt />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Experienced Doctors</h3>
              <p className="text-gray-500 text-sm leading-relaxed">Highly qualified and experienced doctors across various specialties.</p>
            </div>

            <div className="bg-white border border-gray-100 shadow-sm rounded-2xl p-10 hover:shadow-xl hover:border-green-100 transform hover:-translate-y-1 transition-all duration-300 text-center flex flex-col items-center group">
              <div className="w-16 h-16 rounded-2xl bg-green-50 text-green-500 flex items-center justify-center text-3xl mb-6 group-hover:bg-green-500 group-hover:text-white transition-colors duration-300">
                <FaHospital />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Advanced Facilities</h3>
              <p className="text-gray-500 text-sm leading-relaxed">State-of-the-art clinics equipped with modern medical technology.</p>
            </div>

            <div className="bg-white border border-gray-100 shadow-sm rounded-2xl p-10 hover:shadow-xl hover:border-red-100 transform hover:-translate-y-1 transition-all duration-300 text-center flex flex-col items-center group">
              <div className="w-16 h-16 rounded-2xl bg-red-50 text-red-500 flex items-center justify-center text-3xl mb-6 group-hover:bg-red-500 group-hover:text-white transition-colors duration-300">
                <FaHeartbeat />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Patient Focused Care</h3>
              <p className="text-gray-500 text-sm leading-relaxed">Personalized care and support at every step of your journey.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Our Services */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <p className="text-blue-600 font-bold text-sm tracking-widest uppercase mb-2">Our Services</p>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900">Comprehensive Healthcare Solutions</h2>
          </div>

          <div className="grid grid-cols-5 md:grid-cols-1 gap-6">
            <div className="bg-white border border-gray-100 rounded-2xl p-6 hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] hover:border-blue-200 transform hover:-translate-y-1 transition-all duration-300 group cursor-pointer" onClick={() => navigate('/services')}>
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-2xl mb-6 group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
                <FaStethoscope />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">General Medicine</h3>
              <p className="text-gray-500 text-sm mb-6 leading-relaxed">Complete primary care for you and your family.</p>
              <button className="text-blue-600 text-sm font-semibold flex items-center gap-1 group-hover:gap-2 transition-all">
                Learn More <FaChevronRight className="text-[10px]" />
              </button>
            </div>

            <div className="bg-white border border-gray-100 rounded-2xl p-6 hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] hover:border-blue-200 transform hover:-translate-y-1 transition-all duration-300 group cursor-pointer" onClick={() => navigate('/services')}>
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-2xl mb-6 group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
                <MdOutlineScience />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Diagnostics</h3>
              <p className="text-gray-500 text-sm mb-6 leading-relaxed">Accurate and advanced diagnostic services.</p>
              <button className="text-blue-600 text-sm font-semibold flex items-center gap-1 group-hover:gap-2 transition-all">
                Learn More <FaChevronRight className="text-[10px]" />
              </button>
            </div>

            <div className="bg-white border border-gray-100 rounded-2xl p-6 hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] hover:border-blue-200 transform hover:-translate-y-1 transition-all duration-300 group cursor-pointer" onClick={() => navigate('/services')}>
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-2xl mb-6 group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
                <MdOutlineMedicalServices />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Specialist Care</h3>
              <p className="text-gray-500 text-sm mb-6 leading-relaxed">Expert care across multiple specializations.</p>
              <button className="text-blue-600 text-sm font-semibold flex items-center gap-1 group-hover:gap-2 transition-all">
                Learn More <FaChevronRight className="text-[10px]" />
              </button>
            </div>

            <div className="bg-white border border-gray-100 rounded-2xl p-6 hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] hover:border-blue-200 transform hover:-translate-y-1 transition-all duration-300 group cursor-pointer" onClick={() => navigate('/services')}>
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-2xl mb-6 group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
                <MdHealthAndSafety />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Preventive Care</h3>
              <p className="text-gray-500 text-sm mb-6 leading-relaxed">Regular checkups and health screenings.</p>
              <button className="text-blue-600 text-sm font-semibold flex items-center gap-1 group-hover:gap-2 transition-all">
                Learn More <FaChevronRight className="text-[10px]" />
              </button>
            </div>

            <div className="bg-white border border-gray-100 rounded-2xl p-6 hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] hover:border-blue-200 transform hover:-translate-y-1 transition-all duration-300 group cursor-pointer" onClick={() => navigate('/services')}>
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-2xl mb-6 group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
                <FaHeartbeat />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Health Programs</h3>
              <p className="text-gray-500 text-sm mb-6 leading-relaxed">Wellness programs tailored for you.</p>
              <button className="text-blue-600 text-sm font-semibold flex items-center gap-1 group-hover:gap-2 transition-all">
                Learn More <FaChevronRight className="text-[10px]" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Our Impact Section */}
      <section className="py-16 bg-gray-50 border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-blue-600 font-bold text-sm tracking-widest uppercase mb-2">Our Impact</p>
          <h2 className="text-3xl font-bold text-gray-900 mb-12">Trusted Care, Proven Results</h2>

          <div className="grid grid-cols-6 md:grid-cols-2 gap-8 divide-x divide-gray-200">
            <div className="flex flex-col items-center justify-center">
              <h4 className="text-3xl md:text-4xl font-bold text-blue-600 mb-2">25K+</h4>
              <p className="text-gray-600 text-sm">Appointments</p>
            </div>
            <div className="flex flex-col items-center justify-center">
              <h4 className="text-3xl md:text-4xl font-bold text-blue-600 mb-2">15+</h4>
              <p className="text-gray-600 text-sm">Clinics</p>
            </div>
            <div className="flex flex-col items-center justify-center">
              <h4 className="text-3xl md:text-4xl font-bold text-blue-600 mb-2">50+</h4>
              <p className="text-gray-600 text-sm">Doctors</p>
            </div>
            <div className="flex flex-col items-center justify-center">
              <h4 className="text-3xl md:text-4xl font-bold text-blue-600 mb-2">20K+</h4>
              <p className="text-gray-600 text-sm">Happy Patients</p>
            </div>
            <div className="flex flex-col items-center justify-center">
              <h4 className="text-3xl md:text-4xl font-bold text-blue-600 mb-2">100+</h4>
              <p className="text-gray-600 text-sm">Services</p>
            </div>
            <div className="flex flex-col items-center justify-center">
              <h4 className="text-3xl md:text-4xl font-bold text-blue-600 mb-2">98%</h4>
              <p className="text-gray-600 text-sm">Satisfaction Rate</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="bg-blue-600 rounded-2xl flex flex-row md:flex-col items-center justify-between p-12 md:p-10 relative overflow-hidden">
            {/* Background pattern circles */}
            <div className="absolute top-0 right-0 -mt-20 -mr-20 w-64 h-64 bg-blue-500 rounded-full opacity-50 blur-3xl"></div>
            <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-64 h-64 bg-blue-700 rounded-full opacity-50 blur-3xl"></div>

            <div className="flex items-center gap-6 relative z-10 mb-8 md:mb-0">
              <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center text-blue-600 text-2xl shrink-0">
                <BsCalendarDate />
              </div>
              <div>
                <h3 className="text-3xl md:text-2xl font-bold text-white mb-2">Schedule Your Appointment Today</h3>
                <p className="text-blue-100 text-base md:text-sm max-w-lg">
                  Book online in less than a minute and take the first step toward better health.
                </p>
              </div>
            </div>

            <button
              onClick={() => navigate('/book-appointment')}
              className="relative z-10 bg-white hover:bg-gray-50 text-blue-600 px-8 py-3.5 rounded flex items-center gap-2 font-bold transition-transform hover:scale-105 duration-300 whitespace-nowrap shadow-lg"
            >
              Book Appointment <FaChevronRight className="text-sm ml-1" />
            </button>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <p className="text-blue-600 font-bold text-sm tracking-widest uppercase mb-2">What Patients Say</p>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900">Stories of Trust & Care</h2>
          </div>

          <div className="grid grid-cols-3 md:grid-cols-1 gap-8">
            <div className="border border-gray-100 bg-white rounded-2xl p-8 hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] transform hover:-translate-y-1 transition-all duration-300">
              <div className="text-blue-500 text-5xl font-serif leading-none mb-4">"</div>
              <p className="text-gray-500 text-sm leading-relaxed mb-6 min-h-[80px]">
                Amazing experience! The doctors were very supportive and the staff is incredibly kind.
              </p>
              <div className="flex text-yellow-400 text-sm mb-6">
                <FaStar /><FaStar /><FaStar /><FaStar /><FaStar />
              </div>
              <div className="flex items-center gap-4">
                <img src="https://i.pravatar.cc/100?img=4" alt="Priya S." className="w-12 h-12 rounded-full object-cover border border-gray-100" />
                <div>
                  <h4 className="font-bold text-gray-900 text-sm">Priya S.</h4>
                  <p className="text-xs text-gray-400">Patient</p>
                </div>
              </div>
            </div>

            <div className="border border-gray-100 bg-white rounded-2xl p-8 hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] transform hover:-translate-y-1 transition-all duration-300">
              <div className="text-blue-500 text-5xl font-serif leading-none mb-4">"</div>
              <p className="text-gray-500 text-sm leading-relaxed mb-6 min-h-[80px]">
                ClinicCare provides world-class facilities and genuine care. Highly recommended!
              </p>
              <div className="flex text-yellow-400 text-sm mb-6">
                <FaStar /><FaStar /><FaStar /><FaStar /><FaStar />
              </div>
              <div className="flex items-center gap-4">
                <img src="https://i.pravatar.cc/100?img=5" alt="Rahul Mehta" className="w-12 h-12 rounded-full object-cover border border-gray-100" />
                <div>
                  <h4 className="font-bold text-gray-900 text-sm">Rahul Mehta</h4>
                  <p className="text-xs text-gray-400">Patient</p>
                </div>
              </div>
            </div>

            <div className="border border-gray-100 bg-white rounded-2xl p-8 hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] transform hover:-translate-y-1 transition-all duration-300">
              <div className="text-blue-500 text-5xl font-serif leading-none mb-4">"</div>
              <p className="text-gray-500 text-sm leading-relaxed mb-6 min-h-[80px]">
                I felt comfortable and well taken care of throughout my treatment.
              </p>
              <div className="flex text-yellow-400 text-sm mb-6">
                <FaStar /><FaStar /><FaStar /><FaStar /><FaStar />
              </div>
              <div className="flex items-center gap-4">
                <img src="https://i.pravatar.cc/100?img=9" alt="Anita Verma" className="w-12 h-12 rounded-full object-cover border border-gray-100" />
                <div>
                  <h4 className="font-bold text-gray-900 text-sm">Anita Verma</h4>
                  <p className="text-xs text-gray-400">Patient</p>
                </div>
              </div>
            </div>
          </div>

          {/* Pagination dots */}
          <div className="flex justify-center gap-2 mt-10">
            <div className="w-2 h-2 rounded-full bg-blue-600"></div>
            <div className="w-2 h-2 rounded-full bg-gray-300"></div>
            <div className="w-2 h-2 rounded-full bg-gray-300"></div>
            <div className="w-2 h-2 rounded-full bg-gray-300"></div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default ClientDashboard;
