import React from 'react';
import { formatUtcDateTime } from '@/utils/formatters';

function ContainerField({ id, label, value, multiline = false }) {
  const inputClassName =
    'w-full px-3 py-2 bg-neutral-800 border border-neutral-700 text-white rounded';

  return (
    <div>
      <label htmlFor={id} className="block text-gray-400 text-sm mb-1">
        {label}
      </label>
      {multiline ? (
        <textarea id={id} className={inputClassName} value={value} readOnly disabled rows={3} />
      ) : (
        <input id={id} type="text" className={inputClassName} value={value} readOnly disabled />
      )}
    </div>
  );
}

export default function ConfigureContainerModal({ open, onClose, container }) {
  if (!open || !container) return null;

  const formattedCreatedAt = formatUtcDateTime(container.createdAt);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80">
      <div className="bg-neutral-900 border-t-4 border-blue-500 shadow-lg w-full max-w-3xl mx-4 p-8 relative flex flex-col max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          className="absolute top-4 right-4 text-gray-400 hover:text-white text-2xl"
          onClick={onClose}
          aria-label="Close"
        >
          &times;
        </button>

        <h2 className="text-2xl font-bold text-white mb-6">Configure Container</h2>
        <div className="bg-yellow-900/70 border border-yellow-600 text-yellow-200 rounded p-3 mb-6 flex items-center gap-3">
          <i className="fa fa-exclamation-triangle text-yellow-400 text-xl" aria-hidden="true" />
          <span className="font-semibold">
            Editing container configurations is not available yet. Please DM support for changes.
          </span>
        </div>
        <div className="space-y-4">
          <ContainerField
            id="container-subdomain"
            label="Subdomain"
            value={container.subdomain || ''}
          />
          <ContainerField
            id="container-name"
            label="Container Name"
            value={container.containerName || ''}
          />
          <ContainerField
            id="container-image-name"
            label="Image Name"
            value={container.imageName || ''}
          />
          <ContainerField
            id="container-port"
            label="Port"
            value={container.port || ''}
          />
          <ContainerField
            id="container-env"
            label="Environment Variables"
            value={container.env ? JSON.stringify(container.env, null, 2) : ''}
            multiline
          />
          <ContainerField
            id="container-command"
            label="Command"
            value={container.command || ''}
          />
          <ContainerField
            id="container-created-at"
            label="Created At"
            value={formattedCreatedAt}
          />
        </div>
      </div>
    </div>
  );
}
