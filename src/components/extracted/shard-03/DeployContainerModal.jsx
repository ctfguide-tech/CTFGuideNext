import { useState, useRef } from 'react';
import { Dialog } from '@headlessui/react';
import { XCircleIcon, ServerIcon } from '@heroicons/react/24/outline';
import DeployLogPanel from './DeployLogPanel';
import { generateCoolName, readLogStream } from './computeHelpers';

/** Modal dialog for configuring and running test or production container deployments. */
export default function DeployContainerModal({
  open,
  onClose,
  formData,
  setFormData,
  selectedImageId,
  challengeList,
  error,
  hasDeployedThisSession,
  setHasDeployedThisSession,
  getUserId,
  getDocketHeaders,
}) {
  const [challengeId, setChallengeId] = useState('');
  const [buildLogs, setBuildLogs] = useState([]);
  const [isTestingDeploy, setIsTestingDeploy] = useState(false);
  const [isDeploying, setIsDeploying] = useState(false);
  const logSeqRef = useRef(0);

  const appendLogs = (lines) => {
    setBuildLogs((prev) => [
      ...prev,
      ...lines.map((text) => {
        logSeqRef.current += 1;
        return { id: `log-${logSeqRef.current}`, text };
      }),
    ]);
  };

  const runDeployRequest = async (endpoint, isTest) => {
    if (isTestingDeploy || isDeploying) return;
    if (isTest) {
      setIsTestingDeploy(true);
    } else {
      setIsDeploying(true);
      setHasDeployedThisSession(true);
    }
    setBuildLogs([]);

    try {
      const imageName = formData.image || 'ubuntu:latest';
      const port = formData.ports && formData.ports.length > 0 ? formData.ports[0] : '3010';
      const containerName = formData.containerName || generateCoolName();
      const creatorId = getUserId();
      const headers = await getDocketHeaders({ 'Content-Type': 'application/json' });

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_DOCKET_URL}/api/challenge-containers/${endpoint}`,
        {
          method: 'POST',
          headers,
          body: JSON.stringify({
            imageName,
            port,
            env: formData.env || {},
            command: formData.command || [],
            creatorId,
            challengeId,
            containerName,
          }),
        }
      );

      if (!response.ok) {
        const errText = await response.text().catch(() => '');
        throw new Error(errText || `Deployment failed (HTTP ${response.status})`);
      }

      await readLogStream(response, appendLogs);
    } catch (err) {
      logSeqRef.current += 1;
      setBuildLogs([{ id: `log-${logSeqRef.current}`, text: `Error: ${err.message}` }]);
    } finally {
      setIsTestingDeploy(false);
      setIsDeploying(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} className="relative z-50">
      <div className="fixed inset-0 bg-black bg-opacity-60" aria-hidden="true" />
      <div className="fixed inset-0 z-10 flex items-center justify-center p-4 overflow-y-auto">
        <Dialog.Panel className="bg-neutral-900 rounded-lg shadow-xl px-8 pb-4 w-full max-w-7xl relative grid grid-cols-6 items-center">
          <div className="col-span-3">
            <button
              type="button"
              aria-label="Close deploy container dialog"
              className="absolute top-3 right-3 text-gray-400 hover:text-red-400"
              onClick={onClose}
            >
              <XCircleIcon className="w-6 h-6" aria-hidden="true" />
            </button>
            <Dialog.Title className="text-2xl font-bold text-white mb-4 flex items-center pb-2 pt-4">
              <ServerIcon className="w-6 h-6 mr-2 text-blue-500" aria-hidden="true" />
              Deploy Container
            </Dialog.Title>
            <div>
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-1">
                  <label htmlFor="deploy-container-name" className="text-gray-300 text-sm">
                    Container Name
                  </label>
                  <button
                    type="button"
                    aria-label="Generate random container name"
                    className="hover:text-blue-500 text-white rounded text-xs transition-colors"
                    onClick={() => setFormData((f) => ({ ...f, name: generateCoolName() }))}
                    title="Generate random name"
                  >
                    <i className="fa fa-sync" aria-hidden="true" />
                  </button>
                </div>
                <input
                  id="deploy-container-name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={(e) => setFormData((f) => ({ ...f, name: e.target.value }))}
                  className="w-full px-3 py-2 bg-neutral-800 border border-neutral-700 text-white focus:outline-none focus:border-blue-500 rounded-none"
                  required
                />
              </div>

              <div className="mb-4">
                <label htmlFor="deploy-container-image" className="block text-gray-300 text-sm mb-1">
                  Image
                </label>
                <input
                  id="deploy-container-image"
                  type="text"
                  name="image"
                  value={formData.image}
                  onChange={(e) => setFormData((f) => ({ ...f, image: e.target.value }))}
                  className="w-full px-3 py-2 bg-neutral-800 border border-neutral-700 text-white focus:outline-none focus:border-blue-500 rounded-none"
                  disabled
                  readOnly={Boolean(selectedImageId)}
                />
              </div>

              <div className="mb-4">
                <label htmlFor="deploy-challenge-select" className="block text-gray-300 text-sm mb-1">
                  Bind to Challenge (Optional)
                </label>
                <select
                  id="deploy-challenge-select"
                  value={challengeId}
                  onChange={(e) => setChallengeId(e.target.value)}
                  className="w-full px-3 py-2 bg-neutral-800 border border-neutral-700 text-white focus:outline-none focus:border-blue-500 rounded-none"
                >
                  <option value="">Select a challenge...</option>
                  {challengeList && challengeList.length > 0 ? (
                    challengeList.map((chal) => (
                      <option
                        key={chal.id || chal._id || chal.slug}
                        value={chal.id || chal._id || chal.slug}
                      >
                        {chal.title || chal.name || chal.slug}
                      </option>
                    ))
                  ) : (
                    <option disabled value="">
                      No challenges found
                    </option>
                  )}
                </select>
              </div>

              {error && <div className="text-red-400 mb-3">{error}</div>}
              <div className="flex flex-col sm:flex-row gap-4 mt-4">
                <button
                  type="button"
                  disabled={isTestingDeploy || isDeploying}
                  className="flex-1 py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-none shadow-md transition-colors disabled:opacity-50"
                  onClick={() => runDeployRequest('test-deploy', true)}
                >
                  {isTestingDeploy ? 'Testing...' : 'Test Deployment'}
                </button>
                <button
                  type="button"
                  className={`flex-1 py-2 px-4 bg-green-700 text-white font-semibold rounded-none shadow-md transition-colors ${
                    hasDeployedThisSession
                      ? 'bg-green-900 cursor-not-allowed'
                      : 'hover:bg-green-800'
                  } flex items-center justify-center gap-2`}
                  onClick={() => runDeployRequest('deploy', false)}
                  disabled={isDeploying || isTestingDeploy || hasDeployedThisSession}
                >
                  {isDeploying && (
                    <svg
                      className="animate-spin h-5 w-5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                      />
                    </svg>
                  )}
                  {isDeploying ? (
                    'Deploying...'
                  ) : hasDeployedThisSession ? (
                    <i className="fas fa-check" aria-hidden="true" />
                  ) : (
                    'Deploy Container'
                  )}
                </button>
              </div>
            </div>
          </div>

          <DeployLogPanel buildLogs={buildLogs} isTestingDeploy={isTestingDeploy} />
        </Dialog.Panel>
      </div>
    </Dialog>
  );
}
