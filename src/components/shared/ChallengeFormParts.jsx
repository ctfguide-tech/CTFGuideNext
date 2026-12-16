import { Fragment } from 'react';
import Link from 'next/link';
import { Listbox, Transition } from '@headlessui/react';
import { ChevronUpDownIcon, CheckIcon } from '@heroicons/react/20/solid';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronDown, faChevronUp, faEye } from '@fortawesome/free-solid-svg-icons';
import { MarkdownViewer } from '@/components/MarkdownViewer';

export function ChallengeBreadcrumb({ homeHref = '/dashboard', pages, className = 'mx-auto mt-10 flex max-w-7xl text-center' }) {
  return (
    <nav className={className} aria-label="Breadcrumb">
      <ol className="flex items-center space-x-4">
        <li>
          <Link href={homeHref} aria-label="Home" className="text-white hover:text-gray-200">
            <i className="fas fa-home" aria-hidden="true" />
            <span className="sr-only">Home</span>
          </Link>
        </li>
        {pages.map((page) => (
          <li key={page.name}>
            <div className="flex items-center">
              <svg
                className="h-5 w-5 flex-shrink-0 text-gray-200"
                fill="currentColor"
                viewBox="0 0 20 20"
                aria-hidden="true"
              >
                <path d="M5.555 17.776l8-16 .894.448-8 16-.894-.448z" />
              </svg>
              {page.click ? (
                <button
                  type="button"
                  onClick={page.click}
                  className="ml-4 text-sm font-medium text-gray-100 hover:text-gray-200 cursor-pointer"
                >
                  {page.name}
                </button>
              ) : (
                <Link
                  href={page.href || '#'}
                  className="ml-4 text-sm font-medium text-gray-100 hover:text-gray-200"
                  aria-current={page.current ? 'page' : undefined}
                >
                  {page.name}
                </Link>
              )}
            </div>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function ChallengeCategoryListbox({
  id = 'challenge-category',
  label = 'Category',
  category,
  setCategory,
  items,
  getCategoryIcon,
}) {
  const selectedItem = items.find((item) => item.value === category) || items[0];

  return (
    <Listbox value={category} onChange={setCategory}>
      {({ open }) => (
        <div className="relative mt-1">
          <Listbox.Label className="sr-only">{label}</Listbox.Label>
          <Listbox.Button
            style={{ backgroundColor: '#212121' }}
            id={id}
            aria-label={label}
            className="py-2 px-2 border border-neutral-700 block w-full rounded text-base leading-6 text-white focus:outline-none sm:text-sm sm:leading-5"
          >
            <span className="flex items-center">
              <i className={`${getCategoryIcon(category)} fa-fw`} aria-hidden="true" />
              <span className="ml-3 block truncate">{selectedItem ? selectedItem.name : category}</span>
            </span>
            <span className="pointer-events-none absolute inset-y-0 right-0 ml-3 flex items-center pr-2">
              <ChevronUpDownIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
            </span>
          </Listbox.Button>
          <Transition
            show={open}
            as={Fragment}
            leave="transition ease-in duration-100"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <Listbox.Options className="absolute z-10 mt-1 max-h-56 w-full overflow-auto rounded-md bg-neutral-800 py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
              {items.map((item) => (
                <Listbox.Option
                  key={item.value}
                  className={({ active }) =>
                    `relative cursor-default select-none py-2 pl-3 pr-9 ${
                      active ? 'bg-blue-600 text-white' : 'text-white'
                    }`
                  }
                  value={item.value}
                >
                  {({ selected, active }) => (
                    <>
                      <div className="flex items-center">
                        <i className={`${getCategoryIcon(item.value)} fa-fw`} aria-hidden="true" />
                        <span
                          className={`ml-3 block truncate ${
                            selected ? 'font-semibold' : 'font-normal'
                          }`}
                        >
                          {item.name}
                        </span>
                      </div>
                      {selected ? (
                        <span
                          className={`absolute inset-y-0 right-0 flex items-center pr-4 ${
                            active ? 'text-white' : 'text-blue-600'
                          }`}
                        >
                          <CheckIcon className="h-5 w-5" aria-hidden="true" />
                        </span>
                      ) : null}
                    </>
                  )}
                </Listbox.Option>
              ))}
            </Listbox.Options>
          </Transition>
        </div>
      )}
    </Listbox>
  );
}

export function ChallengeFileDropzone({
  inputId = 'file-upload-input',
  selectedFile,
  onChange,
  widthClass = 'w-full',
}) {
  return (
    <label
      htmlFor={inputId}
      className={`mt-4 flex h-32 ${widthClass} cursor-pointer appearance-none justify-center rounded-md border-2 border-dashed border-neutral-600 bg-neutral-800 px-4 transition hover:border-neutral-500 focus:outline-none`}
    >
      <span className="flex items-center space-x-2">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-6 w-6 text-gray-300"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
          />
        </svg>
        <span className="font-medium text-gray-300">
          Drop files to Attach, or <span className="ml-1 text-blue-600 underline">browse</span>
          <br />
          {selectedFile ? (
            <>
              Selected File: <span style={{ color: 'lightgreen' }}>{selectedFile.name}</span>
            </>
          ) : (
            'No file selected'
          )}
        </span>
      </span>
      <input
        id={inputId}
        onChange={onChange}
        type="file"
        name="file_upload"
        className="hidden"
      />
    </label>
  );
}

export function ExistingFilesPanel({
  existingFiles,
  onToggleFile,
  onDownloadFile,
  selectedFile,
  onFileChange,
  inputId = 'challenge-existing-upload',
}) {
  return (
    <div className="px-5 py-1">
      <div className="flex">
        <div
          style={{ padding: '10px', width: '50%', overflowY: 'auto' }}
          className="mt-4 grid grid-cols-2 grid-flow-row h-32 gap-4 appearance-none justify-center rounded-md border-2 border-dashed border-neutral-600 bg-neutral-800 px-4 transition hover:border-neutral-500"
        >
          {existingFiles && existingFiles.length === 0 && (
            <p className="text-white">No files attached</p>
          )}
          {existingFiles &&
            existingFiles.map((file, idx) => {
              const displayName =
                file.name && file.name.length > 24 ? `${file.name.substring(0, 24)}...` : file.name;
              return (
                <div
                  key={file.fileId || file.name}
                  style={{ maxHeight: '35px', fontSize: '13px' }}
                  className="rounded-lg bg-neutral-700 px-4 py-2 mb-2 text-white hover:bg-neutral-500/40 flex items-center"
                >
                  <button
                    type="button"
                    className="cursor-pointer hover:text-white text-left truncate"
                    onClick={() => onToggleFile(idx)}
                  >
                    {displayName}
                  </button>
                  <span className="px-2">
                    {file.using ? (
                      <i
                        style={{ fontSize: '15px' }}
                        title="Included"
                        className="fas fa-check text-green-500"
                        aria-hidden="true"
                      />
                    ) : (
                      <i
                        style={{ fontSize: '15px' }}
                        title="Excluded"
                        className="fas fa-times text-red-500"
                        aria-hidden="true"
                      />
                    )}
                  </span>
                  <button
                    type="button"
                    aria-label={`Download ${file.name || 'file'}`}
                    onClick={() => onDownloadFile(file.fileId, file.name)}
                    className="ml-auto cursor-pointer text-green-500 px-3"
                  >
                    <i style={{ fontSize: '15px' }} className="fas fa-download" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
        </div>

        <ChallengeFileDropzone
          inputId={inputId}
          selectedFile={selectedFile}
          onChange={onFileChange}
          widthClass="w-1/2"
        />
      </div>

      <div className="bg-neutral-850 mb-10 mt-10 rounded-lg border border-neutral-500 px-4 py-2 text-white">
        <b>🗒️ A note about file uploads</b>
        <p>Please assume that files are placed in the home directory.</p>
      </div>
    </div>
  );
}

const DEFAULT_PREVIEW_MD =
  '#### Using the editor\n\nStart writing and this preview will update automatically. Descriptions support Markdown, you can learn more about it [here](https://www.markdownguide.org/).\n\n ##### A note about files and links... \n\nPlease upload files into the terminal, do not reference non-approved links in the challenge description itself.';

export function ChallengePreviewPanel({
  isExpanded,
  toggleExpand,
  contentPreview,
  hints,
  penalty,
  onHintClick,
}) {
  const hintItems = [0, 1, 2];

  return (
    <div
      className={`rounded-sm bg-neutral-800/40 transition-colors ${
        isExpanded ? 'duration-400 col-span-2' : 'duration-400 col-span-4'
      }`}
    >
      <h3 className="flex items-center bg-blue-800 px-4 py-4 text-xl font-medium leading-6 text-white">
        <FontAwesomeIcon icon={faEye} className="mr-2 text-sm w-4 h-4" />
        Challenge Content Preview
        <button
          type="button"
          aria-label={isExpanded ? 'Collapse preview' : 'Expand preview'}
          onClick={toggleExpand}
          className="ml-auto text-white"
        >
          <FontAwesomeIcon icon={isExpanded ? faChevronUp : faChevronDown} />
        </button>
      </h3>
      <div className="px-4">
        <div className="mt-5">
          <h4 className="text-xl font-medium text-white mb-1">Challenge Instructions</h4>
          <hr className="mb-3 border-neutral-700" />
          <div>
            <MarkdownViewer content={contentPreview || DEFAULT_PREVIEW_MD} />
          </div>
        </div>

        <div className="mt-10">
          <h4 className="text-xl font-medium text-white">Hints</h4>
          {hintItems.map((idx) => (
            <button
              key={`preview-hint-${idx + 1}`}
              type="button"
              className="mb-2 w-full text-left hover:cursor-pointer bg-[#212121] px-4 py-2 text-md opacity-75 transition-opacity duration-150 hover:opacity-100"
              onClick={onHintClick}
            >
              <div className="flex place-items-center w-full">
                <span className="text-blue-500 px-2 mr-2 text-xl">Hint {idx + 1}</span>
                <div className="ml-auto">
                  <span className="mt-1 text-sm text-white bg-neutral-700 px-2 py-1 rounded-sm">
                    {penalty[idx]}% penalty
                  </span>
                </div>
              </div>
              <div className="px-2">{hints[idx]}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SavedChangesToast() {
  return (
    <div
      id="saved"
      aria-live="assertive"
      className="pointer-events-none fixed inset-0 flex hidden items-end px-4 py-6 sm:items-start sm:p-6"
    >
      <div className="flex w-full flex-col items-center space-y-4 sm:items-end">
        <div className="pointer-events-auto w-full max-w-sm overflow-hidden rounded-sm border border-gray-700 shadow-lg ring-1 ring-black ring-opacity-5">
          <div className="p-4">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <svg
                  className="h-6 w-6 text-green-400"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <div className="ml-3 w-0 flex-1 pt-0.5">
                <p className="text-sm font-medium text-white">All changes saved</p>
                <p className="mt-1 text-sm text-gray-300">
                  It may take a few minutes for your changes to be visible.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
