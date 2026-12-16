import Head from 'next/head';

const NotFound = () => {
  return (
    <>
      <Head>
        <title>Testing Page</title>
        <meta
          name="description"
          content="Cybersecurity made easy for everyone"
        />
      </Head>
      <div className="grid h-screen place-items-center hidden">
        <div className="text-white">
          <div className="text-6xl mb-3 text-center mx-auto" aria-hidden="true">
            <i className="fas fa-circle-notch fa-spin" />
          </div>
          <h1 className="text-3xl">Setting up your container...</h1>
        </div>
      </div>

      <div className="bg-black text-white w-full flex px-4">
        <h1>
          Username:{' '}
          <span id="username">
            <i className="fas fa-circle-notch fa-spin" aria-hidden="true" />
          </span>{' '}
          Password:{' '}
          <span id="password">
            <i className="fas fa-circle-notch fa-spin" aria-hidden="true" />
          </span>
        </h1>

        <div className="ml-auto text-white">CTFGuide Container</div>
      </div>

      <iframe
        title="CTFGuide Terminal"
        sandbox="allow-scripts allow-forms allow-popups allow-presentation"
        className="bg-white w-full h-full"
        src="https://fonty.ctfguide.com/ctfterminal/abhi-3005/"
      />
    </>
  );
};

export default NotFound;
