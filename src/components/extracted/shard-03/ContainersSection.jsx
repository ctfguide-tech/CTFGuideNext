import { useState, useMemo } from 'react';
import { toast } from 'react-toastify';
import { ConfirmActionDialog } from '@/components/shared/ChallengeDialogs';
import ContainersTable from './ContainersTable';
import { buildChallengeMaps, filterContainers } from './computeHelpers';

const CONTAINERS_PER_PAGE = 10;

/** Section displaying running containers with search, port filter, pagination, and actions. */
export default function ContainersSection({
  containers,
  challengeList,
  loading,
  error,
  onConfigure,
  onRebootContainer,
  onDeleteContainer,
}) {
  const [containerSearch, setContainerSearch] = useState('');
  const [containerPortFilter, setContainerPortFilter] = useState('');
  const [containerPage, setContainerPage] = useState(1);
  const [rebootingId, setRebootingId] = useState(null);
  const [containerToDelete, setContainerToDelete] = useState(null);

  const { challengeIdToName, challengeIdToSlug } = useMemo(
    () => buildChallengeMaps(challengeList),
    [challengeList]
  );

  const filteredContainers = useMemo(
    () => filterContainers(containers, containerSearch, containerPortFilter),
    [containers, containerSearch, containerPortFilter]
  );

  const totalPages = Math.ceil(filteredContainers.length / CONTAINERS_PER_PAGE);
  const paginatedContainers = filteredContainers.slice(
    (containerPage - 1) * CONTAINERS_PER_PAGE,
    containerPage * CONTAINERS_PER_PAGE
  );

  const handleReboot = async (containerId) => {
    if (rebootingId === containerId) return;
    setRebootingId(containerId);
    try {
      await onRebootContainer(containerId);
      toast.success('Container rebooted successfully!');
    } catch (err) {
      toast.error(err?.message || 'Failed to reboot container');
    } finally {
      setRebootingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!containerToDelete) return;
    const id = containerToDelete.containerId;
    setContainerToDelete(null);
    try {
      await onDeleteContainer(id);
      toast.success('Container deleted successfully!');
    } catch (err) {
      toast.error(err?.message || 'Failed to delete container');
    }
  };

  return (
    <div className="bg-[#161616]/80 backdrop-blur-xl rounded-none border border-[#232323] shadow-2xl p-8 mb-8 transition-colors duration-300 hover:border-[#2a2a2a]">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold text-white flex items-center">
          <i className="fas fa-server mr-3 text-blue-500" aria-hidden="true" />
          Docker Containers
        </h2>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-500 px-4 py-3 rounded-none mb-6">
          <p>{error}</p>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-end md:gap-6 gap-3 mb-8 w-full">
        <div className="flex-1">
          <label htmlFor="container-search" className="block text-xs font-medium text-gray-400 mb-1">
            Search Containers
          </label>
          <input
            id="container-search"
            type="text"
            placeholder="Subdomain, Container Name, Image Name, Challenge ID"
            className="bg-neutral-800 border border-neutral-700 px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 w-full"
            value={containerSearch}
            onChange={(e) => {
              setContainerSearch(e.target.value);
              setContainerPage(1);
            }}
          />
        </div>
        <div className="flex-1">
          <label
            htmlFor="container-port-filter"
            className="block text-xs font-medium text-gray-400 mb-1"
          >
            Filter by Port
          </label>
          <input
            id="container-port-filter"
            type="text"
            placeholder="e.g. 5000"
            className="bg-neutral-800 border border-neutral-700 px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 w-full"
            value={containerPortFilter}
            onChange={(e) => {
              setContainerPortFilter(e.target.value);
              setContainerPage(1);
            }}
          />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500" />
        </div>
      ) : paginatedContainers.length > 0 ? (
        <ContainersTable
          containers={paginatedContainers}
          challengeIdToName={challengeIdToName}
          challengeIdToSlug={challengeIdToSlug}
          rebootingId={rebootingId}
          onConfigure={onConfigure}
          onReboot={handleReboot}
          onRequestDelete={setContainerToDelete}
        />
      ) : (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="bg-blue-500/10 rounded-full p-4 mb-4">
            <i className="fas fa-server text-4xl text-blue-500" aria-hidden="true" />
          </div>
          <h3 className="text-xl font-medium text-white mb-2">No Containers Yet</h3>
          <p className="text-gray-400 max-w-md">
            Create your first Docker container to host your CTF challenges. Containers provide
            isolated environments for your challenges.
          </p>
        </div>
      )}

      <div className="flex justify-between items-center mt-4">
        <div className="text-gray-400 text-xs">
          Showing {filteredContainers.length === 0 ? 0 : (containerPage - 1) * CONTAINERS_PER_PAGE + 1}{' '}
          - {Math.min(containerPage * CONTAINERS_PER_PAGE, filteredContainers.length)} of{' '}
          {filteredContainers.length} containers
        </div>
        <div className="flex gap-2 justify-end items-center">
          <button
            type="button"
            className="px-3 py-1 bg-neutral-800 text-gray-300 rounded disabled:opacity-50"
            onClick={() => setContainerPage((p) => Math.max(1, p - 1))}
            disabled={containerPage === 1}
          >
            Prev
          </button>
          <span className="text-gray-400 text-xs">
            Page {containerPage} of {totalPages || 1}
          </span>
          <button
            type="button"
            className="px-3 py-1 bg-neutral-800 text-gray-300 rounded disabled:opacity-50"
            onClick={() => setContainerPage((p) => Math.min(totalPages, p + 1))}
            disabled={containerPage === totalPages || totalPages === 0}
          >
            Next
          </button>
        </div>
      </div>

      <ConfirmActionDialog
        open={Boolean(containerToDelete)}
        onClose={() => setContainerToDelete(null)}
        title="Delete Container"
        message={`Are you sure you want to delete container "${
          containerToDelete?.containerName || containerToDelete?.subdomain || ''
        }"? This action cannot be undone.`}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        onConfirm={handleConfirmDelete}
        tone="accent"
      />
    </div>
  );
}
