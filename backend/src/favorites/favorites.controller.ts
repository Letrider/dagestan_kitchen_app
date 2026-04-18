import {
  Body,
  Controller,
  Delete,
  Get,
  HttpException,
  HttpStatus,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Request } from 'express';
import { AuthUser } from '../auth/auth-user.type';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { FavoriteDto } from './dto/favorite.dto';
import { SetReactionDto } from './dto/set-reaction.dto';
import { FavoritesService } from './favorites.service';

type AuthenticatedRequest = Request & { user: AuthUser };

@Controller()
@ApiTags('engagement')
export class FavoritesController {
  constructor(private readonly favoritesService: FavoritesService) {}

  @UseGuards(JwtAuthGuard)
  @Get('favorites')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user favorites' })
  getFavorites(@Req() req: AuthenticatedRequest) {
    return this.favoritesService.getFavorites(req.user.sub);
  }

  @UseGuards(JwtAuthGuard)
  @Post('favorites')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Add dish to favorites' })
  addFavorite(@Body() body: FavoriteDto, @Req() req: AuthenticatedRequest) {
    return this.favoritesService.addFavorite(req.user.sub, body.dishId);
  }

  @UseGuards(JwtAuthGuard)
  @Post('favorites/toggle')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Toggle favorite for dish' })
  toggleFavorite(@Body() body: FavoriteDto, @Req() req: AuthenticatedRequest) {
    return this.favoritesService.toggleFavorite(req.user.sub, body.dishId);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('favorites')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Remove dish from favorites' })
  removeFavorite(
    @Query('dishId') dishId?: string,
    @Req() req?: AuthenticatedRequest,
  ) {
    this.assertDishId(dishId);
    return this.favoritesService.removeFavorite(req!.user.sub, dishId!);
  }

  @UseGuards(JwtAuthGuard)
  @Get('reactions')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user reactions' })
  @ApiOkResponse({
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            example: 'e0a9438b-5ef7-4a08-90f6-fd17d18c0c33',
          },
          userId: {
            type: 'string',
            example: '5f606c8e-a0d0-4f18-a1ba-b2be6f98f3ef',
          },
          dishId: { type: 'string', example: 'kebab' },
          rating: { type: 'number', minimum: 1, maximum: 5, example: 4 },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
    },
  })
  getReactions(@Req() req: AuthenticatedRequest) {
    return this.favoritesService.getReactionsByUser(req.user.sub);
  }

  @Get('reactions/summary')
  @ApiOperation({ summary: 'Get reactions summary by list of dish ids' })
  @ApiOkResponse({
    schema: {
      type: 'object',
      additionalProperties: {
        type: 'object',
        properties: {
          average: { type: 'number', example: 4.2 },
          votes: { type: 'number', example: 57 },
          distribution: {
            type: 'object',
            properties: {
              '1': { type: 'number', example: 2 },
              '2': { type: 'number', example: 3 },
              '3': { type: 'number', example: 10 },
              '4': { type: 'number', example: 18 },
              '5': { type: 'number', example: 24 },
            },
          },
        },
      },
      example: {
        kebab: {
          average: 4.2,
          votes: 57,
          distribution: { '1': 2, '2': 3, '3': 10, '4': 18, '5': 24 },
        },
      },
    },
  })
  getReactionsSummary(@Query('dishIds') dishIds?: string) {
    const list = (dishIds ?? '')
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    return this.favoritesService.getReactionSummary(list);
  }

  @UseGuards(JwtAuthGuard)
  @Post('reactions')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Set reaction for dish' })
  setReaction(@Body() body: SetReactionDto, @Req() req: AuthenticatedRequest) {
    return this.favoritesService.setReaction(
      req.user.sub,
      body.dishId,
      body.rating,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Delete('reactions')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Remove reaction for dish' })
  removeReaction(
    @Query('dishId') dishId?: string,
    @Req() req?: AuthenticatedRequest,
  ) {
    this.assertDishId(dishId);
    return this.favoritesService.removeReaction(req!.user.sub, dishId!);
  }

  private assertDishId(dishId?: string) {
    if (!dishId) {
      throw new HttpException('dishId is required', HttpStatus.BAD_REQUEST);
    }
  }
}
