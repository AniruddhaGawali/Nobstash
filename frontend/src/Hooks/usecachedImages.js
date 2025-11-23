// hooks/useCachedImages.js
import { useEffect, useState } from "react";

const imageCache = new Map();

export const useCachedImages = (srcArray) => {
  const [imageSrcs, setImageSrcs] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const loadImage = async (src) => {
      if (imageCache.has(src)) {
        return imageCache.get(src);
      }
      const img = new Image();
      img.src = src;
      await new Promise((resolve) => {
        img.onload = resolve;
      });
      imageCache.set(src, img.src);
      return img.src;
    };

    const loadImages = async () => {
      const loadedImages = await Promise.all(srcArray.map(loadImage));
      setImageSrcs(loadedImages);
      setIsLoaded(true);
    };

    loadImages();
  }, [srcArray]);

  return { imageSrcs, isLoaded };
};
