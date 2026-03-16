import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export function useBikes(options = {}) {
  const [bikes, setBikes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { token } = useAuth();

  const { lat, lng, radius = 5, type } = options;

  useEffect(() => {
    fetchBikes();
  }, [lat, lng, radius, type]);

  const fetchBikes = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (lat) params.append('lat', lat);
      if (lng) params.append('lng', lng);
      if (radius) params.append('radius', radius);
      if (type) params.append('type', type);

      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/bikes/nearby?${params}`,
        token ? { headers: { Authorization: `Bearer ${token}` } } : {}
      );
      
      setBikes(response.data);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch bikes');
    } finally {
      setLoading(false);
    }
  };

  const getBikeById = async (id) => {
    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/bikes/${id}`
      );
      return response.data;
    } catch (err) {
      throw new Error(err.response?.data?.error || 'Failed to fetch bike');
    }
  };

  return { bikes, loading, error, refetch: fetchBikes, getBikeById };
}