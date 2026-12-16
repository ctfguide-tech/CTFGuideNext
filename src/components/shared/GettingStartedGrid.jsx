import Link from 'next/link';

const GETTING_STARTED_CARDS = [
  {
    href: '/guides/about',
    title: 'About CTFGuide',
    iconClass: 'fas fa-book',
    description: "Wondering what CTFGuide is? Let's take a look at what we're all about.",
  },
  {
    href: '/guides/create',
    title: "Creating CTF's",
    iconClass: 'fas fa-pen',
    description: "Not all CTF's are made the same. Let's take a look at what makes a good CTF.",
  },
  {
    href: '/guides/solve',
    title: "Solving CTF's",
    iconClass: 'fas fa-hammer',
    description: "Never solved a CTF before? We've made a basic how-to guide just for you.",
  },
];

export function GettingStartedGrid() {
  return (
    <div className="mt-3 grid grid-cols-3 gap-x-6">
      {GETTING_STARTED_CARDS.map((card) => (
        <div key={card.href}>
          <Link href={card.href}>
            <div className="relative isolate overflow-hidden rounded-md bg-neutral-900 pb-4 shadow-2xl ring-1 ring-white/10 hover:ring-white/40">
              <div className="relative mx-auto max-w-7xl px-5">
                <div
                  className="absolute -bottom-8 -left-96 -z-10 transform-gpu blur-3xl sm:-bottom-64 sm:-left-40 lg:-bottom-32 lg:left-8 xl:-left-10"
                  aria-hidden="true"
                >
                  <div
                    className="aspect-[1266/975] w-[79.125rem] bg-gradient-to-tr from-[#081e75] to-[#0737f2] opacity-30"
                    style={{
                      clipPath:
                        'polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)',
                    }}
                  />
                </div>
                <div className="mx-auto lg:mx-0 lg:max-w-3xl">
                  <div className="mt-4 text-lg leading-8 text-gray-300">
                    <h2 className="flex text-xl text-neutral-100 mb-1">
                      {card.title}{' '}
                      <i className={`${card.iconClass} ml-auto text-[#3b82f6] mt-1.5`} aria-hidden="true" />
                    </h2>
                    <p className="text-sm text-neutral-300">{card.description}</p>
                  </div>
                </div>
              </div>
            </div>
          </Link>
        </div>
      ))}
    </div>
  );
}
