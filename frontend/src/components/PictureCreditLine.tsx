import React from 'react';
import { commonsUrl, findPictureCredit } from '../data/pictureCredits';

/** One small line with the photographer and licence. Shows nothing for a picture without a credit. */
export const PictureCreditLine: React.FC<{ image: string; className?: string }> = ({
  image,
  className = '',
}) => {
  const credit = findPictureCredit(image);
  if (!credit) return null;
  const url = commonsUrl(credit);
  const text = `${credit.title}.${credit.photographer ? ` Photo: ${credit.photographer}` : ''}${
    credit.licence ? `${credit.photographer ? ',' : ''} ${credit.licence}` : ''
  }`;
  return (
    <p className={`text-sm leading-snug ${className}`}>
      {url ? (
        <a href={url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
          {text}
        </a>
      ) : (
        text
      )}
    </p>
  );
};
