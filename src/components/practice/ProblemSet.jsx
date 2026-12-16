import React, { useState } from 'react';
import Challenge from '@/components/challenge/ChallengeComponent';
import {
  ArrowLeftCircleIcon,
  ArrowRightCircleIcon,
} from '@heroicons/react/24/outline';

const Carousel = ({ data = [] }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const handlePrevClick = () => {
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNextClick = () => {
    setCurrentIndex((prev) => prev + 1);
  };

  return (
    <div className="carousel">
      <div className="carousel__container flex p-4">
        {data.length > 0 ? (
          data.map((item) => (
            <Challenge
              key={item.id || item.slug || item.title}
              data={item}
              inCarousel={true}
            />
          ))
        ) : (
          <p className="mb-4 w-full text-center text-white">
            No data available for this category
          </p>
        )}
      </div>
      <div className="mt-4 text-center">
        <button
          type="button"
          aria-label="Previous problems"
          className="carousel__button carousel__button--prev -translate-y-1/2 transform cursor-pointer"
          onClick={handlePrevClick}
          disabled={currentIndex === 0}
        >
          <ArrowLeftCircleIcon
            className="block h-10 w-10 text-neutral-500 hover:text-neutral-300"
            aria-hidden="true"
          />
        </button>
        <button
          type="button"
          aria-label="Next problems"
          className="carousel__button carousel__button--next -translate-y-1/2 transform cursor-pointer"
          onClick={handleNextClick}
          disabled={currentIndex + 4 >= data.length}
        >
          <ArrowRightCircleIcon
            className="block h-10 w-10 text-neutral-500 hover:text-neutral-300"
            aria-hidden="true"
          />
        </button>
      </div>
    </div>
  );
};

export default Carousel;
