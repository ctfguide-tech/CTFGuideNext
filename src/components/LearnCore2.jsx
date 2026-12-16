import { MarkDone } from '@/components/learn/MarkDone';
import { LabSlideNav, LabTerminalPane } from '@/components/shared/LearnLabShared';
import { fetchJson } from '@/utils/request';
import { FlagIcon, CheckCircleIcon } from '@heroicons/react/20/solid';
import { useEffect, useState } from 'react';

export function LearnCore() {
  const [terminalUsername, setTerminalUsername] = useState('...');
  const [terminalPassword, setTerminalPassword] = useState('...');
  const [activeSlide, setActiveSlide] = useState(1);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    const fetchTerminalData = async () => {
      try {
        const endPoint = 'https://terminal-gateway.ctfguide.com/createvm';
        const response = await fetchJson(endPoint, {
          method: 'GET',
          credentials: 'omit',
          signal: controller.signal,
        });

        if (cancelled) return;

        if (response.ok && response.data) {
          setTerminalUsername(response.data.username);
          setTerminalPassword(response.data.password);
        } else {
          setTerminalUsername('Something went wrong.');
          setTerminalPassword('Something went wrong.');
        }
      } catch (err) {
        if (!cancelled && err?.name !== 'AbortError') {
          console.log(err);
          setTerminalUsername('Something went wrong.');
          setTerminalPassword('Something went wrong.');
        }
      }
    };

    fetchTerminalData();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  return (
    <div className="mx-auto h-full overflow-hidden">
      <div className="my-auto ml-4 flex px-4 py-4 pb-7">
        <h1 className="my-auto mt-3 flex text-xl">
          Forensics Interactive Lab
          <FlagIcon className="mt-1 ml-2 h-6 text-blue-500" aria-hidden="true" />
        </h1>

        <div className="my-auto ml-auto mt-3 flex">
          <MarkDone sublesson={8} section={1} href="../" />
          <a
            href="../"
            className="my-auto ml-4 rounded-sm text-xl bg-red-600 px-4 py-1 text-white"
          >
            Exit Lab
          </a>
        </div>
      </div>
      <div className="grid h-screen max-h-screen resize-x grid-cols-2 gap-0 md:grid-cols-2 lg:grid-cols-2">
        {activeSlide === 1 && (
          <div
            style={{ backgroundColor: '#212121' }}
            className="h-100 resize-x px-8 py-4 overflow-scroll"
          >
            <h1 className="text-2xl font-bold text-white">I spy with my little eyes</h1>
            <p className="text-blue-500">@pranavramesh</p>
            <div className="bg-neutral-900 px-4 py-2 shadow-lg mt-4 border-l-4 border-blue-600">
              <h2 className="mt-2 text-xl font-semibold text-white">Prerequsites</h2>

              <p className="text-white">Login to the terminal with the follow credentials</p>
              <div className="mt-4 bg-black p-4 text-white" style={{ fontFamily: 'Arial' }}>
                <p>
                  ctfguide login: <span className="text-yellow-400">{terminalUsername}</span>
                </p>
                <p>
                  Password: <span className="text-yellow-400">{terminalPassword}</span>
                </p>
              </div>

              <p className="text-white mt-4">
                Run the setup for this challenge. (Just copy and paste this command)
              </p>
              <div className="mt-4 bg-black p-4 text-white" style={{ fontFamily: 'Arial' }}>
                <p>
                  curl -o hackerman.js
                  https://raw.githubusercontent.com/ctfguide-tech/CTFGuideLessons/main/download/hackerman.js
                </p>
              </div>
            </div>
            <h2 className="mt-4 text-xl font-semibold text-white">Introduction</h2>
            <p className="text-white">
              As you&apos;ve probably learned, forensics is an essential part of cybersecurity.
              Rumor has it that you&apos;ve done pretty stellar on your forensics mastery task. Some
              agents in the FBI heard about your skills and need your help.
              <br />
              <br />
              It looks like there&apos;s been a notorious hacker that has been going around
              encrypting a bunch of computers.
              <br />
              <br />
              Rumor has it, he likes playing games.
            </p>
            <br />
            We&apos;ve gotten a load of his payload, but when try running the program. It says
            &quot;I spy something [color]&quot;. The color keeps changing everytime we try deploying
            the payload.
            <div className="mt-4 bg-black p-4 text-white" style={{ fontFamily: 'Arial' }}>
              <p>
                {terminalUsername}@ctfguide:~${' '}
                <span className="text-yellow-400">node hackerman.js</span>
              </p>
              <p>
                {terminalUsername}@ctfguide:~${' '}
                <span className="text-blue-500">I spy something red.</span>
              </p>
            </div>
            <LabSlideNav
              hasPrev={false}
              hasNext
              onPrev={() => setActiveSlide(1)}
              onNext={() => setActiveSlide(2)}
            />
          </div>
        )}

        {activeSlide === 2 && (
          <div
            style={{ backgroundColor: '#212121' }}
            className="h-screen max-h-screen overflow-y-auto px-8 py-4"
          >
            <h1 className="text-2xl font-bold text-white">I spy with my little eyes</h1>
            <p className="text-blue-500">@pranavramesh @ray</p>
            <h2 className="mt-4 text-xl font-semibold text-white">Understanding the payload</h2>
            <p className="text-white">
              It looks like this payload is just a malicious node.js file. Strange. Usually,
              payloads are super hidden - but in this case we have access to the actual payload
              file.
            </p>
            <br />
            Let&apos;s go ahead and take a look at the code of the payload.
            <div className="mt-4 bg-black p-4 text-white" style={{ fontFamily: 'Arial' }}>
              <p>
                {terminalUsername}@ctfguide:~${' '}
                <span className="text-yellow-400">nano hackerman.js</span>
              </p>
            </div>
            <br />
            <p className="text-white">The code for this payload seems relatively simple.</p>
            <div className="mt-4 bg-black p-4 text-white" style={{ fontFamily: 'Arial' }}>
              <p>
                var colors = [&quot;red&quot;, &quot;blue&quot;, &quot;green&quot;,
                &quot;yellow&quot;, &quot;orange&quot;, &quot;purple&quot;];
                <br />
                var color = colors[Math.floor(Math.random() * colors.length)];
                <br />
                console.log(&quot;I spy something &quot; + color);
                <br />
                var key = colors[1] + colors[2] + 21;
                <br />
                {'// console.log(key)'}
              </p>
            </div>
            <br />
            <p className="text-white">Are you seeing what I&apos;m seeing?!</p>
            <div className="mt-4 bg-black p-4 text-white" style={{ fontFamily: 'Arial' }}>
              <p>
                var key = colors[1] + colors[2] + 21;
                <br />
                {'// console.log(key)'}
              </p>
            </div>
            <p className="mt-4 text-white">
              It looks like the decryption key is just the second color + the third color +
              &quot;21&quot;. Looking at the array of colors it seems like the key is bluegreen21.
            </p>
            <LabSlideNav
              hasPrev
              hasNext
              onPrev={() => setActiveSlide(1)}
              onNext={() => setActiveSlide(3)}
            />
          </div>
        )}

        {activeSlide === 3 && (
          <div
            style={{ backgroundColor: '#212121' }}
            className="h-100 resize-x px-4 py-4"
          >
            <h1 className="mx-auto mt-20 text-center text-6xl font-semibold text-white">
              Nice work!
            </h1>
            <h2 className="mx-auto mt-4 text-center text-xl font-semibold text-white">
              You&apos;ve finished this lesson.
            </h2>
            <CheckCircleIcon className="mx-auto mt-6 h-36 text-green-500" aria-hidden="true" />
          </div>
        )}

        <LabTerminalPane title="Forensics Interactive Lab Terminal" />

        <div style={{ backgroundColor: '#212121' }} className="hidden px-4 py-4">
          <h2 className="text-2xl font-bold text-white">Developer Tools</h2>

          <label htmlFor="logger-keylogger" className="text-white block">
            Terminal Keylogger
          </label>
          <textarea
            id="logger-keylogger"
            readOnly
            value="ctfguide login:"
            className="mt-4 w-full bg-black text-blue-500"
          />

          <label htmlFor="logger-client" className="text-white block">
            External Testing Client
          </label>
          <textarea
            id="logger-client"
            readOnly
            value="ctfguide login:"
            className="mt-4 w-full bg-black text-blue-500"
          />
        </div>
      </div>
    </div>
  );
}
