import { formatUtcDateTime } from '@/utils/formatters';
import { getAnnouncementKey } from '@/components/extracted/shard-12/announcementUtils';

const EDITOR_TEXTAREA_STYLE = {
  width: '100%',
  padding: '10px',
  margin: '10px 0',
  border: '1px solid white',
  borderRadius: '5px',
  backgroundColor: '#333',
  color: '#fff',
  resize: 'none',
  fontSize: '16px',
};

const EDITOR_BUTTON_STYLE = {
  backgroundColor: '#333',
  color: '#fff',
  border: 'none',
  padding: '10px 20px',
  textAlign: 'center',
  textDecoration: 'none',
  display: 'inline-block',
  fontSize: '16px',
  margin: '4px 2px',
  cursor: 'pointer',
};

export function StudentAnnouncementsView({ announcements }) {
  return (
    <div className="col-span-6 rounded-lg border-l border-neutral-800 bg-neutral-800/50 px-4 py-3">
      <div className="flex items-center">
        <h1 className="text-xl text-white font-semibold">Announcements</h1>
      </div>
      <ul
        style={{
          color: 'white',
          padding: '0',
          margin: '0',
          height: '350px',
          overflowY: 'auto',
        }}
      >
        {announcements
          .slice()
          .reverse()
          .map((announcementObj) => (
            <li
              key={getAnnouncementKey(announcementObj)}
              className="mb-4 rounded-lg bg-neutral-900 p-3 hover:bg-neutral-900/50"
              style={{ marginLeft: '10px', marginTop: '10px' }}
            >
              <span className="text-white" style={{ fontSize: '13px' }}>
                {announcementObj.author}{' '}
                {formatUtcDateTime(announcementObj.createdAt)}
                <br />
                <span style={{ whiteSpace: 'pre-wrap' }}>
                  {announcementObj.message}
                </span>
              </span>
            </li>
          ))}
      </ul>
    </div>
  );
}

export function NewAnnouncementForm({
  announcement,
  onAnnouncementChange,
  loading,
  onSubmit,
  onCancel,
}) {
  return (
    <div style={{ paddingBottom: '15px' }}>
      <label
        htmlFor="new-announcement-message"
        className="block text-sm font-medium text-neutral-300 mt-2"
      >
        Announcement Message
      </label>
      <textarea
        id="new-announcement-message"
        value={announcement}
        onChange={(e) => onAnnouncementChange(e.target.value)}
        rows={Math.max(Math.ceil(announcement.length / 70), 6)}
        cols={50}
        className="my-2 w-full rounded-lg border border-neutral-800/50 bg-neutral-800 p-2 text-white"
      />
      <button
        type="button"
        disabled={loading}
        onClick={onSubmit}
        className="mr-2 rounded-lg bg-blue-600 px-2 py-1 text-white hover:bg-blue-600/50"
      >
        {loading ? (
          <span>
            Posting{' '}
            <i
              className="fas fa-spinner fa-pulse"
              style={{ color: 'white', fontSize: '15px' }}
              aria-hidden="true"
            />
          </span>
        ) : (
          'Post'
        )}
      </button>
      <button
        type="button"
        onClick={onCancel}
        className="mr-2 rounded-lg bg-blue-600 px-2 py-1 text-white hover:bg-blue-600/50"
      >
        Cancel
      </button>
    </div>
  );
}

export function TeacherAnnouncementItem({
  announcementObj,
  itemKey,
  isEditing,
  isConfirmingDelete,
  draftMessage,
  onDraftChange,
  loading,
  onStartEdit,
  onSaveEdit,
  onCancelEdit,
  onRequestDelete,
  onConfirmDelete,
  onCancelDelete,
}) {
  if (isEditing) {
    const editInputId = `edit-announcement-${itemKey}`;
    return (
      <li>
        <label htmlFor={editInputId} className="sr-only">
          Edit announcement
        </label>
        <textarea
          id={editInputId}
          value={draftMessage}
          onChange={(e) => onDraftChange(e.target.value)}
          rows={Math.max(Math.ceil(draftMessage.length / 70), 6)}
          cols={50}
          style={EDITOR_TEXTAREA_STYLE}
        />
        <button
          type="button"
          className="rounded-lg"
          disabled={loading}
          onClick={onSaveEdit}
          style={EDITOR_BUTTON_STYLE}
        >
          {loading ? (
            <span>
              Updating{' '}
              <i
                className="fas fa-spinner fa-pulse"
                style={{ color: 'white', fontSize: '15px' }}
                aria-hidden="true"
              />
            </span>
          ) : (
            'Update'
          )}
        </button>
        <button
          type="button"
          className="rounded-lg"
          onClick={onCancelEdit}
          style={EDITOR_BUTTON_STYLE}
        >
          Cancel
        </button>
      </li>
    );
  }

  return (
    <li className="relative mb-4 list-none rounded-lg border border-neutral-900/50 bg-neutral-800 px-4 py-2 hover:border-blue-500">
      <button
        type="button"
        onClick={onStartEdit}
        className="w-full text-left cursor-pointer"
      >
        <span className="text-white" style={{ fontSize: '15px' }}>
          {announcementObj.author} {formatUtcDateTime(announcementObj.createdAt)}
        </span>
        <p className="mt-1 mb-4 whitespace-pre-wrap text-sm text-white">
          {announcementObj.message}
        </p>
      </button>

      {!isConfirmingDelete ? (
        <button
          type="button"
          onClick={onRequestDelete}
          disabled={loading}
          className="absolute bottom-0 right-0 mb-1 mr-2 cursor-pointer rounded-lg bg-neutral-800 px-2 text-sm text-white hover:bg-neutral-800/50"
        >
          <i className="fa fa-trash mr-1 text-red-500" aria-hidden="true" />
          Delete
        </button>
      ) : (
        <span className="absolute bottom-0 right-0 mb-1 mr-2 rounded-lg bg-neutral-800 px-2 text-sm text-white">
          <button
            type="button"
            className="rounded-lg bg-blue-700 text-white hover:bg-blue-800"
            style={{
              padding: '5px 10px',
              margin: '0px 5px',
              fontSize: '10px',
              borderRadius: '5px',
            }}
            onClick={onConfirmDelete}
          >
            {loading ? (
              <i
                className="fas fa-spinner fa-pulse"
                style={{ color: 'white', fontSize: '15px' }}
                aria-hidden="true"
              />
            ) : (
              'Confirm'
            )}
          </button>
          <button
            type="button"
            onClick={onCancelDelete}
            className="rounded-lg bg-red-700 text-white hover:bg-red-800"
            style={{
              padding: '5px 10px',
              fontSize: '10px',
              borderRadius: '5px',
            }}
          >
            Cancel
          </button>
        </span>
      )}
    </li>
  );
}
