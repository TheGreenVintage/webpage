import { PictureType } from "@/components/DynamicContentPage";
import imgproxyLoader from "./imgproxyLoader";

const MAX_WIDTH = 1920;

// CSS backgrounds have no srcset, so the same file goes to every screen.
export default function backgroundImageUrl({ url, width }: PictureType) {
  return imgproxyLoader({
    src: url,
    width: Math.min(width, MAX_WIDTH),
    quality: 50,
  });
}
