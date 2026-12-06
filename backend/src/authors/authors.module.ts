import { Module } from '@nestjs/common';
import { AuthorsController } from './authors.controller';
import { AuthorsService } from './authors.service';
import { RecipeImageStorage } from './recipe-image-storage';
import { RecipeImagesService } from './recipe-images.service';

@Module({
  controllers: [AuthorsController],
  providers: [AuthorsService, RecipeImageStorage, RecipeImagesService],
  exports: [RecipeImagesService],
})
export class AuthorsModule {}
