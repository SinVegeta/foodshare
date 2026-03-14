import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { register } from '../redux/slices/authSlice';
import { toast } from 'react-toastify';

const Register = () => {
  const [step, setStep] = useState(1); // Multi-step form
  const [formData, setFormData] = useState({
    // Basic info
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    role: 'public', // restaurant, ngo, public

    // Restaurant specific
    restaurantData: {
      restaurantName: '',
      businessType: 'restaurant',
      address: '',
      latitude: '',
      longitude: '',
      phone: '',
      cuisineType: [],
      operatingHours: {},
    },

    // NGO specific
    ngoData: {
      organizationName: '',
      registrationNumber: '',
      address: '',
      latitude: '',
      longitude: '',
      phone: '',
      coverageArea: 10,
      capacity: 100,
      servicesOffered: [],
    },
  });

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoading, isAuthenticated, error } = useSelector(
    (state) => state.auth
  );

  useEffect(() => {
    if (isAuthenticated) {
      toast.success('Registration successful!');
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.startsWith('restaurant.')) {
      const field = name.split('.')[1];
      setFormData({
        ...formData,
        restaurantData: { ...formData.restaurantData, [field]: value },
      });
    } else if (name.startsWith('ngo.')) {
      const field = name.split('.')[1];
      setFormData({
        ...formData,
        ngoData: { ...formData.ngoData, [field]: value },
      });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const validateStep1 = () => {
    if (!formData.name || !formData.email || !formData.password) {
      toast.error('Please fill in all required fields');
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error('Please enter a valid email');
      return false;
    }

    if (formData.password.length < 8) {
      toast.error('Password must be at least 8 characters');
      return false;
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return false;
    }

    return true;
  };

  const validateStep2 = () => {
    if (formData.role === 'restaurant') {
      if (!formData.restaurantData.restaurantName || !formData.restaurantData.address) {
        toast.error('Please fill in restaurant details');
        return false;
      }
    } else if (formData.role === 'ngo') {
      if (!formData.ngoData.organizationName || !formData.ngoData.registrationNumber) {
        toast.error('Please fill in NGO details');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (step === 1 && validateStep1()) {
      if (formData.role === 'public') {
        // Skip step 2 for public users
        handleSubmit();
      } else {
        setStep(2);
      }
    }
  };

  const handleBack = () => {
    setStep(1);
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();

    if (step === 2 && !validateStep2()) {
      return;
    }

    // Prepare data based on role
    const submitData = {
      name: formData.name,
      email: formData.email,
      password: formData.password,
      role: formData.role,
      phone: formData.phone || undefined,
    };

    if (formData.role === 'restaurant' && formData.restaurantData.restaurantName) {
      submitData.restaurantData = {
        ...formData.restaurantData,
        location: formData.restaurantData.latitude && formData.restaurantData.longitude ? {
          type: 'Point',
          coordinates: [
            parseFloat(formData.restaurantData.longitude),
            parseFloat(formData.restaurantData.latitude),
          ],
        } : undefined,
      };
    } else if (formData.role === 'ngo' && formData.ngoData.organizationName) {
      submitData.ngoData = {
        ...formData.ngoData,
        location: formData.ngoData.latitude && formData.ngoData.longitude ? {
          type: 'Point',
          coordinates: [
            parseFloat(formData.ngoData.longitude),
            parseFloat(formData.ngoData.latitude),
          ],
        } : undefined,
        coverageArea: parseInt(formData.ngoData.coverageArea),
        capacity: parseInt(formData.ngoData.capacity),
      };
    }

    dispatch(register(submitData));
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-green-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl w-full space-y-8 bg-white p-8 rounded-xl shadow-card">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Create your account
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-medium text-primary-600 hover:text-primary-500"
            >
              Sign in
            </Link>
          </p>
        </div>

        {/* Progress indicator */}
        <div className="flex items-center justify-center space-x-4">
          <div className={`flex items-center ${step >= 1 ? 'text-primary-600' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 1 ? 'bg-primary-600 text-white' : 'bg-gray-200'}`}>
              1
            </div>
            <span className="ml-2 text-sm font-medium">Basic Info</span>
          </div>
          {formData.role !== 'public' && (
            <>
              <div className="w-16 h-0.5 bg-gray-200"></div>
              <div className={`flex items-center ${step >= 2 ? 'text-primary-600' : 'text-gray-400'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 2 ? 'bg-primary-600 text-white' : 'bg-gray-200'}`}>
                  2
                </div>
                <span className="ml-2 text-sm font-medium">
                  {formData.role === 'restaurant' ? 'Restaurant' : 'Organization'} Details
                </span>
              </div>
            </>
          )}
        </div>

        <form className="mt-8 space-y-6">
          {/* Step 1: Basic Information */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-2">
                  I am a *
                </label>
                <select
                  id="role"
                  name="role"
                  className="input-field"
                  value={formData.role}
                  onChange={handleChange}
                >
                  <option value="public">Individual / Public User</option>
                  <option value="restaurant">Restaurant / Business</option>
                  <option value="ngo">NGO / Charity Organization</option>
                </select>
              </div>

              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name *
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  className="input-field"
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address *
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  className="input-field"
                  placeholder="john@example.com"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number
                </label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  className="input-field"
                  placeholder="+1234567890"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                  Password *
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  className="input-field"
                  placeholder="Minimum 8 characters"
                  value={formData.password}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
                  Confirm Password *
                </label>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  required
                  className="input-field"
                  placeholder="Re-enter password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                />
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="btn-primary w-full"
              >
                {formData.role === 'public' ? 'Register' : 'Next'}
              </button>
            </div>
          )}

          {/* Step 2: Role-specific details */}
          {step === 2 && formData.role === 'restaurant' && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900">Restaurant Details</h3>
              
              <div>
                <label htmlFor="restaurant.restaurantName" className="block text-sm font-medium text-gray-700 mb-2">
                  Restaurant Name *
                </label>
                <input
                  id="restaurant.restaurantName"
                  name="restaurant.restaurantName"
                  type="text"
                  required
                  className="input-field"
                  placeholder="John's Pizza Palace"
                  value={formData.restaurantData.restaurantName}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label htmlFor="restaurant.address" className="block text-sm font-medium text-gray-700 mb-2">
                  Address *
                </label>
                <textarea
                  id="restaurant.address"
                  name="restaurant.address"
                  rows={2}
                  required
                  className="input-field"
                  placeholder="123 Main St, City, State, ZIP"
                  value={formData.restaurantData.address}
                  onChange={handleChange}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="restaurant.latitude" className="block text-sm font-medium text-gray-700 mb-2">
                    Latitude
                  </label>
                  <input
                    id="restaurant.latitude"
                    name="restaurant.latitude"
                    type="number"
                    step="any"
                    className="input-field"
                    placeholder="40.7128"
                    value={formData.restaurantData.latitude}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label htmlFor="restaurant.longitude" className="block text-sm font-medium text-gray-700 mb-2">
                    Longitude
                  </label>
                  <input
                    id="restaurant.longitude"
                    name="restaurant.longitude"
                    type="number"
                    step="any"
                    className="input-field"
                    placeholder="-74.0060"
                    value={formData.restaurantData.longitude}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="restaurant.phone" className="block text-sm font-medium text-gray-700 mb-2">
                  Restaurant Phone
                </label>
                <input
                  id="restaurant.phone"
                  name="restaurant.phone"
                  type="tel"
                  className="input-field"
                  placeholder="+1234567890"
                  value={formData.restaurantData.phone}
                  onChange={handleChange}
                />
              </div>

              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={handleBack}
                  className="btn-secondary flex-1"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={isLoading}
                  className="btn-primary flex-1"
                >
                  {isLoading ? 'Registering...' : 'Register'}
                </button>
              </div>
            </div>
          )}

          {step === 2 && formData.role === 'ngo' && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900">Organization Details</h3>
              
              <div>
                <label htmlFor="ngo.organizationName" className="block text-sm font-medium text-gray-700 mb-2">
                  Organization Name *
                </label>
                <input
                  id="ngo.organizationName"
                  name="ngo.organizationName"
                  type="text"
                  required
                  className="input-field"
                  placeholder="Food For All Foundation"
                  value={formData.ngoData.organizationName}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label htmlFor="ngo.registrationNumber" className="block text-sm font-medium text-gray-700 mb-2">
                  Registration Number *
                </label>
                <input
                  id="ngo.registrationNumber"
                  name="ngo.registrationNumber"
                  type="text"
                  required
                  className="input-field"
                  placeholder="NGO-123456"
                  value={formData.ngoData.registrationNumber}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label htmlFor="ngo.address" className="block text-sm font-medium text-gray-700 mb-2">
                  Address *
                </label>
                <textarea
                  id="ngo.address"
                  name="ngo.address"
                  rows={2}
                  required
                  className="input-field"
                  placeholder="456 Elm St, City, State, ZIP"
                  value={formData.ngoData.address}
                  onChange={handleChange}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="ngo.latitude" className="block text-sm font-medium text-gray-700 mb-2">
                    Latitude
                  </label>
                  <input
                    id="ngo.latitude"
                    name="ngo.latitude"
                    type="number"
                    step="any"
                    className="input-field"
                    placeholder="40.7128"
                    value={formData.ngoData.latitude}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label htmlFor="ngo.longitude" className="block text-sm font-medium text-gray-700 mb-2">
                    Longitude
                  </label>
                  <input
                    id="ngo.longitude"
                    name="ngo.longitude"
                    type="number"
                    step="any"
                    className="input-field"
                    placeholder="-74.0060"
                    value={formData.ngoData.longitude}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="ngo.coverageArea" className="block text-sm font-medium text-gray-700 mb-2">
                    Coverage Area (km)
                  </label>
                  <input
                    id="ngo.coverageArea"
                    name="ngo.coverageArea"
                    type="number"
                    className="input-field"
                    placeholder="10"
                    value={formData.ngoData.coverageArea}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label htmlFor="ngo.capacity" className="block text-sm font-medium text-gray-700 mb-2">
                    Daily Capacity (meals)
                  </label>
                  <input
                    id="ngo.capacity"
                    name="ngo.capacity"
                    type="number"
                    className="input-field"
                    placeholder="100"
                    value={formData.ngoData.capacity}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-sm text-yellow-800">
                  ⚠️ Your organization will need to be verified by an admin before you can start accepting pickups.
                </p>
              </div>

              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={handleBack}
                  className="btn-secondary flex-1"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={isLoading}
                  className="btn-primary flex-1"
                >
                  {isLoading ? 'Registering...' : 'Register'}
                </button>
              </div>
            </div>
          )}
        </form>

        <p className="text-xs text-center text-gray-500">
          By registering, you agree to our Terms of Service and Privacy Policy
        </p>
      </div>
    </div>
  );
};

export default Register;
