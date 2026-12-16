import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCheckCircle,
  faExclamationTriangle,
  faGlobe,
  faQuestionCircle,
  faServer,
} from '@fortawesome/free-solid-svg-icons';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Footer } from '@/components/Footer';
import {
  ConfirmActionDialog,
  EnvironmentInfoDialog,
} from '@/components/shared/ChallengeDialogs';
import {
  ChallengeFileDropzone,
  SavedChangesToast,
} from '@/components/shared/ChallengeFormParts';

export function ChallengeSolutionCard({ title, solution, onSolutionChange }) {
  return (
    <div className="mt-5 rounded-sm bg-neutral-800/40 shadow-lg">
      <h3 className="mt-6 flex items-center bg-green-700 px-4 py-4 text-xl font-medium leading-6 text-white">
        <FontAwesomeIcon icon={faCheckCircle} className="mr-2 text-sm w-4 h-4" />
        {title}
      </h3>
      <div className="px-5 py-5">
        <label
          htmlFor="solution"
          className="block text-sm font-medium text-neutral-300 mb-1"
        >
          Solution
        </label>
        <textarea
          value={solution}
          onChange={(e) => onSolutionChange(e.target.value)}
          id="solution"
          placeholder="Not having a solution, is a different kinda evil."
          className="mt-1 w-full rounded-lg border-neutral-800 bg-neutral-900 text-white shadow-lg"
        />
      </div>
    </div>
  );
}

function HostedWebComingSoonCard() {
  return (
    <div className="rounded-sm bg-neutral-800/40 shadow-lg hidden">
      <h3 className="flex items-center bg-blue-800 px-4 py-4 text-xl font-medium leading-6 text-white">
        <FontAwesomeIcon icon={faGlobe} className="mr-2 text-sm w-4 h-4" />
        Hosted Web Challenges
      </h3>

      <div className="text-left px-4 mt-4 relative">
        <h1 className="text-white text-lg">
          Hosted web challenges allow you to host CTFs related to web exploitation.
          Upload a zip file containing your website, and we will host it 24/7 for you.
        </h1>

        <div className="blur-xl">
          <div className="mt-4 flex h-32 w-full appearance-none justify-center rounded-md border-2 border-dashed border-neutral-600 bg-neutral-800 px-4">
            <span className="flex items-center space-x-2">
              <span className="font-medium text-gray-300">
                Drop files to Attach, or
                <span className="ml-1 text-blue-600 underline">browse</span>
              </span>
            </span>
          </div>

          <label htmlFor="hostedWebDeploymentConfig" className="sr-only">
            Hosted web deployment configuration
          </label>
          <textarea
            id="hostedWebDeploymentConfig"
            className="mt-10 w-full h-40 border-none bg-black text-white"
          />

          <button
            type="button"
            className="mt-10 bg-blue-800 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
          >
            Test Deployment
          </button>
        </div>

        <div className="absolute inset-0 flex items-center justify-center mt-10">
          <div className="flex flex-col items-center justify-center">
            <FontAwesomeIcon
              icon={faExclamationTriangle}
              className="text-yellow-500 mr-2 text-sm w-10 h-10"
            />
            <h1 className="text-white text-2xl font-bold mt-2">
              This feature isn&apos;t ready just yet.
            </h1>
            <p className="text-white text-lg">
              We may still be able to host your challenge. Reach out to us on our Discord.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ChallengeContainerSection({
  newConfig,
  onConfigChange,
  onOpenModal,
  selectedFile,
  uploadedFiles,
  onFileChange,
  onFileDelete,
  onDrop,
  onDragOver,
  isRoot,
  onRootChange,
}) {
  return (
    <div className="grid grid-cols-1 mt-5 gap-x-1">
      <div className="rounded-sm bg-neutral-800/40 shadow-lg">
        <h3 className="flex items-center bg-blue-800 px-4 py-4 text-xl font-medium leading-6 text-white">
          <FontAwesomeIcon icon={faServer} className="mr-2 text-sm w-4 h-4" />
          Environment Container Configuration
          <button
            type="button"
            onClick={onOpenModal}
            className="ml-auto bg-white hover:bg-neutral-200 text-blue-600 px-2 py-1.5 rounded-sm flex items-center"
          >
            <FontAwesomeIcon icon={faQuestionCircle} className="mr-2 text-sm w-6 h-6" />
            What is this?
          </button>
        </h3>

        <div className="grid w-full grid-cols-1 gap-x-8 px-5 py-5">
          <div className="text-lg">
            <label htmlFor="containerConfig" className="block font-medium text-white">
              Add your own configurations
            </label>
            <textarea
              id="containerConfig"
              value={newConfig}
              onChange={(e) => onConfigChange(e.target.value)}
              className="mt-4 w-full border-none bg-black text-white"
            />
          </div>
        </div>

        <div className="px-4">
          <div className="bg-neutral-850 mt-2 rounded-lg border border-neutral-500 px-4 py-2 text-white">
            <b>✨ What is this?</b>
            <p>
              When we spin up your container, we will run the commands in this
              configuration file. If you are modifying a fork, you should assume
              their configuration file will be run first, then yours is run
              afterwards.
            </p>
          </div>
        </div>

        <div className="px-5 py-4 mt-2">
          <h4 className="text-lg font-medium text-white">
            Import files from your computer
          </h4>

          <div onDrop={onDrop} onDragOver={onDragOver}>
            <ChallengeFileDropzone
              inputId="fileInput"
              selectedFile={selectedFile}
              onChange={onFileChange}
              widthClass="w-full"
            />
          </div>

          <div className="mt-4">
            {uploadedFiles.map((file, index) => (
              <div
                key={file.name}
                className="flex items-center justify-between p-2 border-b border-neutral-600"
              >
                <span className="text-white">{file.name}</span>
                <button
                  type="button"
                  onClick={() => onFileDelete(index)}
                  className="text-red-500 hover:text-red-700"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>

          <div className="bg-neutral-850 mb-10 mt-10 rounded-lg border border-neutral-500 px-4 py-2 text-white">
            <b>🗒️ A note about file uploads</b>
            <p>Please assume that files are placed in the home directory.</p>
          </div>

          <div className="mb-4">
            <input
              id="root"
              type="checkbox"
              checked={isRoot}
              onChange={(e) => onRootChange(e.target.checked)}
            />
            <label htmlFor="root" className="ml-2">
              Make user login have root access. By default, we suggest giving users root.
            </label>
          </div>
        </div>
      </div>

      <HostedWebComingSoonCard />
    </div>
  );
}

export function ChallengeFormOverlays({
  isModalOpen,
  onCloseModal,
  isConfirmModalOpen,
  onCloseConfirmModal,
  onConfirmSubmit,
}) {
  return (
    <>
      <SavedChangesToast />
      <ToastContainer
        position="bottom-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="dark"
      />
      <Footer />

      <EnvironmentInfoDialog open={isModalOpen} onClose={onCloseModal} />

      <ConfirmActionDialog
        open={isConfirmModalOpen}
        onClose={onCloseConfirmModal}
        title="Confirm Submission"
        message="Are you sure you want to save and submit this challenge for review?"
        confirmLabel="Yes, Submit"
        cancelLabel="Cancel"
        onConfirm={onConfirmSubmit}
        tone="accent"
      />
    </>
  );
}
