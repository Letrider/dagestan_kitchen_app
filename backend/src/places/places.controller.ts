import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { PlacesService } from './places.service';

@Controller('places')
@ApiTags('places')
export class PlacesController {
  constructor(private readonly placesService: PlacesService) {}

  @Get('nearby')
  @ApiOperation({
    summary: 'Get nearby places by user coordinates and optional dish id',
  })
  findNearby(
    @Query('lat') lat?: string,
    @Query('lon') lon?: string,
    @Query('dishId') dishId?: string,
  ) {
    return this.placesService.findNearby({
      lat: lat ? Number(lat) : undefined,
      lon: lon ? Number(lon) : undefined,
      dishId,
    });
  }
}
