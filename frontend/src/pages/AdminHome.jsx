import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import axios from 'axios';

const AdminHome = () => {
  const { token } = useSelector((state) => state.auth);
  const [completedPickups, setCompletedPickups] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCompletedPickups();
  }, []);

  const fetchCompletedPickups = async () => {
    try {
      setLoading(true);
      setError('');

      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };

      const { data } = await axios.get(
        `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/pickup?status=completed&limit=200`,
        config
      );

      setCompletedPickups(data.data || []);
    } catch (fetchError) {
      setError(fetchError.response?.data?.message || 'Failed to load completed pickups');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return '-';
    return new Date(date).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getQuantityText = (pickup) => {
    const actual = pickup.actualQuantity;
    if (actual?.value) {
      return `${actual.value} ${actual.unit || ''}`.trim();
    }

    const listed = pickup.foodListing?.quantity;
    if (listed?.value) {
      return `${listed.value} ${listed.unit || ''}`.trim();
    }

    return '-';
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">
          Admin Dashboard
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="card text-center">
            <div className="text-3xl mb-2">👥</div>
            <div className="text-2xl font-bold text-gray-900">{completedPickups.length}</div>
            <div className="text-gray-600">Completed Pickups</div>
          </div>
          <div className="card text-center">
            <div className="text-3xl mb-2">🍽️</div>
            <div className="text-2xl font-bold text-gray-900">
              {completedPickups.filter((pickup) => pickup.actualQuantity?.value).length}
            </div>
            <div className="text-gray-600">With Actual Quantity</div>
          </div>
          <div className="card text-center">
            <div className="text-3xl mb-2">🔄</div>
            <div className="text-2xl font-bold text-blue-600">{loading ? '...' : 'Ready'}</div>
            <div className="text-gray-600">Sync Status</div>
          </div>
        </div>

        <div className="card mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">All Picked-Up Data</h2>
            <button className="btn-secondary" onClick={fetchCompletedPickups} disabled={loading}>
              {loading ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 mb-4">
              {error}
            </div>
          )}

          {loading ? (
            <p className="text-gray-600">Loading completed pickups...</p>
          ) : completedPickups.length === 0 ? (
            <p className="text-gray-600">No completed pickups found yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-gray-600">
                    <th className="py-2 pr-4">Food</th>
                    <th className="py-2 pr-4">Quantity Picked</th>
                    <th className="py-2 pr-4">Restaurant</th>
                    <th className="py-2 pr-4">NGO</th>
                    <th className="py-2 pr-4">Completed At</th>
                    <th className="py-2 pr-4">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {completedPickups.map((pickup) => (
                    <tr key={pickup._id} className="border-b">
                      <td className="py-3 pr-4 font-medium text-gray-900">
                        {pickup.foodListing?.foodName || '-'}
                      </td>
                      <td className="py-3 pr-4 text-gray-700">{getQuantityText(pickup)}</td>
                      <td className="py-3 pr-4 text-gray-700">
                        {pickup.restaurant?.businessName || '-'}
                      </td>
                      <td className="py-3 pr-4 text-gray-700">
                        {pickup.ngo?.organizationName || '-'}
                      </td>
                      <td className="py-3 pr-4 text-gray-700">
                        {formatDate(pickup.completedAt || pickup.updatedAt)}
                      </td>
                      <td className="py-3 pr-4">
                        <span className="badge badge-success">{pickup.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="mt-6">
          <Link to="/" className="text-primary-600 hover:text-primary-700">
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminHome;
