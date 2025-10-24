import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Star, Award, Users } from 'lucide-react';

const Home = () => {
  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-primary-600 to-primary-800 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="animate-fadeIn">
              <h1 className="text-4xl md:text-5xl font-bold mb-6">
                Your Beauty, Our Passion
              </h1>
              <p className="text-xl mb-8 text-primary-100">
                Experience premium beauty services in the heart of Negombo. 
                Professional care, personalized attention, stunning results.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link
                  to="/booking"
                  className="px-8 py-3 bg-white text-primary-600 rounded-lg font-semibold hover:bg-gray-100 transition"
                >
                  Book Appointment
                </Link>
                <Link
                  to="/services"
                  className="px-8 py-3 border-2 border-white text-white rounded-lg font-semibold hover:bg-white hover:text-primary-600 transition"
                >
                  View Services
                </Link>
              </div>
            </div>
            <div className="hidden md:block">
              <img
                src="/images/hero-image.jpg"
                alt="Beauty Services"
                className="rounded-lg shadow-2xl"
                onError={(e) => {
                  e.target.src = 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800';
                }}
              />
            </div>
          </div>
        </div>
      </section>
      
      {/* Stats Section */}
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <StatCard icon={<Users />} value="500+" label="Happy Clients" />
            <StatCard icon={<Award />} value="5+" label="Years Experience" />
            <StatCard icon={<Star />} value="4.9" label="Average Rating" />
            <StatCard icon={<Calendar />} value="1000+" label="Services Done" />
          </div>
        </div>
      </section>
      
      {/* Featured Services */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Our Popular Services
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Discover our most loved beauty treatments, crafted to enhance your natural beauty
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <ServiceCard
              image="https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=400"
              title="Bridal Makeup"
              description="Look stunning on your special day with our expert bridal makeup services"
              price="15,000"
            />
            <ServiceCard
              image="https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=400"
              title="Hair Styling"
              description="From cuts to colors, we create the perfect look for you"
              price="3,500"
            />
            <ServiceCard
              image="https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?w=400"
              title="Spa Treatment"
              description="Relax and rejuvenate with our luxurious spa treatments"
              price="5,000"
            />
          </div>
          
          <div className="text-center mt-12">
            <Link
              to="/services"
              className="inline-block px-8 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition"
            >
              View All Services
            </Link>
          </div>
        </div>
      </section>
      
      {/* Why Choose Us */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Why Choose Aathira Beauty?
            </h2>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard
              icon="✨"
              title="Expert Professionals"
              description="Our team consists of certified and experienced beauty experts"
            />
            <FeatureCard
              icon="🎨"
              title="Premium Products"
              description="We use only high-quality, branded products for all treatments"
            />
            <FeatureCard
              icon="💝"
              title="Personalized Care"
              description="Each service is customized to your unique needs and preferences"
            />
          </div>
        </div>
      </section>
      
      {/* CTA Section */}
      <section className="py-16 bg-primary-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Ready to Transform Your Look?
          </h2>
          <p className="text-xl mb-8 text-primary-100">
            Book your appointment today and experience the Aathira difference
          </p>
          <Link
            to="/booking"
            className="inline-block px-8 py-3 bg-white text-primary-600 rounded-lg font-semibold hover:bg-gray-100 transition"
          >
            Book Now
          </Link>
        </div>
      </section>
    </div>
  );
};

const StatCard = ({ icon, value, label }) => (
  <div className="text-center">
    <div className="inline-flex items-center justify-center w-12 h-12 bg-primary-100 text-primary-600 rounded-lg mb-4">
      {icon}
    </div>
    <div className="text-3xl font-bold text-gray-900 mb-2">{value}</div>
    <div className="text-gray-600">{label}</div>
  </div>
);

const ServiceCard = ({ image, title, description, price }) => (
  <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition">
    <img src={image} alt={title} className="w-full h-48 object-cover" />
    <div className="p-6">
      <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600 mb-4">{description}</p>
      <div className="flex items-center justify-between">
        <span className="text-2xl font-bold text-primary-600">LKR {price}</span>
        <Link
          to="/booking"
          className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
        >
          Book Now
        </Link>
      </div>
    </div>
  </div>
);

const FeatureCard = ({ icon, title, description }) => (
  <div className="text-center p-6">
    <div className="text-5xl mb-4">{icon}</div>
    <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
    <p className="text-gray-600">{description}</p>
  </div>
);

export default Home;