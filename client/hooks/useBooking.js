import { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export function useBooking() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { token } = useAuth();

  const createBooking = async (bookingData) => {
    try {
      setLoading(true);
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/bookings`,
        bookingData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create booking');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const startRide = async (bookingId) => {
    try {
      setLoading(true);
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/bookings/${bookingId}/start`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to start ride');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const endRide = async (bookingId, rideData) => {
    try {
      setLoading(true);
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/bookings/${bookingId}/end`,
        rideData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to end ride');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateLocation = async (bookingId, locationData) => {
    try {
      await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/bookings/${bookingId}/location`,
        locationData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch (err) {
      console.error('Failed to update location:', err);
    }
  };

  const cancelBooking = async (bookingId) => {
    try {
      setLoading(true);
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/bookings/${bookingId}/cancel`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to cancel booking');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const rateBooking = async (bookingId, ratingData) => {
    try {
      setLoading(true);
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/bookings/${bookingId}/rate`,
        ratingData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit rating');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    createBooking,
    startRide,
    endRide,
    updateLocation,
    cancelBooking,
    rateBooking
  };
}