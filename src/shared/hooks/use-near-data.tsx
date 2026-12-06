import { Geolocation } from '@capacitor/geolocation';
import { useEffect, useState } from 'react';
import { DEFAULT_MAKHACHKALA_COORDS } from '../constants/geo';
import { i18n } from '../i18n/i18n';
import { Coords, NearDataItem, NearbyPlace } from '../types';
import { buildApiUrl } from './api/api-url';

interface UseNearDataOptions {
  dishSize: string;
  persons: string;
  dishId: string;
  enabled?: boolean;
}

export const useNearData = ({
  dishSize,
  persons,
  dishId,
  enabled = true,
}: UseNearDataOptions) => {
  const [nearData, setNearData] = useState<NearDataItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [userCoords, setUserCoords] = useState<Coords | null>(null);
  const [restaurantCoords, setRestaurantCoords] = useState<Coords | null>(null);
  const [nearbyPlaces, setNearbyPlaces] = useState<NearbyPlace[]>([]);

  useEffect(() => {
    if (!enabled || !dishId) {
      setNearData([]);
      setNearbyPlaces([]);
      setUserCoords(null);
      setRestaurantCoords(null);
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      try {
        let user = DEFAULT_MAKHACHKALA_COORDS;

        try {
          const position = await Geolocation.getCurrentPosition();
          const { latitude, longitude } = position.coords;
          user = { lat: latitude, lon: longitude };
        } catch {
          user = DEFAULT_MAKHACHKALA_COORDS;
        }

        setUserCoords(user);

        const query = new URLSearchParams({
          dishId,
          lat: String(user.lat),
          lon: String(user.lon),
        });
        const response = await fetch(
          buildApiUrl(`/api/places/nearby?${query.toString()}`),
        );

        if (!response.ok) {
          throw new Error('Failed to load nearby places');
        }

        const places = (await response.json()) as NearbyPlace[];
        setNearbyPlaces(places);

        const nearest = places[0];

        if (!nearest) {
          setNearData([
            { title: i18n.nearSize, value: dishSize, note: persons },
          ]);
          setRestaurantCoords(null);
          return;
        }

        setRestaurantCoords({ lat: nearest.lat, lon: nearest.lon });

        setNearData([
          { title: i18n.nearSize, value: dishSize, note: persons },
          {
            title: i18n.nearNearestPlace,
            value: `${nearest.distanceKm.toFixed(1)} ${i18n.distanceKm}`,
            note: `${i18n.avgCheckLabel}: ${nearest.avgCheck}₽`,
          },
          {
            title: i18n.nearTaxi,
            value: `${nearest.taxiMinutes} ${i18n.minute}`,
            note: `${i18n.priceLabel}: ${nearest.taxiPrice}₽`,
          },
        ]);
      } catch {
        setNearbyPlaces([]);
        setUserCoords(DEFAULT_MAKHACHKALA_COORDS);
        setRestaurantCoords(null);
        setNearData([
          { title: i18n.nearSize, value: dishSize, note: persons },
          {
            title: i18n.nearNearestPlace,
            value: '—',
            note: `${i18n.avgCheckLabel}: —`,
          },
          {
            title: i18n.nearTaxi,
            value: '—',
            note: `${i18n.priceLabel}: —`,
          },
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [dishId, dishSize, enabled, persons]);

  return { nearData, loading, userCoords, restaurantCoords, nearbyPlaces };
};
