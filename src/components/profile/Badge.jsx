import React from 'react';
import { Tooltip } from 'react-tooltip';
import CusTooltip from './BadgeOnhover';

const Badge = ({
  active,
  createdAt,
  badgeName,
  badgeImage,
  badgeDescription,
  badgeReason,
}) => {
  const altText = badgeName || 'Achievement badge';

  return (
    <CusTooltip
      name={badgeName}
      description={badgeDescription}
      icon={badgeImage ? <img src={badgeImage} alt={altText} /> : null}
      reason={badgeReason}
      date={createdAt}
    >
      <div
        className="bg-neutral-800 py-4 text-center transition ease-in-out"
        data-tooltip-id="badge-tooltip"
        data-tooltip-place="top"
      >
        <Tooltip id="badge-tooltip" />
        {badgeImage ? (
          <img src={badgeImage} alt={altText} width="100" className="mx-auto" />
        ) : null}
      </div>
    </CusTooltip>
  );
};

export default Badge;
