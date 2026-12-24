import React from 'react';
import { commonsUrl, findPictureCredit } from '../data/pictureCredits';

/** One small line with the photographer and licence. Shows nothing for a picture without a credit. */
export const PictureCreditLine: React.FC<{ image: string; className?: string }> = ({
  image,
  className = '',
}) => {
  const credit = findPictureCredit(image);
  if (!credit) return null;
  return (
    <p className={`text-sm leading-snug ${className}`}>
      <a
        href={commonsUrl(credit)}
        target="_blank"
        rel="noopener noreferrer"
        className="underline underline-offset-4"
      >
        {credit.title}. Photo: {credit.photographer}
        {credit.licence ? `, ${credit.licence}` : ''}
      </a>
    </p>
  );
};
