import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import axios from 'axios';

const NGOHome = () => {
  const { user, token } = useSelector((state) => state.auth);
  const [activeTab, setActiveTab] = useState('overview');
  const [nearbyFood, setNearbyFood] = useState([]);
  const [activePickups, setActivePickups] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedFood, setSelectedFood] = useState(null);

  useEffect(() => {
    fetchStats();
    if (activeTab === 'nearby') {
      fetchNearbyFood();
    } else if (activeTab === 'pickups') {
      fetchActivePickups();
    }
  }, [activeTab]);

  const fetchNearbyFood = async () => {
    try {
      setLoading(true);
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };
      const { data } = await axios.get(
        `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/food/nearby`,
        config
      );
      setNearbyFood(data.data || []);
    } catch (error) {
      console.error('Error fetching nearby food:', error);
      alert(error.response?.data?.message || 'Could not fetch food listings.');
    } finally {
      setLoading(false);
    }
  };

  const fetchActivePickups = async () => {
    try {
      setLoading(true);
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };
      const { data } = await axios.get(
        `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/pickup/ngo/active`,
        config
      );
      setActivePickups(data.data || []);
    } catch (error) {
      console.error('Error fetching active pickups:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      setStats({
        totalPickups: 0,
        totalFood: 0,
        peopleHelped: 0,
        carbonSaved: 0
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleCreatePickup = async (foodId) => {
    const pickupTime = prompt('Enter pickup time (e.g., "in 30 minutes" or specific time):');
    if (!pickupTime) return;

    try {
      setLoading(true);
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      };

      const scheduledTime = new Date();
      scheduledTime.setMinutes(scheduledTime.getMinutes() + 30);

      await axios.post(
        `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/pickup`,
        {
          foodListingId: foodId,
          scheduledPickupTime: scheduledTime.toISOString()
        },
        config
      );

      alert('Pickup request created successfully!');
      fetchNearbyFood();
      fetchActivePickups();
    } catch (error) {
      console.error('Error creating pickup:', error);
      alert(error.response?.data?.message || 'Failed to create pickup request');
    } finally {
      setLoading(false);
    }
  };

  const handleStartPickup = async (pickupId) => {
    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };
      await axios.put(
        `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/pickup/${pickupId}/start`,
        {},
        config
      );
      alert('Pickup started!');
      fetchActivePickups();
    } catch (error) {
      console.error('Error starting pickup:', error);
      alert('Failed to start pickup');
    }
  };

  const handleCompletePickup = async (pickupId) => {
    const actualQuantity = prompt('Enter actual quantity collected:');
    if (!actualQuantity) return;

    const parsedQuantity = parseFloat(actualQuantity);
    if (Number.isNaN(parsedQuantity) || parsedQuantity <= 0) {
      alert('Please enter a valid positive quantity');
      return;
    }

    const pickup = activePickups.find((item) => item._id === pickupId);
    const quantityUnit = pickup?.foodListing?.quantity?.unit || 'kg';

    try {
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      };
      await axios.put(
        `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/pickup/${pickupId}/complete`,
        {
          actualQuantity: {
            value: parsedQuantity,
            unit: quantityUnit
          }
        },
        config
      );
      alert('Pickup completed successfully!');
      fetchActivePickups();
      fetchStats();
    } catch (error) {
      console.error('Error completing pickup:', error);
      alert('Failed to complete pickup');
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
      requested: 'badge badge-warning',
      accepted: 'badge badge-warning',
      'in-progress': 'badge badge-info',
      in_progress: 'badge badge-info',
      completed: 'badge badge-success',
      cancelled: 'badge badge-danger'
    };
    return badges[status] || 'badge';
  };

  const getTimeRemaining = (expiresAt) => {
    const now = new Date();
    const expiry = new Date(expiresAt);
    const hours = Math.floor((expiry - now) / (1000 * 60 * 60));
    const minutes = Math.floor(((expiry - now) % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours < 0) return 'Expired';
    if (hours === 0) return `${minutes}m remaining`;
    return `${hours}h ${minutes}m remaining`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900">NGO Dashboard</h1>
          <p className="text-gray-600 mt-1">Welcome back, {user?.name || 'NGO'}!</p>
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
              onClick={() => setActiveTab('nearby')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'nearby'
                  ? 'border-green-500 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              🗺️ Nearby Food
            </button>
            <button
              onClick={() => setActiveTab('pickups')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'pickups'
                  ? 'border-green-500 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              🚚 Active Pickups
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
                    <p className="text-sm text-gray-600">Total Pickups</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {stats?.totalPickups || 0}
                    </p>
                  </div>
                  <div className="text-4xl">🚚</div>
                </div>
              </div>

              <div className="card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Food Collected</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {stats?.totalFood || 0} kg
                    </p>
                  </div>
                  <div className="text-4xl">🍽️</div>
                </div>
              </div>

              <div className="card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">People Helped</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {stats?.peopleHelped || 0}
                    </p>
                  </div>
                  <div className="text-4xl">❤️</div>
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
                  onClick={() => setActiveTab('nearby')}
                  className="btn-primary"
                >
                  🔍 Find Nearby Food
                </button>
                <button
                  onClick={() => setActiveTab('pickups')}
                  className="btn-secondary"
                >
                  View Active Pickups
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
              <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Pickups</h2>
              {activePickups.length === 0 ? (
                <p className="text-gray-500 text-center py-8">
                  No active pickups. Browse nearby food to create a pickup request!
                </p>
              ) : (
                <div className="space-y-3">
                  {activePickups.slice(0, 5).map((pickup) => (
                    <div
                      key={pickup._id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                    >
                      <div>
                        <p className="font-medium text-gray-900">
                          Pickup from {pickup.restaurant?.businessName || 'Restaurant'}
                        </p>
                        <p className="text-sm text-gray-600">
                          Scheduled: {formatDate(pickup.scheduledPickupTime)}
                        </p>
                      </div>
                      <span className={getStatusBadge(pickup.status)}>
                        {pickup.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'nearby' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Nearby Food Donations</h2>
              <button
                onClick={fetchNearbyFood}
                className="btn-secondary"
                disabled={loading}
              >
                🔄 Refresh
              </button>
            </div>

            {loading ? (
              <div className="text-center py-12">
                <p className="text-gray-500">Loading nearby food...</p>
              </div>
            ) : nearbyFood.length === 0 ? (
              <div className="card text-center py-12">
                <p className="text-gray-500 mb-2">No nearby food available at the moment.</p>
                <p className="text-sm text-gray-400">Check back later or expand your coverage area in settings.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {nearbyFood.map((food) => (
                  <div key={food._id} className="card">
                    <div className=" flex justify-between items-start mb-3">
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">
                          {food.foodName}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {food.restaurant?.businessName || 'Restaurant'}
                        </p>
                      </div>
                      <span className="badge badge-success">Available</span>
                    </div>

                    <div className="space-y-2 mb-4">
                      <p className="text-gray-600">
                        <span className="font-medium">Quantity:</span>{' '}
                        {food.quantity?.value} {food.quantity?.unit}
                      </p>
                      <p className="text-gray-600">
                        <span className="font-medium">Expires:</span>{' '}
                        {formatDate(food.expiresAt)}
                      </p>
                      <p className="text-sm text-orange-600 font-medium">
                        ⏰ {getTimeRemaining(food.expiresAt)}
                      </p>
                      {food.description && (
                        <p className="text-gray-600 text-sm">{food.description}</p>
                      )}
                      {food.distance && (
                        <p className="text-sm text-gray-500">
                          📍 {food.distance.toFixed(1)} km away
                        </p>
                      )}
                    </div>

                    <button
                      onClick={() => handleCreatePickup(food._id)}
                      className="btn-primary w-full"
                      disabled={loading}
                    >
                      Request Pickup
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'pickups' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Active Pickups</h2>
              <button
                onClick={fetchActivePickups}
                className="btn-secondary"
                disabled={loading}
              >
                🔄 Refresh
              </button>
            </div>

            {loading ? (
              <div className="text-center py-12">
                <p className="text-gray-500">Loading pickups...</p>
              </div>
            ) : activePickups.length === 0 ? (
              <div className="card text-center py-12">
                <p className="text-gray-500 mb-4">No active pickups.</p>
                <button
                  onClick={() => setActiveTab('nearby')}
                  className="btn-primary"
                >
                  Browse Nearby Food
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {activePickups.map((pickup) => (
                  <div key={pickup._id} className="card">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">
                          {pickup.foodListing?.foodName || 'Food Item'}
                        </h3>
                        <p className="text-sm text-gray-600">
                          from {pickup.restaurant?.businessName || 'Restaurant'}
                        </p>
                      </div>
                      <span className={getStatusBadge(pickup.status)}>
                        {pickup.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <p className="text-sm text-gray-600">Quantity</p>
                        <p className="font-medium">
                          {pickup.foodListing?.quantity?.value} {pickup.foodListing?.quantity?.unit}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Scheduled Time</p>
                        <p className="font-medium">
                          {formatDate(pickup.scheduledPickupTime)}
                        </p>
                      </div>
                    </div>

                    {pickup.pickupInstructions && (
                      <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                        <p className="text-sm font-medium text-blue-900 mb-1">
                          📝 Pickup Instructions:
                        </p>
                        <p className="text-sm text-blue-800">
                          {pickup.pickupInstructions}
                        </p>
                      </div>
                    )}

                    <div className="flex gap-2">
                      {pickup.status === 'accepted' && (
                        <button
                          onClick={() => handleStartPickup(pickup._id)}
                          className="btn-primary flex-1"
                        >
                          Start Pickup
                        </button>
                      )}
                      {pickup.status === 'in_progress' && (
                        <button
                          onClick={() => handleCompletePickup(pickup._id)}
                          className="btn-primary flex-1"
                        >
                          Complete Pickup
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'history' && (
          <div className="card">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Pickup History</h2>
            <p className="text-gray-500 text-center py-8">
              Your pickup history will appear here once you complete pickups.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default NGOHome;
