import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import axios from 'axios';

const RestaurantHome = () => {
  const { user, token } = useSelector((state) => state.auth);
  const [activeTab, setActiveTab] = useState('overview');
  const [foodListings, setFoodListings] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const [formData, setFormData] = useState({
    foodName: '',
    category: 'Cooked Meals',
    quantity: '',
    unit: 'kg',
    description: '',
    expiresAt: '',
    pickupInstructions: ''
  });

  useEffect(() => {
    fetchFoodListings();
    fetchStats();
  }, []);

  const fetchFoodListings = async () => {
    try {
      setLoading(true);
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };
      const { data } = await axios.get(
        `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/food/my/listings`,
        config
      );
      setFoodListings(data.data || []);
    } catch (error) {
      console.error('Error fetching food listings:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      setStats({
        totalDonations: 0,
        totalFoodDonated: 0,
        carbonSaved: 0,
        peopleServed: 0
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleCreateListing = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      };

      const payload = {
        foodName: formData.foodName,
        category: formData.category,
        quantity: {
          value: parseFloat(formData.quantity),
          unit: formData.unit
        },
        description: formData.description,
        preparedAt: new Date().toISOString(),
        expiresAt: new Date(formData.expiresAt).toISOString(),
        pickupWindow: {
          start: new Date().toISOString(),
          end: new Date(formData.expiresAt).toISOString()
        },
        pickupInstructions: formData.pickupInstructions
      };

      await axios.post(
        `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/food`,
        payload,
        config
      );

      setFormData({
        foodName: '',
        category: 'Cooked Meals',
        quantity: '',
        unit: 'kg',
        description: '',
        expiresAt: '',
        pickupInstructions: ''
      });
      setShowCreateForm(false);
      fetchFoodListings();
      alert('Food listing created successfully!');
    } catch (error) {
      console.error('Error creating listing:', error);
      alert(error.response?.data?.message || 'Failed to create listing');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteListing = async (id) => {
    if (!confirm('Are you sure you want to delete this listing?')) return;

    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };
      await axios.delete(
        `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/food/${id}`,
        config
      );
      fetchFoodListings();
      alert('Listing deleted successfully!');
    } catch (error) {
      console.error('Error deleting listing:', error);
      alert('Failed to delete listing');
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadge = (status) => {
    const badges = {
      available: 'badge badge-success',
      claimed: 'badge badge-warning',
      completed: 'badge badge-info',
      expired: 'badge badge-danger'
    };
    return badges[status] || 'badge';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900">Restaurant Dashboard</h1>
          <p className="text-gray-600 mt-1">Welcome back, {user?.name || 'Restaurant'}!</p>
        </div>
      </div>

      <div className="bg-white border-b">
        <div className="container mx-auto px-4">
          <nav className="flex space-x-8">
            <button
              onClick={() => setActiveTab('overview')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'overview'
                  ? 'border-green-500 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              📊 Overview
            </button>
            <button
              onClick={() => setActiveTab('listings')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'listings'
                  ? 'border-green-500 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              📋 My Listings
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'history'
                  ? 'border-green-500 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              📜 History
            </button>
          </nav>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {activeTab === 'overview' && (
          <div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Total Donations</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {stats?.totalDonations || 0}
                    </p>
                  </div>
                  <div className="text-4xl">🎁</div>
                </div>
              </div>

              <div className="card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Food Donated</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {stats?.totalFoodDonated || 0} kg
                    </p>
                  </div>
                  <div className="text-4xl">🍽️</div>
                </div>
              </div>

              <div className="card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">People Served</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {stats?.peopleServed || 0}
                    </p>
                  </div>
                  <div className="text-4xl">👥</div>
                </div>
              </div>

              <div className="card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">CO₂ Saved</p>
                    <p className="text-2xl font-bold text-green-600">
                      {stats?.carbonSaved || 0} kg
                    </p>
                  </div>
                  <div className="text-4xl">🌱</div>
                </div>
              </div>
            </div>

            <div className="card mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  onClick={() => {
                    setShowCreateForm(true);
                    setActiveTab('listings');
                  }}
                  className="btn-primary"
                >
                  + Create New Listing
                </button>
                <button
                  onClick={() => setActiveTab('listings')}
                  className="btn-secondary"
                >
                  View Active Listings
                </button>
                <button
                  onClick={() => setActiveTab('history')}
                  className="btn-secondary"
                >
                  View History
                </button>
              </div>
            </div>

            <div className="card">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Activity</h2>
              {foodListings.length === 0 ? (
                <p className="text-gray-500 text-center py-8">
                  No activity yet. Create your first food listing to get started!
                </p>
              ) : (
                <div className="space-y-3">
                  {foodListings.slice(0, 5).map((listing) => (
                    <div
                      key={listing._id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                    >
                      <div>
                        <p className="font-medium text-gray-900">{listing.foodName}</p>
                        <p className="text-sm text-gray-600">
                          {listing.quantity?.value} {listing.quantity?.unit} • Expires: {formatDate(listing.expiresAt)}
                        </p>
                      </div>
                      <span className={getStatusBadge(listing.status)}>
                        {listing.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'listings' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">My Food Listings</h2>
              <button
                onClick={() => setShowCreateForm(!showCreateForm)}
                className="btn-primary"
              >
                {showCreateForm ? 'Cancel' : '+ Create New Listing'}
              </button>
            </div>

            {showCreateForm && (
              <div className="card mb-8">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Create Food Listing</h3>
                <form onSubmit={handleCreateListing} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Food Name *
                      </label>
                      <input
                        type="text"
                        name="foodName"
                        value={formData.foodName}
                        onChange={handleInputChange}
                        className="input"
                        placeholder="e.g., Pizza, Curry, Bread"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Category *
                      </label>
                      <select
                        name="category"
                        value={formData.category}
                        onChange={handleInputChange}
                        className="input"
                        required
                      >
                        <option value="Cooked Meals">Cooked Meals</option>
                        <option value="Bakery">Bakery</option>
                        <option value="Dairy">Dairy</option>
                        <option value="Fruits & Vegetables">Fruits & Vegetables</option>
                        <option value="Packaged Food">Packaged Food</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Quantity *
                        </label>
                        <input
                          type="number"
                          name="quantity"
                          value={formData.quantity}
                          onChange={handleInputChange}
                          className="input"
                          placeholder="0"
                          min="0.1"
                          step="0.1"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Unit *
                        </label>
                        <select
                          name="unit"
                          value={formData.unit}
                          onChange={handleInputChange}
                          className="input"
                          required
                        >
                          <option value="kg">kg</option>
                          <option value="pieces">pieces</option>
                          <option value="servings">servings</option>
                          <option value="plates">plates</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Expires At *
                      </label>
                      <input
                        type="datetime-local"
                        name="expiresAt"
                        value={formData.expiresAt}
                        onChange={handleInputChange}
                        className="input"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Description
                      </label>
                      <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleInputChange}
                        className="input"
                        rows="3"
                        placeholder="Describe the food item..."
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Pickup Instructions
                    </label>
                    <textarea
                      name="pickupInstructions"
                      value={formData.pickupInstructions}
                      onChange={handleInputChange}
                      className="input"
                      rows="2"
                      placeholder="Enter pickup instructions..."
                    />
                  </div>

                  <div className="flex gap-4">
                    <button type="submit" className="btn-primary" disabled={loading}>
                      {loading ? 'Creating...' : 'Create Listing'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowCreateForm(false)}
                      className="btn-secondary"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {loading ? (
              <div className="text-center py-12">
                <p className="text-gray-500">Loading listings...</p>
              </div>
            ) : foodListings.length === 0 ? (
              <div className="card text-center py-12">
                <p className="text-gray-500 mb-4">No food listings yet.</p>
                <button
                  onClick={() => setShowCreateForm(true)}
                  className="btn-primary"
                >
                  Create Your First Listing
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {foodListings.map((listing) => (
                  <div key={listing._id} className="card">
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="text-lg font-bold text-gray-900">
                        {listing.foodName}
                      </h3>
                      <span className={getStatusBadge(listing.status)}>
                        {listing.status}
                      </span>
                    </div>

                    <div className="space-y-2 mb-4">
                      <p className="text-gray-600">
                        <span className="font-medium">Quantity:</span>{' '}
                        {listing.quantity?.value} {listing.quantity?.unit}
                      </p>
                      <p className="text-gray-600">
                        <span className="font-medium">Expires:</span>{' '}
                        {formatDate(listing.expiresAt)}
                      </p>
                      {listing.description && (
                        <p className="text-gray-600 text-sm">{listing.description}</p>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleDeleteListing(listing._id)}
                        className="text-sm text-red-600 hover:text-red-700 font-medium"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'history' && (
          <div className="card">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Donation History</h2>
            <p className="text-gray-500 text-center py-8">
              Your donation history will appear here once you start making donations.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default RestaurantHome;
