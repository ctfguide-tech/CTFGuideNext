import { useState } from 'react';
import Link from 'next/link';
import { FlagIcon, CheckCircleIcon } from '@heroicons/react/20/solid';
import { MarkDone } from '@/components/learn/MarkDone';
import { LabSlideNav, LabTerminalPane } from '@/components/shared/LearnLabShared';

export function LearnCore() {
  const [slide, setSlide] = useState(1);

  return (
    <div className="mx-auto h-full overflow-hidden">
      <div className="my-auto ml-4 flex px-4 py-4 pb-7">
        <h1 className="my-auto mt-3 flex text-xl">
          Cryptography Interactive Lab
          <FlagIcon className="ml-2 mt-1 h-6 text-blue-500" aria-hidden="true" />
        </h1>

        <div className="my-auto ml-auto mt-3 flex">
          <MarkDone sublesson={12} section={1} href="../" />
          <Link
            href="../"
            className="my-auto ml-4 rounded-lg bg-red-600 px-4 py-1 text-white"
          >
            Exit Lab
          </Link>
        </div>
      </div>

      <div className="grid h-screen max-h-screen resize-x grid-cols-2 gap-0 md:grid-cols-2 lg:grid-cols-2">
        {slide === 1 && (
          <div style={{ backgroundColor: '#212121' }} className="h-100 resize-x px-8 py-4">
            <h2 className="text-2xl font-bold text-white">
              Using John the Ripper to Scan a Text File with Fake Insecure Passwords
            </h2>
            <p className="text-blue-500">@pranavramesh</p>

            <h3 className="mt-4 text-xl font-semibold text-white">Introduction</h3>
            <p className="text-white">
              We created a text file containing fake insecure passwords. Now, we will use John the
              Ripper to scan this file and identify any vulnerabilities. John the Ripper is a
              password cracking tool that can be used for testing password strength and identifying
              weak passwords. It uses several methods for cracking passwords including dictionary
              attacks and brute-force attacks.
            </p>
          </div>
        )}

        {slide === 2 && (
          <div
            style={{ backgroundColor: '#212121' }}
            className="h-screen max-h-screen overflow-y-auto px-8 py-4 text-white"
          >
            <h2 className="text-2xl font-bold text-white">
              Using John the Ripper to Scan a Text File with Fake Insecure Passwords
            </h2>
            <p className="text-blue-500">@pranavramesh</p>
            <h3 className="mt-4 text-xl font-semibold text-white">Procedure</h3>
            <ul className="list-disc pl-5 text-white">
              <li>Open the terminal on your computer.</li>
              <li>
                Navigate to the directory where the text file containing the fake insecure
                passwords is located.
              </li>
            </ul>
            <p className="mt-4">Type the following command to open John the Ripper:</p>
            <div className="mt-4 bg-black p-4 text-white" style={{ fontFamily: 'Arial' }}>
              <p>
                undefined@ctfguide:~$ <span className="text-yellow-400">john</span>
              </p>
            </div>
            <p className="mt-4">
              To use John the Ripper to scan the text file, type the following command:
            </p>
            <div className="mt-4 bg-black p-4 text-white" style={{ fontFamily: 'Arial' }}>
              <p>
                undefined@ctfguide:~$ <span className="text-yellow-400">john filename.txt</span>
              </p>
            </div>
            <p className="mt-4">
              Replace &quot;filename.txt&quot; with the name of the text file you want to scan.
            </p>
            <p className="mt-4">
              John the Ripper will start scanning the text file and attempting to crack the
              passwords. This process may take some time depending on the size of the file and the
              complexity of the passwords.
            </p>
            <p className="mt-4">
              Once John the Ripper has finished scanning the file, it will display a list of any
              passwords that it was able to crack.
            </p>
            <p className="mt-4">
              Review the list of cracked passwords to identify any vulnerabilities in the password
              policy or user behavior. Take note of any passwords that were cracked and consider
              ways to improve password security.
            </p>
            <h3 className="mt-4 text-xl font-semibold text-white">Conclusion</h3>
            <p className="pb-20 text-white">
              John the Ripper is a powerful tool for identifying weak passwords and vulnerabilities
              in password policies. By scanning a text file containing fake insecure passwords, we
              were able to use John the Ripper to identify any weaknesses in our password policy.
              This information can be used to improve password security and protect sensitive
              information.
            </p>
          </div>
        )}

        {slide === 3 && (
          <div style={{ backgroundColor: '#212121' }} className="h-100 resize-x px-4 py-4">
            <h2 className="mx-auto mt-20 text-center text-6xl font-semibold text-white">
              Nice work!
            </h2>
            <p className="mx-auto mt-4 text-center text-xl font-semibold text-white">
              You&apos;ve finished this lesson.
            </p>
            <CheckCircleIcon
              className="mx-auto mt-6 h-36 text-green-500"
              aria-hidden="true"
            />
          </div>
        )}

        <LabTerminalPane title="Cryptography Interactive Lab Terminal" />
      </div>

      <LabSlideNav
        hasPrev={slide > 1}
        hasNext={slide < 3}
        onPrev={() => setSlide((prev) => Math.max(1, prev - 1))}
        onNext={() => setSlide((prev) => Math.min(3, prev + 1))}
      />
    </div>
  );
}
