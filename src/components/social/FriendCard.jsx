import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Tooltip } from 'react-tooltip';
import request from '@/utils/request';

const DEFAULT_BANNER =
  'https://images.unsplash.com/photo-1633259584604-afdc243122ea?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1770&q=80';

const getRankColor = (rank) => {
  if (rank === 1)
    return 'text-transparent text-lg font-bold bg-clip-text bg-gradient-to-br from-amber-600 via-yellow-400 via-75% to-amber-600';
  if (rank === 2)
    return 'text-transparent text-lg font-bold bg-clip-text bg-gradient-to-br from-gray-600 via-gray-400 via-65% to-gray-600';
  if (rank === 3)
    return 'text-transparent text-lg font-bold bg-clip-text bg-gradient-to-br from-orange-900 via-orange-400 via-65% to-orange-900';
  return 'text-lg font-bold text-white';
};

const getNameColor = (role) => {
  if (role === 'PRO')
    return 'bg-gradient-to-r from-yellow-400 via-yellow-300 to-yellow-600 bg-clip-text text-lg font-bold text-transparent';
  if (role === 'ADMIN') return 'text-lg font-bold text-red-600';
  return 'text-lg font-bold text-white';
};

const RoleBadge = ({ role }) => {
  if (role === 'PRO') {
    return (
      <span className="ml-1 flex items-center rounded-lg text-yellow-500">
        <i className="fas fa-crown fa-fw" aria-hidden="true" />
      </span>
    );
  }
  if (role === 'ADMIN') {
    return (
      <span className="ml-1 flex items-center rounded-lg text-red-600">
        <i className="fas fa-code fa-fw mt-0.5" aria-hidden="true" />
      </span>
    );
  }
  return null;
};

const FriendCard = ({ data, mutual }) => {
  const {
    username = '',
    profileImage,
    bannerImage,
    location,
    followedBy = [],
    role,
  } = data || {};

  const [rank, setRank] = useState('...');

  useEffect(() => {
    if (!username) return undefined;
    let cancelled = false;
    const controller = new AbortController();

    const getRank = async () => {
      const response = await request(
        `${process.env.NEXT_PUBLIC_API_URL}/users/${username}/rank`,
        'GET',
        null,
        { signal: controller.signal }
      );
      if (!cancelled && response?.rank) {
        setRank(response.rank);
      }
    };

    getRank();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [username]);

  const pfp =
    profileImage ||
    `https://robohash.org/${username || 'user'}.png?set=set1&size=150x150`;
  const banner = bannerImage || DEFAULT_BANNER;
  const followers = followedBy.length;
  const tooltipId = `location-${username || 'friend'}`;

  return (
    <Link href={username ? `/users/${username}` : '#'}>
      <div className="flex flex-1">
        <div className="group relative h-36 w-96 cursor-pointer overflow-hidden rounded-sm border border-gray-900 shadow-2xl hover:border-gray-500">
          <div
            style={{
              backgroundSize: 'cover',
              backgroundImage: `url(${banner})`,
              backgroundPosition: 'center',
              filter: 'blur(0px)',
            }}
            className="object cover absolute inset-0 transform transition-transform duration-500 group-hover:scale-110"
          />
          <div className="group-hover:blur-xs absolute inset-0 bg-black bg-opacity-40 transition duration-500 group-hover:bg-opacity-60" />
          <div className="relative p-4">
            <div className="flex justify-between">
              <div className="flex items-center space-x-4">
                <img className="h-14 w-14 rounded-full" src={pfp} alt="" />
                <div>
                  <div className="flex gap-x-2">
                    <div
                      data-tooltip-id={tooltipId}
                      data-tooltip-content={location}
                      data-tooltip-place="left"
                    >
                      <i
                        className="fas fa-globe-americas ml-2 mt-0.5 py-2 text-lg text-white hover:text-gray-400"
                        aria-hidden="true"
                      />
                      <Tooltip className="" id={tooltipId} />
                    </div>
                    <div>
                      <i
                        className={`${
                          mutual ? 'fas fa-user-friends' : 'fas fa-user'
                        } ml-2 mt-0.5 py-2 text-lg text-white hover:text-gray-400`}
                        aria-hidden="true"
                      />
                    </div>
                    <RoleBadge role={role} />
                  </div>
                  <h1 className={getNameColor(role)}>{username}</h1>
                </div>
              </div>
            </div>

            <div className="mt-4 flex justify-between">
              <div className="flex pl-1 text-lg text-white hover:text-gray-400">
                <i className="fas fa-users mt-1" aria-hidden="true" />
                <p className="ml-1 font-bold">{followers}</p>
              </div>
              <div>
                <p className={getRankColor(rank)}># {rank}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default FriendCard;
