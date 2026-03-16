import { useState, useEffect, useRef } from 'react';
import { GoogleMap, LoadScript, Marker, InfoWindow, DirectionsRenderer } from '@react-google-maps/api';

const mapContainerStyle = {
  width: '100%',
  height: '100%'
};

const defaultCenter = {
  lat: 28.6139,
  lng: 77.2090
};

const options = {
  disableDefaultUI: false,
  zoomControl: true,
  styles: [
    {
      featureType: "poi",
      elementType: "labels",
      stylers: [{ visibility: "off" }]
    }
  ]
};

export default function Map({ bikes, userLocation, showRoute, destination, onMarkerClick }) {
  const [map, setMap] = useState(null);
  const [selectedBike, setSelectedBike] = useState(null);
  const [directions, setDirections] = useState(null);
  const [userMarker, setUserMarker] = useState(null);
  const mapRef = useRef(null);

  useEffect(() => {
    if (showRoute && userLocation && destination) {
      calculateRoute();
    }
  }, [showRoute, userLocation, destination]);

  const onLoad = (map) => {
    mapRef.current = map;
    setMap(map);
  };

  const calculateRoute = async () => {
    const directionsService = new google.maps.DirectionsService();
    
    try {
      const results = await directionsService.route({
        origin: userLocation,
        destination: destination,
        travelMode: google.maps.TravelMode.DRIVING
      });
      setDirections(results);
    } catch (error) {
      console.error('Error calculating route:', error);
    }
  };

  const handleMarkerClick = (bike) => {
    setSelectedBike(bike);
    if (onMarkerClick) onMarkerClick(bike);
  };

  const handleUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const pos = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setUserMarker(pos);
          if (map) {
            map.panTo(pos);
            map.setZoom(15);
          }
        },
        () => {
          console.error('Error getting user location');
        }
      );
    }
  };

  return (
    <LoadScript googleMapsApiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}>
      <GoogleMap
        mapContainerStyle={mapContainerStyle}
        zoom={14}
        center={userLocation || defaultCenter}
        options={options}
        onLoad={onLoad}
      >
        {/* User Location Marker */}
        {(userLocation || userMarker) && (
          <Marker
            position={userLocation || userMarker}
            icon={{
              url: '/images/user-marker.png',
              scaledSize: new google.maps.Size(40, 40),
              anchor: new google.maps.Point(20, 20)
            }}
            title="Your Location"
          />
        )}

        {/* Bike Markers */}
        {bikes?.map((bike) => (
          <Marker
            key={bike._id}
            position={{
              lat: bike.location.coordinates[1],
              lng: bike.location.coordinates[0]
            }}
            onClick={() => handleMarkerClick(bike)}
            icon={{
              url: bike.available 
                ? '/images/bike-marker-available.png' 
                : '/images/bike-marker-unavailable.png',
              scaledSize: new google.maps.Size(40, 40),
              anchor: new google.maps.Point(20, 20)
            }}
          />
        ))}

        {/* Selected Bike Info Window */}
        {selectedBike && (
          <InfoWindow
            position={{
              lat: selectedBike.location.coordinates[1],
              lng: selectedBike.location.coordinates[0]
            }}
            onCloseClick={() => setSelectedBike(null)}
          >
            <div className="p-2 max-w-xs">
              <h3 className="font-bold text-lg">{selectedBike.name}</h3>
              <p className="text-sm text-gray-600">Battery: {selectedBike.batteryLevel}%</p>
              <p className="text-sm text-gray-600">Range: {selectedBike.batteryRange} km</p>
              <p className="text-sm text-gray-600">Price: ₹{selectedBike.pricePerHour}/hr</p>
              <button 
                onClick={() => window.location.href = `/bike/${selectedBike._id}`}
                className="mt-2 w-full bg-green-600 text-white py-1 rounded hover:bg-green-700"
              >
                Book Now
              </button>
            </div>
          </InfoWindow>
        )}

        {/* Route Directions */}
        {directions && <DirectionsRenderer directions={directions} />}
              </GoogleMap>

      {/* Map Controls */}
      <div className="absolute bottom-4 right-4 flex flex-col space-y-2">
        <button
          onClick={handleUserLocation}
          className="bg-white dark:bg-gray-800 p-3 rounded-full shadow-lg hover:shadow-xl transition"
        >
          <svg className="w-6 h-6 text-gray-700 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </button>
        <button
          onClick={() => map.setZoom(map.getZoom() + 1)}
          className="bg-white dark:bg-gray-800 p-3 rounded-full shadow-lg hover:shadow-xl transition"
        >
          <svg className="w-6 h-6 text-gray-700 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
        </button>
        <button
          onClick={() => map.setZoom(map.getZoom() - 1)}
          className="bg-white dark:bg-gray-800 p-3 rounded-full shadow-lg hover:shadow-xl transition"
        >
          <svg className="w-6 h-6 text-gray-700 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
          </svg>
        </button>
      </div>
    </LoadScript>
  );
}