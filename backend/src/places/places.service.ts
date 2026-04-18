import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

type Place = {
  id: string;
  name: string;
  address: string;
  hours: string;
  avgCheck: number;
  lat: number;
  lon: number;
  categories?: string;
};

type NearbyQuery = {
  lat?: number;
  lon?: number;
  dishId?: string;
};

type Coords = {
  lat: number;
  lon: number;
};

const DEFAULT_COORDS = {
  lat: 42.9849,
  lon: 47.5047,
};

const BASE_TAXI_RATE = 65;
const AVG_CITY_SPEED_KMH = 22;
const DEFAULT_2GIS_RADIUS_METERS = 7000;
const DEFAULT_2GIS_API_KEY = '54bb34fc-04e0-4318-adb4-ffee97a78727';

const places: Place[] = [
  {
    id: 'place-1',
    name: 'Кулинарная лавка',
    address: 'Махачкала, ул. Ленина, 10',
    hours: 'Пн-Пт: 11:00-23:00, Сб-Вс: 12:00-24:00',
    avgCheck: 600,
    lat: 42.9849,
    lon: 47.5047,
    categories: 'Кавказская кухня, Ресторан',
  },
  {
    id: 'place-2',
    name: 'Ресторан Горянка',
    address: 'Махачкала, ул. Гаджиева, 20',
    hours: 'Ежедневно: 10:00-22:00',
    avgCheck: 700,
    lat: 42.9825,
    lon: 47.5125,
    categories: 'Дагестанская кухня, Ресторан',
  },
  {
    id: 'place-3',
    name: 'Кафе Традиция',
    address: 'Махачкала, ул. Советская, 15',
    hours: 'Пн-Вс: 12:00-23:00',
    avgCheck: 500,
    lat: 42.9875,
    lon: 47.4975,
    categories: 'Национальная кухня, Кафе',
  },
];

type DgisPlaceItem = {
  id?: string;
  name?: string;
  address_name?: string;
  point?: Coords;
  schedule?: {
    text?: string;
  };
  rubrics?: Array<{ name?: string }>;
};

type DgisPlacesResponse = {
  result?: {
    items?: DgisPlaceItem[];
  };
};

type DgisRoute = {
  total_duration?: number;
};

type DgisRoutingResponse = {
  result?: DgisRoute[];
};

type TaxiEstimate = {
  minutes: number;
  price: number;
};

const dishSearchTerms: Record<string, string[]> = {
  kebab: ['кебаб', 'шашлык'],
  hinkal: ['хинкал'],
  chudu_with_potato: ['чуду'],
  chepalgash: ['чепалгаш'],
  urbech: ['урбеч'],
  kurze: ['курзе'],
  lak_pie: ['лакский пирог'],
  kurut_soup: ['курут'],
};

const toRad = (value: number) => (value * Math.PI) / 180;

const getDistanceKm = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
) => {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

@Injectable()
export class PlacesService {
  private readonly logger = new Logger(PlacesService.name);

  constructor(private readonly configService: ConfigService) {}

  private getFallbackTaxi(distanceKm: number): TaxiEstimate {
    const minutes = Math.max(
      3,
      Math.round((distanceKm / AVG_CITY_SPEED_KMH) * 60),
    );
    const price = Math.max(120, Math.round(distanceKm * BASE_TAXI_RATE));

    return { minutes, price };
  }

  private async getTaxiEstimate(
    start: Coords,
    end: Coords,
    distanceKm: number,
  ): Promise<TaxiEstimate> {
    const fallback = this.getFallbackTaxi(distanceKm);
    const dgisApiKey =
      this.configService.get<string>('DGIS_API_KEY') ?? DEFAULT_2GIS_API_KEY;

    if (!dgisApiKey) {
      return fallback;
    }

    try {
      const response = await fetch(
        `https://routing.api.2gis.com/routing/7.0.0/global?key=${encodeURIComponent(dgisApiKey)}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            points: [
              {
                type: 'stop',
                lon: start.lon,
                lat: start.lat,
              },
              {
                type: 'stop',
                lon: end.lon,
                lat: end.lat,
              },
            ],
            transport: 'driving',
            route_mode: 'fastest',
            traffic_mode: 'jam',
            locale: 'ru',
          }),
        },
      );

      if (!response.ok) {
        return fallback;
      }

      const payload = (await response.json()) as DgisRoutingResponse;
      const primaryRoute = payload.result?.[0];
      const durationSeconds = Number(primaryRoute?.total_duration);
      const minutes = Number.isFinite(durationSeconds)
        ? Math.max(1, Math.round(durationSeconds / 60))
        : fallback.minutes;
      const price = Math.max(120, Math.round(distanceKm * BASE_TAXI_RATE));

      return {
        minutes,
        price,
      };
    } catch (error) {
      this.logger.warn(`2GIS routing request failed: ${String(error)}`);
      return fallback;
    }
  }

  private getDishHasMatch(dishId: string | undefined, text: string): boolean {
    if (!dishId) {
      return false;
    }

    const terms = dishSearchTerms[dishId] ?? [dishId.replace(/_/g, ' ')];
    const normalized = text.toLowerCase();

    return terms.some((term) => normalized.includes(term.toLowerCase()));
  }

  private async loadDgisPlaces(
    userLat: number,
    userLon: number,
    _dishId?: string,
  ): Promise<Place[]> {
    const apiKey =
      this.configService.get<string>('DGIS_API_KEY') ?? DEFAULT_2GIS_API_KEY;

    if (!apiKey) {
      this.logger.warn('No 2GIS API key provided, using fallback places');
      return places;
    }

    const text = 'дагестанская кухня ресторан кафе';
    const params = new URLSearchParams({
      key: apiKey,
      q: text,
      type: 'branch',
      point: `${userLon},${userLat}`,
      location: `${userLon},${userLat}`,
      radius: String(DEFAULT_2GIS_RADIUS_METERS),
      sort: 'distance',
      page_size: '15',
      fields: 'items.point,items.address_name,items.schedule,items.rubrics',
    });

    try {
      this.logger.log(
        `Fetching 2GIS places for coordinates: ${userLat}, ${userLon}`,
      );
      const response = await fetch(
        `https://catalog.api.2gis.com/3.0/items?${params.toString()}`,
      );

      if (!response.ok) {
        this.logger.warn(
          `2GIS search request failed with status ${response.status}`,
        );
        return places;
      }

      const data = (await response.json()) as DgisPlacesResponse;
      this.logger.log(
        `2GIS response items count: ${data.result?.items?.length ?? 0}`,
      );

      const mapped = (data.result?.items ?? [])
        .map((item, index) => {
          const lat = Number(item.point?.lat);
          const lon = Number(item.point?.lon);

          if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
            return null;
          }

          const categories = (item.rubrics ?? [])
            .map((c) => c.name ?? '')
            .filter(Boolean)
            .join(', ');

          const name = item.name ?? 'Ресторан';
          const address = item.address_name ?? 'Адрес не указан';
          const hours = item.schedule?.text ?? 'Часы работы не указаны';

          // 2GIS Places API не гарантирует средний чек в базовых полях.
          const avgCheck = 700 + (index % 6) * 120;

          return {
            id:
              item.id ??
              `dgis-${index}-${Math.round(lat * 10000)}-${Math.round(lon * 10000)}`,
            name,
            address,
            hours,
            avgCheck,
            lat,
            lon,
            categories,
          };
        })
        .filter((item): item is NonNullable<typeof item> => Boolean(item));

      if (!mapped.length) {
        this.logger.warn('No valid places from 2GIS, using fallback');
        return places;
      }

      this.logger.log(`Returning ${mapped.length} mapped places from 2GIS`);
      return mapped;
    } catch (error) {
      this.logger.warn(`2GIS search request failed: ${String(error)}`);
      this.logger.log('Using fallback places array');
      return places;
    }
  }

  async findNearby(query: NearbyQuery = {}) {
    const userLat = Number.isFinite(query.lat)
      ? Number(query.lat)
      : DEFAULT_COORDS.lat;
    const userLon = Number.isFinite(query.lon)
      ? Number(query.lon)
      : DEFAULT_COORDS.lon;
    const dishId = query.dishId;
    const sourcePlaces = await this.loadDgisPlaces(userLat, userLon, dishId);

    const mapped = await Promise.all(
      sourcePlaces.map(async (place) => {
        const distanceKm = getDistanceKm(
          userLat,
          userLon,
          place.lat,
          place.lon,
        );
        const taxi = await this.getTaxiEstimate(
          { lat: userLat, lon: userLon },
          { lat: place.lat, lon: place.lon },
          distanceKm,
        );
        const haystack = `${place.name} ${place.address} ${place.categories ?? ''}`;
        const hasDish = this.getDishHasMatch(dishId, haystack);

        return {
          ...place,
          distanceKm: Number(distanceKm.toFixed(1)),
          taxiMinutes: taxi.minutes,
          taxiPrice: taxi.price,
          hasDish,
        };
      }),
    );

    return mapped.sort((a, b) => {
      if (a.hasDish !== b.hasDish) {
        return a.hasDish ? -1 : 1;
      }

      return a.distanceKm - b.distanceKm;
    });
  }
}
