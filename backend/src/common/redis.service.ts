import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleDestroy {
	private readonly client: Redis | null;
	private readonly logger = new Logger(RedisService.name);

	constructor() {
		const redisUrl = process.env.REDIS_URL;

		if (!redisUrl) {
			this.client = null;
			return;
		}

		this.client = new Redis(redisUrl, {
			maxRetriesPerRequest: 1,
			lazyConnect: true,
			retryStrategy: () => null,
		});

		this.client.on('error', (error) => {
			this.logger.warn(
				`Redis unavailable, running without cache: ${error.message}`,
			);
		});

		this.client.connect().catch(() => {
			// Keep app alive if Redis is temporarily unavailable.
		});
	}

	async onModuleDestroy() {
		if (!this.client) {
			return;
		}

		await this.client.quit();
	}

	async getJson<T>(key: string): Promise<T | null> {
		if (!this.client) {
			return null;
		}

		let raw: string | null;

		try {
			raw = await this.client.get(key);
		} catch {
			return null;
		}

		if (!raw) {
			return null;
		}

		try {
			return JSON.parse(raw) as T;
		} catch {
			return null;
		}
	}

	async setJson(key: string, value: unknown, ttlSeconds: number) {
		if (!this.client) {
			return;
		}

		try {
			await this.client.set(key, JSON.stringify(value), 'EX', ttlSeconds);
		} catch {
			// Skip cache writes when Redis is unavailable.
		}
	}

	async del(key: string) {
		if (!this.client) {
			return;
		}

		try {
			await this.client.del(key);
		} catch {
			// Ignore cache invalidation errors.
		}
	}

	async delByPrefix(prefix: string) {
		if (!this.client) {
			return;
		}

		let cursor = '0';

		try {
			do {
				const [nextCursor, keys] = await this.client.scan(
					cursor,
					'MATCH',
					`${prefix}*`,
					'COUNT',
					'100',
				);

				cursor = nextCursor;

				if (keys.length) {
					await this.client.del(keys);
				}
			} while (cursor !== '0');
		} catch {
			// Ignore cache invalidation errors.
		}
	}
}
