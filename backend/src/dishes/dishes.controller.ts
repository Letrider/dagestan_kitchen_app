import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  HttpException,
  HttpStatus,
  NotFoundException,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { AuthUser } from '../auth/auth-user.type';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { DishesService } from './dishes.service';
import { SetDishRatingDto } from './dto/set-dish-rating.dto';

type AuthenticatedRequest = Request & { user: AuthUser; };

@Controller('dishes')
@ApiTags('dishes')
export class DishesController {
  constructor(private readonly dishesService: DishesService) { }

  @Get()
  @ApiOperation({ summary: 'Get dishes with filters and pagination' })
  async findAll(
    @Query('lang') lang?: string,
    @Query('category') category?: string,
    @Query('search') search?: string,
    @Query('maxTime') maxTime?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('tags') tags?: string,
    @Query('mustTry') mustTry?: string,
    @Query('vegetarianOnly') vegetarianOnly?: string,
    @Query('halalOnly') halalOnly?: string,
  ) {
    return this.dishesService.findAll({
      lang,
      category,
      search,
      maxTime: maxTime ? Number(maxTime) : undefined,
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      tags: tags
        ? tags
          .split(',')
          .map((tag) => tag.trim())
          .filter(Boolean)
        : undefined,
      mustTry: mustTry === 'true',
      vegetarianOnly: vegetarianOnly === 'true',
      halalOnly: halalOnly === 'true',
    });
  }

  @Get('rating')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get dish rating summary and own user vote' })
  async getDishRating(
    @Query('dishId') dishId?: string,
    @Req() req?: AuthenticatedRequest,
  ) {
    this.assertDishId(dishId);
    this.assertRegisteredUser(req?.user);
    return this.dishesService.getDishRating(dishId!, req?.user?.sub);
  }

  @Post('rating')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Set or update dish rating for current user' })
  async setDishRating(
    @Body() body: SetDishRatingDto,
    @Req() req: AuthenticatedRequest,
  ) {
    this.assertRegisteredUser(req.user);
    return this.dishesService.setDishRating(
      body.dishId,
      req.user.sub,
      body.rating,
    );
  }

  @Get(':dishId')
  @ApiOperation({ summary: 'Get single dish by id' })
  async findOne(
    @Param('dishId') dishId: string,
    @Query('lang') lang?: string,
  ) {
    const dish = await this.dishesService.findOne(dishId, lang);

    if (!dish) {
      throw new NotFoundException('Dish not found');
    }

    return dish;
  }

  private assertDishId(dishId?: string) {
    if (!dishId) {
      throw new HttpException('dishId is required', HttpStatus.BAD_REQUEST);
    }
  }

  private assertRegisteredUser(user?: AuthUser) {
    if (user?.isGuest) {
      throw new ForbiddenException('Register or login to rate dishes');
    }
  }
}
