import React from 'react';
import { Link } from 'react-router-dom';
import { 
  FaLeaf, 
  FaHandHoldingHeart, 
  FaChartLine, 
  FaMapMarkedAlt,
  FaUsers,
  FaSeedling
} from 'react-icons/fa';

const Landing = () => {
  const stats = [
    { number: '10,000+', label: 'Meals Donated', icon: FaHandHoldingHeart },
    { number: '500+', label: 'Restaurants', icon: FaUsers },
    { number: '200+', label: 'NGO Partners', icon: FaSeedling },
    { number: '25 Tons', label: 'CO₂ Saved', icon: FaLeaf }
  ];

  const features = [
    {
      icon: FaMapMarkedAlt,
      title: 'Real-Time Food Map',
      description: 'Find available food donations near you with our interactive map powered by Google Maps.'
    },
    {
      icon: FaChartLine,
      title: 'Impact Analytics',
      description: 'Track your donation impact with detailed analytics on meals served and carbon footprint saved.'
    },
    {
      icon: FaLeaf,
      title: 'Reduce Food Waste',
      description: 'Help fight climate change by preventing good food from going to landfills.'
    },
    {
      icon: FaHandHoldingHeart,
      title: 'Help Communities',
      description: 'Connect surplus food with people who need it most through verified NGO partners.'
    }
  ];

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-green-600 to-green-800 text-white py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-5xl font-bold mb-6 animate-fade-in">
              Fight Hunger, Reduce Waste
            </h1>
            <p className="text-xl mb-8 text-green-100">
              Connect restaurants with surplus food to NGOs and people in need. 
              Together, we can make a difference.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link to="/register" className="bg-white text-green-600 px-8 py-3 rounded-lg font-semibold text-lg hover:bg-green-50 transition">
                Get Started
              </Link>
              <Link to="/map" className="bg-transparent border-2 border-white text-white px-8 py-3 rounded-lg font-semibold text-lg hover:bg-white hover:text-green-600 transition">
                Explore Map
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center animate-fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
                <stat.icon className="text-4xl text-green-600 mx-auto mb-3" />
                <div className="text-3xl font-bold text-gray-900">{stat.number}</div>
                <div className="text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">How It Works</h2>
            <p className="text-xl text-gray-600">Simple, effective, and impactful</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="card text-center hover:shadow-lg transition">
                <feature.icon className="text-5xl text-green-600 mx-auto mb-4" />
                <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-green-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-4">Ready to Make a Difference?</h2>
          <p className="text-xl mb-8 text-green-100">
            Join hundreds of restaurants and NGOs already making an impact
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/register?role=restaurant" className="bg-white text-green-600 px-8 py-3 rounded-lg font-semibold hover:bg-green-50 transition">
              I'm a Restaurant
            </Link>
            <Link to="/register?role=ngo" className="bg-transparent border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-green-600 transition">
              I'm an NGO
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Landing;
