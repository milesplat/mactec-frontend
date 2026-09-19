import { Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import api from '../lib/axios';

function LocationPickerModal({ open, onClose, onSelect }) {
  const [search, setSearch] = useState('');
  const [locations, setLocations] = useState([]);

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (search.trim() === '') {
      setLocations([]);

      return;
    }

    const timer = setTimeout(async () => {
      try {
        setLoading(true);

        const res = await api.get(`/locations/search?q=${encodeURIComponent(search)}`);

        setLocations(res.data.data);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [search]);

  const handleClose = () => {
    setSearch('');
    setLocations([]);
    setLoading(false);
    onClose();
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[10000] flex items-end justify-center bg-black/40 p-0 
      backdrop-blur-sm  lg:items-center lg:p-6  px-3 pb-3"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          handleClose();
        }
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="h-[52vh] w-full mb-[205px] rounded-3xl border border-gray-200 bg-white lg:h-auto lg:max-w-[650px] 
        lg:rounded-3xl dark:border-gray-800 dark:bg-black overflow-hidden"
      >
        {/* Header */}

        <div className="flex flex-1 flex-col p-6">
          {/* Search Bar */}

          <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 
           dark:border-gray-700 dark:bg-neutral-900">
            <Search size={18} className="text-gray-400" />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search city, state or country..."
              className="flex-1 bg-transparent outline-none placeholder:text-gray-400 
              dark:placeholder:text-gray-500"
            />
          </div>

          {/* Empty State */}

          <div className="mt-5">
            {loading && <p className="text-center text-gray-500">Searching...</p>}

            {!loading && locations.length === 0 && search && (
              <p className="mt-10 text-center text-gray-500 dark:text-gray-400">No location found</p>
            )}

            <div className="mt-2 max-h-80 divide-y divide-gray-200 overflow-y-auto rounded-2xl border 
             border-gray-200 dark:divide-gray-800 dark:border-gray-800">
              {locations.map((location, index) => (
                <button
                  key={`${location.type}-${location.countryCode}-${location.stateCode || location.name}-${index}`}

                  onClick={() => {
                    onSelect(location);
                    handleClose();
                  }}

                  className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left transition 
                  hover:bg-gray-100 dark:hover:bg-neutral-900"
                >
                  <div>📍</div>

                  <div>
                    <p className="font-medium">{location.name}</p>

                    {location.type === 'state' && (
                      <p className="text-sm text-gray-500 dark:text-gray-400">{location.countryName}</p>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LocationPickerModal;
