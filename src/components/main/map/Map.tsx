import { load } from "@2gis/mapgl";
import { useEffect, useRef } from "react";
import { i18n } from "../../../shared/i18n/i18n";

interface MapViewProps {
	className?: string;
	userCoords: { lat: number; lon: number; } | null;
	restaurantCoords: { lat: number; lon: number; } | null;
	nearbyPlaces?: Array<{ id: string; name: string; lat: number; lon: number; distanceKm: number; }>;
}

export const MapView = ({ userCoords, restaurantCoords, className, nearbyPlaces = [] }: MapViewProps) => {
	const mapContainer = useRef<HTMLDivElement>(null);
	const map = useRef<any>(null);
	const apiKey = import.meta.env.VITE_2GIS_API_KEY ?? '54bb34fc-04e0-4318-adb4-ffee97a78727';

	console.log('MapView props:', { userCoords, restaurantCoords, nearbyPlaces });

	useEffect(() => {
		if (!mapContainer.current || !userCoords) {
			console.log('Map not initialized:', { mapContainer: !!mapContainer.current, userCoords });
			return;
		}

		const initializeMap = async () => {
			try {
				const mapgl = await load();
				console.log('MapGL loaded:', mapgl);

				map.current = new mapgl.Map(mapContainer.current!, {
					key: apiKey,
					center: [userCoords.lon, userCoords.lat],
					zoom: 13,
					lang: 'ru',
				});
				console.log('Map created at:', [userCoords.lon, userCoords.lat]);

				// User location marker (blue)
				const userMarker = new mapgl.Marker(map.current, {
					coordinates: [userCoords.lon, userCoords.lat],
				});
				console.log('User marker created');

				// User location popup
				new mapgl.HtmlMarker(map.current, {
					coordinates: [userCoords.lon, userCoords.lat],
					html: `<div style="background: #4A90E2; color: white; padding: 8px 12px; border-radius: 4px; font-size: 12px; white-space: nowrap; border: 2px solid #2E5C8A;">${i18n.mapYouHere}</div>`,
					anchor: [0, 24],
				});

				// Nearest restaurant marker (red)
				if (restaurantCoords) {
					const restaurantMarker = new mapgl.Marker(map.current, {
						coordinates: [restaurantCoords.lon, restaurantCoords.lat],
					});
					console.log('Restaurant marker created');

					new mapgl.HtmlMarker(map.current, {
						coordinates: [restaurantCoords.lon, restaurantCoords.lat],
						html: `<div style="background: #E24A4A; color: white; padding: 8px 12px; border-radius: 4px; font-size: 12px; white-space: nowrap; border: 2px solid #8A2E2E;">${i18n.mapNearestPlaceBalloon}</div>`,
						anchor: [0, 24],
					});
				}

				// Nearby places markers (green)
				nearbyPlaces.forEach((place, index) => {
					new mapgl.Marker(map.current!, {
						coordinates: [place.lon, place.lat],
					});

					new mapgl.HtmlMarker(map.current!, {
						coordinates: [place.lon, place.lat],
						html: `<div style="background: #4AE24A; color: white; padding: 8px 12px; border-radius: 4px; font-size: 12px; white-space: nowrap; border: 2px solid #2E8A2E;">${place.name} • ${place.distanceKm.toFixed(1)} ${i18n.distanceKm}</div>`,
						anchor: [0, 24],
					});
					console.log(`Place marker ${index} created:`, place.name);
				});

				console.log('All markers created successfully');
			} catch (error) {
				console.error('Map initialization error:', error);
			}
		};

		initializeMap();

		return () => {
			if (map.current) {
				map.current.destroy();
				map.current = null;
			}
		};
	}, [userCoords, restaurantCoords, nearbyPlaces, apiKey]);

	if (!userCoords) {
		return <h1>{i18n.mapLoading}</h1>;
	}

	return (
		<div ref={mapContainer} className={className} style={{ width: '100%', height: '400px' }} />
	);
};
