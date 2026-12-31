import { photos, photoUrl, type PhotoId } from '@/data/photos';

/** Fetches the size of a photograph that suits the screen, ready to hand to the graphics card. */
export async function loadPicture(id: PhotoId, needed: number): Promise<HTMLImageElement> {
  const { widths } = photos[id];
  const image = new Image();
  image.src = photoUrl(id, widths.find((width) => width >= needed) ?? widths[widths.length - 1]);
  await image.decode();
  return image;
}
