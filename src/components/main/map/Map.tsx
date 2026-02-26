import { Map, Placemark, RoutePanel, YMaps } from "@pbe/react-yandex-maps";
import { i18n } from "../../../shared/i18n/i18n";
import s from './Map.module.scss';

interface MapViewProps {
	className?: string;
	userCoords: { lat: number; lon: number; } | null;
	restaurantCoords: { lat: number; lon: number; } | null;
}

export const MapView = ({ userCoords, restaurantCoords, className }: MapViewProps) => {

	if (!userCoords) {
		return (
			<h1>{i18n.mapLoading}</h1>
		);
	}

	const mapState = {
		center: [userCoords.lat, userCoords.lon],
		zoom: 13,
	};

	return (
		<YMaps

			query={{
				lang: "ru_RU",
				apikey: "74aec10a-a228-45ff-baf5-c9a644de6565",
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

				<Placemark
					geometry={[restaurantCoords?.lat, restaurantCoords?.lon]}
					properties={{ balloonContent: i18n.mapNearestPlaceBalloon }}
					options={{ preset: "islands#redCircleIcon" }}
				/>
				)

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
