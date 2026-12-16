import Head from 'next/head';
import { StandardNav } from '@/components/StandardNav';
import { Footer } from '@/components/Footer';

export default function ComingSoon() {
  return (
    <>
      <Head>
        <title>Coming Soon - CTFGuide</title>
      </Head>
      <StandardNav />
      <div className="min-h-screen">
        <div className="mx-auto mt-10 max-w-6xl">
          <h1 className="text-white text-3xl">Pennsylvania State University</h1>
          <div className="px-4 py-4 mt-4 bg-neutral-800 rounded-lg">
            <div>
              <div className="sm:flex sm:items-center">
                <div className="sm:flex-auto">
                  <h2 className="text-white text-2xl" contentEditable suppressContentEditableWarning>
                    Lab Name
                  </h2>
                  <p className="text-white" contentEditable suppressContentEditableWarning>
                    Lab Description
                  </p>

                  <label htmlFor="lab-preview-file" className="sr-only">
                    Upload lab file
                  </label>
                  <input id="lab-preview-file" type="file" className="text-white mt-4" />

                  <button type="button" className="px-2 py-1 bg-blue-600 text-white">
                    Start Lab Preview
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
}
