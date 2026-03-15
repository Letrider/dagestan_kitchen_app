import { Map, Placemark, RoutePanel, YMaps } from "@pbe/react-yandex-maps";
import { i18n } from "../../../shared/i18n/i18n";
import s from './Map.module.scss';

interface MapViewProps {
	className?: string;
	userCoords: { lat: number; lon: number; } | null;
	restaurantCoords: { lat: number; lon: number; } | null;
	nearbyPlaces?: Array<{ id: string; name: string; lat: number; lon: number; distanceKm: number; }>;
}

export const MapView = ({ userCoords, restaurantCoords, className, nearbyPlaces = [] }: MapViewProps) => {

	if (!userCoords) {
		return (
			<h1>{i18n.mapLoading}</h1>
		);
	}

	const mapState = {
		center: [userCoords.lat, userCoords.lon],
		zoom: 13,
	};

	const yandexMapsApiKey = import.meta.env.VITE_YANDEX_MAPS_API_KEY ?? import.meta.env.VITE_YANDEX_MAPS_KEY;

	return (
		<YMaps
			query={{
				lang: "ru_RU",
				...(yandexMapsApiKey ? { apikey: yandexMapsApiKey } : {}),
			}}
		>
			<Map className={className} state={mapState}>
				<div className={s['bottom']}>
					<h1>(!) Alpha Version</h1>
				</div>
				<Placemark
					geometry={[userCoords.lat, userCoords.lon]}
					properties={{ balloonContent: i18n.mapYouHere }}
					options={{ preset: "islands#blueCircleIcon" }}
				/>

				{restaurantCoords && (
					<Placemark
						geometry={[restaurantCoords.lat, restaurantCoords.lon]}
						properties={{ balloonContent: i18n.mapNearestPlaceBalloon }}
						options={{ preset: "islands#redCircleIcon" }}
					/>
				)}

				{nearbyPlaces.map((place) => (
					<Placemark
						key={place.id}
						geometry={[place.lat, place.lon]}
						properties={{ balloonContent: `${place.name} • ${place.distanceKm.toFixed(1)} ${i18n.distanceKm}` }}
						options={{ preset: "islands#darkGreenCircleDotIcon" }}
					/>
				))}

				{restaurantCoords && (
					<RoutePanel
						instanceRef={(ref: any) => {
							if (ref?.state) {
								ref.state.set({
									from: [userCoords.lat, userCoords.lon],
									to: [restaurantCoords.lat, restaurantCoords.lon],
									fromEnabled: false,
									toEnabled: false,
								});
							}
						}}
						options={{
							float: "none",
							position: { right: 10, top: 10 },
							visible: false,
						}}
					/>
				)}
			</Map>
		</YMaps>
	);
};
