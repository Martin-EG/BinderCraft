import { createServices } from './createServices';
import { createStoreImage } from './createStoreImage';

Deno.serve(createStoreImage(createServices(Deno.env.toObject())));
