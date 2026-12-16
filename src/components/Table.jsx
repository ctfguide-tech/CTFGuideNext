import { TableHead, TableRow, TableHeader, TableCell, TableBody, Table } from '@/components/ui/table';
import Link from 'next/link';

const COMPETITIONS = [
  {
    id: 'defcon-ctf',
    name: 'DefCon CTF',
    date: 'August 11-13, 2024',
    location: 'Las Vegas, NV',
    href: '#',
  },
  {
    id: 'ucsb-ictf',
    name: 'UCSB iCTF',
    date: 'October 6-8, 2024',
    location: 'Santa Barbara, CA',
    href: '#',
  },
  {
    id: 'csaw-ctf',
    name: 'CSAW CTF',
    date: 'November 10-12, 2024',
    location: 'New York, NY',
    href: '#',
  },
  {
    id: 'ctfguide-fest-2024',
    name: 'CTFGuide Fest 2024',
    date: 'Year-round',
    location: 'Online',
    href: '#',
  },
  {
    id: 'sans-holiday-hack',
    name: 'SANS Holiday Hack Challenge',
    date: 'December 1-31, 2024',
    location: 'Online',
    href: '#',
  },
];

const CTFTIME_AVATAR_URL =
  'https://pbs.twimg.com/profile_images/2189766987/ctftime-logo-avatar_400x400.png';

export function MyTable() {
  return (
    <div className="overflow-x-auto bg-neutral-800/50 shadow-sm text-white">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Competition</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Location</TableHead>
            <TableHead>Website</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {COMPETITIONS.map((competition) => (
            <TableRow key={competition.id}>
              <TableCell>
                <div className="flex items-center gap-3">
                  <img
                    src={CTFTIME_AVATAR_URL}
                    alt={`${competition.name} logo`}
                    className="h-6 w-6"
                  />
                  <span className="font-medium">{competition.name}</span>
                </div>
              </TableCell>
              <TableCell>{competition.date}</TableCell>
              <TableCell>{competition.location}</TableCell>
              <TableCell>
                <Link className="text-white hover:underline" href={competition.href}>
                  View Website
                </Link>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
