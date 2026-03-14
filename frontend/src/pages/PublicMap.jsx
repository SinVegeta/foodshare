import { Link } from 'react-router-dom';

const PublicMap = () => {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">
          Food Availability Map
        </h1>
        
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-6">
          <h2 className="text-lg font-semibold text-yellow-800 mb-2">
            🚧 Under Construction
          </h2>
          <p className="text-yellow-700">
            This page will display a Google Maps integration showing all available food donations 
            in real-time with filters and search functionality.
          </p>
        </div>

        <div className="card mb-6">
          <h3 className="text-xl font-semibold mb-4">🗺️ Map Features (Coming Soon)</h3>
          <ul className="space-y-2">
            <li className="text-gray-600">• Real-time food availability markers</li>
            <li className="text-gray-600">• Filter by food category and priority</li>
            <li className="text-gray-600">• Search by location</li>
            <li className="text-gray-600">• View restaurant details</li>
            <li className="text-gray-600">• Get directions to pickup location</li>
          </ul>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-800 mb-2">
            📍 How to Use
          </h3>
          <p className="text-blue-700 mb-2">
            Once implemented, you'll be able to:
          </p>
          <ol className="list-decimal list-inside space-y-1 text-blue-700">
            <li>See all available food donations on the map</li>
            <li>Click markers to view details</li>
            <li>Filter by distance, category, or expiry time</li>
            <li>Get directions to the nearest food source</li>
          </ol>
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

export default PublicMap;
