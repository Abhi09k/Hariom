import { createContext, useState, useContext } from 'react';

const BikeContext = createContext();

export function BikeProvider({ children }) {
  const [selectedBike, setSelectedBike] = useState(null);
  const [bookingDetails, setBookingDetails] = useState({
    startTime: null,
    endTime: null,
    duration: 'hour',
    totalAmount: 0
  });
  const [activeRide, setActiveRide] = useState(null);
  const [favorites, setFavorites] = useState([]);

  const selectBike = (bike) => {
    setSelectedBike(bike);
  };

  const updateBooking = (details) => {
    setBookingDetails(prev => ({ ...prev, ...details }));
  };

  const startRide = (ride) => {
    setActiveRide(ride);
  };

  const endRide = () => {
    setActiveRide(null);
    setSelectedBike(null);
    setBookingDetails({
      startTime: null,
      endTime: null,
      duration: 'hour',
      totalAmount: 0
    });
  };

  const toggleFavorite = (bikeId) => {
    setFavorites(prev => 
      prev.includes(bikeId) 
        ? prev.filter(id => id !== bikeId)
        : [...prev, bikeId]
    );
  };

  return (
    <BikeContext.Provider value={{
      selectedBike,
      bookingDetails,
      activeRide,
      favorites,
      selectBike,
      updateBooking,
      startRide,
      endRide,
      toggleFavorite
    }}>
      {children}
    </BikeContext.Provider>
  );
}

export const useBike = () => useContext(BikeContext);