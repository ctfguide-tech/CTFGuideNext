import Link from 'next/link';

export function GoToCreate() {
  return (
    <div className="mb-5 mt-12 grid grid-cols-1 gap-x-4 md:grid-cols-2">
      <div
        style={{
          backgroundImage:
            "url('http://jasonlong.github.io/geo_pattern/examples/xes.png')",
        }}
        className="mb-2 flex cursor-pointer rounded-lg px-4 py-3 shadow-md shadow-blue-500/40 hover:shadow-blue-500/80 md:mb-0"
      >
        <div>
          <h1 className="text-2xl font-semibold text-white md:text-3xl">Welcome!</h1>
          <p className="text-md text-white">
            These challenges were created by the CTFGuide community!
          </p>
        </div>
      </div>
      <Link
        href="/create"
        style={{
          backgroundImage:
            "url('http://jasonlong.github.io/geo_pattern/examples/xes.png')",
        }}
        className="flex cursor-pointer rounded-lg px-4 py-3 shadow-md shadow-blue-500/40 hover:shadow-blue-500/80"
      >
        <div>
          <h2 className="text-2xl font-semibold text-white md:text-3xl">
            Want to contribute?
          </h2>
          <div className="flex">
            <p className="text-md mr-2 text-white">Head over to the Creators Dashboard</p>
            <i className="fas fa-arrow-right mt-1 text-white" aria-hidden="true" />
          </div>
        </div>
      </Link>
    </div>
  );
}

export function ProblemSetCards() {
  return <div className="mx-auto mb-12 mt-12 text-center" />;
}
