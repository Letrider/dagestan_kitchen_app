import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Prisma } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { randomUUID } from 'crypto';
import { PrismaService } from '../common/prisma.service';

@Injectable()
export class AuthService {
  private readonly citySearchCache = new Map<
    string,
    { expiresAt: number; cities: string[] }
  >();
  constructor(
    private jwtService: JwtService,
    private prisma: PrismaService,
    private configService: ConfigService,
  ) {}

  async register(email: string, password: string, name: string, city: string) {
    const hashed = await bcrypt.hash(password, 10);

    try {
      const user = await this.prisma.user.create({
        data: { email, password: hashed, name: name.trim(), city: city.trim() },
      });

      return {
        access_token: this.jwtService.sign({
          sub: user.id,
          email: user.email,
          role: user.role,
        }),
      };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Email is already registered');
      }

      throw error;
    }
  }

  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return {
      access_token: this.jwtService.sign({
        sub: user.id,
        email: user.email,
        role: user.role,
      }),
    };
  }

  issueGuestToken() {
    return {
      access_token: this.jwtService.sign({
        sub: `guest:${randomUUID()}`,
        isGuest: true,
      }),
    };
  }

  async searchCities(query: string) {
    const name = query.trim();
    if (name.length < 2) {
      return [];
    }

    const cacheKey = name.toLocaleLowerCase('ru-RU');
    const cached = this.citySearchCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.cities;
    }

    const url = new URL(
      this.configService.get<string>('CITY_SEARCH_URL') ||
        'https://geocoding-api.open-meteo.com/v1/search',
    );
    url.searchParams.set('name', name);
    url.searchParams.set('count', '8');
    url.searchParams.set('language', 'ru');
    url.searchParams.set('format', 'json');

    try {
      const response = await fetch(url, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(5_000),
      });
      if (!response.ok) {
        throw new Error(`City provider returned ${response.status}`);
      }

      const payload = (await response.json()) as {
        results?: Array<{ name?: string }>;
      };
      const cities = Array.from(
        new Set(
          (payload.results ?? [])
            .map((place) => place.name?.trim())
            .filter(Boolean),
        ),
      );

      this.citySearchCache.set(cacheKey, {
        cities,
        expiresAt: Date.now() + 24 * 60 * 60 * 1000,
      });
      return cities;
    } catch {
      const users = await this.prisma.user.findMany({
        where: { city: { not: null } },
        select: { city: true },
        distinct: ['city'],
        orderBy: { city: 'asc' },
      });
      return users
        .map((user) => user.city?.trim())
        .filter((city): city is string => Boolean(city));
    }
  }

  async getCurrentUser(sub: string) {
    if (sub.startsWith('guest:')) {
      return {
        id: sub,
        email: null,
        isGuest: true,
      };
    }

    const user = await this.prisma.user.findUnique({
      where: { id: sub },
      select: {
        id: true,
        email: true,
        role: true,
        name: true,
        city: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const adminEmails = new Set(
      this.configService
        .get<string>('ADMIN_EMAILS')
        ?.split(',')
        .map((email) => email.trim().toLowerCase())
        .filter(Boolean) ?? [],
    );
    const isAdmin =
      user.role === 'admin' || adminEmails.has(user.email.trim().toLowerCase());
    const canModerate = user.role === 'moderator' || isAdmin;

    return {
      id: user.id,
      email: user.email,
      isGuest: false,
      role: isAdmin ? 'admin' : user.role,
      name: user.name,
      city: user.city,
      canModerate,
    };
  }
}
