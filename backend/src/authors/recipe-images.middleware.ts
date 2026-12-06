import { Logger, NotFoundException } from '@nestjs/common';
import { Request, Response } from 'express';
import { RecipeImagesService } from './recipe-images.service';

export function recipeImagesMiddleware(images: RecipeImagesService) {
  return async (req: Request, res: Response) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.sendStatus(405);
      return;
    }
    try {
      const image = await images.publicImage(`/uploads${req.path}`);
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.type(image.type).send(image.body);
    } catch (error) {
      if (error instanceof NotFoundException) {
        res.sendStatus(404);
        return;
      }
      Logger.error('Failed to serve recipe image', error, 'RecipeImages');
      res.sendStatus(500);
    }
  };
}
