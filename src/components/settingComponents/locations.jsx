import { forwardRef } from 'react';
import { COUNTRIES } from '@/components/extracted/shard-12/countries';

const Locations = forwardRef(function Locations(
  { selectedLocation, setSelectedLocation, value, onChange, id = 'location', ...props },
  ref
) {
  const resolvedValue = value !== undefined ? value : selectedLocation;
  const resolvedOnChange =
    onChange ||
    (setSelectedLocation
      ? (event) => setSelectedLocation(event.target.value)
      : undefined);

  return (
    <>
      <label htmlFor={id} className="sr-only">
        Location
      </label>
      <select
        id={id}
        name="country"
        autoComplete="country-name"
        ref={ref}
        value={resolvedValue}
        onChange={resolvedOnChange}
        {...props}
        className="mt-2 block w-full rounded-md border-none bg-neutral-800 py-1.5 text-white shadow-sm sm:text-sm sm:leading-6"
      >
        {COUNTRIES.map((country) => (
          <option key={country} value={country}>
            {country}
          </option>
        ))}
      </select>
    </>
  );
});

export { Locations };
