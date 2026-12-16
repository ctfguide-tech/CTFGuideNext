import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { StandardNav } from '@/components/StandardNav';
import { Footer } from '@/components/Footer';
import {
  TableHead,
  TableRow,
  TableHeader,
  TableCell,
  TableBody,
  Table,
} from '@/components/ui/table';
import request from '@/utils/request';
import {
  DesktopPodium,
  MobilePodium,
} from '@/components/extracted/shard-08/LeaderboardPodium';
import { getLeaderboardAvatarUrl } from '@/components/extracted/shard-08/leaderboardUtils';

export default function Leaderboard() {
  const router = useRouter();
  const [leaderboardData, setLeaderboardData] = useState([]);

  useEffect(() => {
    let cancelled = false;

    request(`${process.env.NEXT_PUBLIC_API_URL}/leaderboard/`, 'GET', null)
      .then((response) => {
        if (!cancelled && response?.leaderboard) {
          setLeaderboardData(response.leaderboard);
        }
      })
      .catch((error) => {
        console.error('Error fetching leaderboard data: ', error);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const hasPodium =
    leaderboardData[0] &&
    leaderboardData[1] &&
    leaderboardData[2] &&
    leaderboardData.length > 3;

  return (
    <>
      <Head>
        <title>Leaderboards - CTFGuide</title>
        <meta name="description" content="Practice Problems" />
      </Head>
      <div className="flex min-h-screen flex-col">
        <StandardNav />
        <main>
          <MobilePodium entries={leaderboardData.slice(0, 3)} />
          {hasPodium ? (
            <>
              <DesktopPodium leaderboardData={leaderboardData} />
              <div className="mx-auto max-w-7xl">
                <div>
                  <div className="w-full pt-8">
                    <div className="relative w-full overflow-auto">
                      <Table className="text-white">
                        <TableHeader>
                          <TableRow>
                            <TableHead className="w-[50px]">Rank</TableHead>
                            <TableHead>Player</TableHead>
                            <TableHead className="text-center">Points</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {leaderboardData.slice(3).map((entry, index) => {
                            const username = entry?.user?.username || 'user';
                            return (
                              <TableRow
                                key={username}
                                className="hover:cursor-pointer hover:bg-neutral-700"
                                onClick={() => router.push(`/users/${username}`)}
                              >
                                <TableCell className="text-center text-lg font-medium">
                                  #{index + 4}
                                </TableCell>
                                <TableCell>
                                  <div className="flex items-center gap-2">
                                    <img
                                      alt={`${username} avatar`}
                                      className="rounded-full"
                                      height="32"
                                      src={getLeaderboardAvatarUrl(entry?.user)}
                                      style={{
                                        aspectRatio: '32/32',
                                        objectFit: 'cover',
                                      }}
                                      width="32"
                                    />
                                    <Link
                                      className="text-lg"
                                      href={`/users/${username}`}
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      {username}
                                      {entry?.user?.role === 'ADMIN' && (
                                        <span className="bg-red-600 rounded-sm px-1 text-sm ml-2">
                                          <i className="fas fa-code fa-fw" aria-hidden="true" /> Admin
                                        </span>
                                      )}
                                      {entry?.user?.role === 'PRO' && (
                                        <span className="ml-2 rounded-sm bg-gradient-to-br from-orange-400 to-yellow-600 px-1 text-sm">
                                          <i className="fas fa-crown fa-fw" aria-hidden="true" /> Pro
                                        </span>
                                      )}
                                    </Link>
                                  </div>
                                </TableCell>
                                <TableCell className="text-center">
                                  {entry.totalPoints}
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="mx-auto max-w-7xl">
              <div>
                <div className="w-full pt-8">
                  <div className="relative w-full overflow-auto">
                    <p className="text-center">
                      <img
                        className="w-1/6 mx-auto"
                        src="/lbmissing.svg"
                        alt="Leaderboard unavailable"
                      />
                    </p>
                    <p className="text-center text-white text-xl">
                      Leaderboards are only available after at least 3 people have completed a challenge.
                    </p>
                    <p className="text-center text-white text-sm">
                      error(500): leaderboard calculation failed
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
        <div className="flex h-full w-full grow basis-0" />
        <Footer />
      </div>
    </>
  );
}