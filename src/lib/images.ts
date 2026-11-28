// Explicit list of used photos (Pexels, see docs/CREDITS.md): otherwise the bundler would pull in every file in the folder.
import type { ImageMetadata } from "astro";
import bouquet_peony_black_wrap from "../../assets/photos/original/bouquet-peony-black-wrap.jpg";
import bouquet_roses_lilac_wrap from "../../assets/photos/original/bouquet-roses-lilac-wrap.jpg";
import bouquet_brown_paper from "../../assets/photos/original/bouquet-brown-paper.jpg";
import bouquet_peony_white_wrap from "../../assets/photos/original/bouquet-peony-white-wrap.jpg";
import bouquet_pink_wrap from "../../assets/photos/original/bouquet-pink-wrap.jpg";
import bouquet_lush_garden from "../../assets/photos/original/bouquet-lush-garden.jpg";
import bouquet_wild_held from "../../assets/photos/original/bouquet-wild-held.jpg";
import bouquet_sunflowers from "../../assets/photos/original/bouquet-sunflowers.jpg";
import occasion_birthday_gerbera from "../../assets/photos/original/occasion-birthday-gerbera.jpg";
import occasion_anniversary_hands from "../../assets/photos/original/occasion-anniversary-hands.jpg";
import occasion_date_handover from "../../assets/photos/original/occasion-date-handover.jpg";
import occasion_thanks_carnations from "../../assets/photos/original/occasion-thanks-carnations.jpg";
import occasion_none_gypsophila from "../../assets/photos/original/occasion-none-gypsophila.jpg";
import process_wrapping from "../../assets/photos/original/process-wrapping.jpg";

const images: Record<string, ImageMetadata> = {
  "bouquet-peony-black-wrap": bouquet_peony_black_wrap,
  "bouquet-roses-lilac-wrap": bouquet_roses_lilac_wrap,
  "bouquet-brown-paper": bouquet_brown_paper,
  "bouquet-peony-white-wrap": bouquet_peony_white_wrap,
  "bouquet-pink-wrap": bouquet_pink_wrap,
  "bouquet-lush-garden": bouquet_lush_garden,
  "bouquet-wild-held": bouquet_wild_held,
  "bouquet-sunflowers": bouquet_sunflowers,
  "occasion-birthday-gerbera": occasion_birthday_gerbera,
  "occasion-anniversary-hands": occasion_anniversary_hands,
  "occasion-date-handover": occasion_date_handover,
  "occasion-thanks-carnations": occasion_thanks_carnations,
  "occasion-none-gypsophila": occasion_none_gypsophila,
  "process-wrapping": process_wrapping,
};

export function img(name: string): ImageMetadata {
  const m = images[name];
  if (!m) throw new Error(`Brak zdjęcia: ${name}`);
  return m;
}
