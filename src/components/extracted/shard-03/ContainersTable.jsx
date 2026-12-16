import Link from 'next/link';
import { formatUtcDateTime } from '@/utils/formatters';

/** Tabular display of deployed challenge containers and row action buttons. */
export default function ContainersTable({
  containers,
  challengeIdToName,
  challengeIdToSlug,
  rebootingId,
  onConfigure,
  onReboot,
  onRequestDelete,
}) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-neutral-800">
        <thead>
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
              Subdomain
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
              Port
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
              Container Name
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
              Image Name
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
              Challenge
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
              Created At
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
              Options
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-800">
          {containers.map((container) => (
            <tr
              key={container.id || container.containerId || container.subdomain}
              className="hover:bg-neutral-800/30 transition-colors"
            >
              <td className="px-4 py-4 whitespace-nowrap text-sm">
                <a
                  href={`https://${container.subdomain}.ctfgui.de`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 hover:underline hover:text-blue-500 inline-flex items-center gap-1"
                  title={`Open ${container.subdomain}.ctfgui.de`}
                >
                  <i className="fa fa-globe" aria-hidden="true" />
                  {container.subdomain}
                </a>
              </td>
              <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-300">
                {container.port}
              </td>
              <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-300">
                <button
                  type="button"
                  onClick={() => onConfigure(container)}
                  className="text-left hover:text-white hover:underline"
                >
                  {container.containerName || '-'}
                </button>
              </td>
              <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-300">
                {container.imageName || '-'}
              </td>
              <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-300">
                {challengeIdToName[container.challengeId] ? (
                  <Link
                    href={`/challenges/${challengeIdToSlug[container.challengeId]}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:underline hover:text-blue-500 inline-flex items-center gap-1"
                    title={`Open challenge: ${challengeIdToName[container.challengeId]}`}
                  >
                    {challengeIdToName[container.challengeId]}
                  </Link>
                ) : (
                  container.challengeId || '-'
                )}
              </td>
              <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-300">
                {formatUtcDateTime(container.createdAt, '-')}
              </td>
              <td className="flex gap-1 px-4 py-4 whitespace-nowrap text-sm">
                <button
                  type="button"
                  className="px-3 py-1 bg-green-800 text-green-200 rounded hover:bg-green-700 hover:text-white flex items-center gap-2 w-full justify-center disabled:opacity-50"
                  disabled={rebootingId === container.containerId}
                  onClick={() => onReboot(container.containerId)}
                  title="Reboot Container"
                >
                  <i className="fa fa-sync" aria-hidden="true" />
                  Reboot
                </button>
                <button
                  type="button"
                  className="px-3 py-1 bg-red-800 text-red-200 rounded hover:bg-red-700 hover:text-white flex items-center gap-2 w-full justify-center"
                  onClick={() => onRequestDelete(container)}
                  title="Delete Container"
                >
                  <i className="fa fa-trash" aria-hidden="true" />
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
