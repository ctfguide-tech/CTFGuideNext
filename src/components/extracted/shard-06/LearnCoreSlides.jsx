import { CheckCircleIcon } from '@heroicons/react/20/solid';

export function LinuxLabSlideOne() {
  return (
    <div style={{ backgroundColor: '#212121' }} className="h-100 resize-x px-8 py-4">
      <h2 className="text-2xl font-bold text-white">Using your terminal</h2>
      <p className="text-blue-500">@pranavramesh</p>

      <h3 className="mt-4 text-xl font-semibold text-white">Logging into your terminal.</h3>
      <p className="text-white">
        The black box to the right is your terminal. You can login to it using the following
        credentials:
      </p>
      <div className="mt-4 bg-black p-4 text-white" style={{ fontFamily: 'Arial' }}>
        <p>
          ctfguide login: <span className="text-yellow-400">username</span>
        </p>
        <p>
          Password: <span className="text-yellow-400">oldPassword</span>
        </p>
      </div>

      <h3 className="mt-4 text-xl font-semibold text-white">Let&apos;s explore your terminal!</h3>
      <p className="text-white">
        You&apos;ll notice that there seems to be no user interface for this operating system.
        That&apos;s because you need to run commands to use this OS. Let&apos;s run a command to
        see what files are in our computer.
      </p>
      <div className="mt-4 bg-black p-4 text-white" style={{ fontFamily: 'Arial' }}>
        <p>
          undefined@ctfguide:~$ <span className="text-yellow-400">ls</span>
        </p>
      </div>

      <p className="mt-4 text-white">
        Looks like there&apos;s nothing in this directory! Let&apos;s make a folder.
      </p>
      <div className="mt-4 bg-black p-4 text-white" style={{ fontFamily: 'Arial' }}>
        <p>
          undefined@ctfguide:~$ <span className="text-yellow-400">mkdir chapter1</span>
        </p>
      </div>
    </div>
  );
}

export function LinuxLabSlideTwo() {
  return (
    <div
      style={{ backgroundColor: '#212121' }}
      className="h-screen max-h-screen overflow-y-auto px-8 py-4"
    >
      <h2 className="text-2xl font-bold text-white">Using your terminal</h2>
      <p className="text-blue-500">@pranavramesh</p>

      <h3 className="mt-4 text-xl font-semibold text-white">
        Let&apos;s explore your terminal! (Continued)
      </h3>
      <p className="text-white">
        Nice, you&apos;ve made a folder. Let&apos;s run the ls command to see if it shows up now.
      </p>
      <div className="mt-4 bg-black p-4 text-white" style={{ fontFamily: 'Arial' }}>
        <p>
          undefined@ctfguide:~$ <span className="text-yellow-400">ls</span>
        </p>
      </div>

      <p className="mt-4 text-white">Let&apos;s navigate into that folder now!</p>
      <div className="mt-2 bg-black p-4 text-white" style={{ fontFamily: 'Arial' }}>
        <p>
          undefined@ctfguide:~$ <span className="text-yellow-400">cd chapter1</span>
        </p>
      </div>

      <p className="mt-4 text-white">
        Cool, we&apos;re now in the{' '}
        <span className="rounded-lg bg-black px-2 text-sm text-white">/chapter1</span> folder.
        Let&apos;s create a file now!
      </p>

      <h3 className="mt-4 text-xl font-semibold text-white">Creating files</h3>

      <p className="mt-1 text-white">
        To create a file, we use the{' '}
        <span className="rounded-lg bg-black px-2 text-sm text-white">touch</span> command. But this
        command will only create a blank file with the name that you supply in the parameter.
      </p>

      <p className="mt-4 text-white">
        However, lets say you want to make a text file. How would you go about doing so? Well,
        lucky for you there&apos;s a pretty handy tool called{' '}
        <span className="text-purple-500">Nano</span>.
      </p>

      <div className="mt-4 flex rounded-lg bg-neutral-900 px-4 py-4">
        <div className="rounded-full bg-white px-3 py-3">
          <img
            width={100}
            alt="GNU Nano logo"
            src="https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/Gnu-nano.svg/1200px-Gnu-nano.svg.png"
          />
        </div>
        <div className="ml-4 mt-1">
          <h4 className="text-2xl text-purple-500">GNU Nano</h4>
          <p className="text-white">
            GNU nano is a text editor for Unix-like operating systems, such as Linux. It is designed
            to be easy to use and user-friendly, especially for beginners.
          </p>
        </div>
      </div>

      <p className="mt-4 text-white">Lets create a text file called NanoFun.txt</p>
      <div className="mt-2 bg-black p-4 text-white" style={{ fontFamily: 'Arial' }}>
        <p>
          undefined@ctfguide:~$ <span className="text-yellow-400">nano NanoFun.txt</span>
        </p>
      </div>

      <p className="mt-4 text-white">
        This should replace your window with the Nano editor. Your friend, Ray, asks you to write
        his journal entry for him as he broke his arms.
      </p>

      <div className="mt-2 bg-black pb-10 text-white" style={{ fontFamily: 'Arial' }}>
        <p className="grid grid-cols-3 bg-white text-black">
          <span className="col-span-1 px-2">GNU nano 5.4</span>
          <span className="ml-20 text-center">New Buffer</span>
        </p>

        <span className="text-yellow-400">
          I love Linux so much that I replaced my mom&apos;s operating system with it. She is now
          very mad at me. :(
        </span>
      </div>

      <p className="mt-4 text-white">
        To save the file, press{' '}
        <span className="rounded-lg bg-black px-2 text-sm text-white">Ctrl + X</span> and then
        press <span className="rounded-lg bg-black px-2 text-sm text-white">Y</span> to confirm the
        save.
      </p>

      <p className="mt-4 pb-20 text-white">
        You can view a the file by running the command{' '}
        <span className="rounded-lg bg-black px-2 text-sm text-white">cat /NanoFun.txt</span>.
      </p>
    </div>
  );
}

export function LinuxLabSlideThree() {
  return (
    <div style={{ backgroundColor: '#212121' }} className="h-100 resize-x px-4 py-4">
      <h2 className="mx-auto mt-20 text-center text-6xl font-semibold text-white">Nice work!</h2>
      <p className="mx-auto mt-4 text-center text-xl font-semibold text-white">
        You&apos;ve finished this lesson.
      </p>
      <CheckCircleIcon className="mx-auto mt-6 h-36 text-green-500" aria-hidden="true" />
    </div>
  );
}
