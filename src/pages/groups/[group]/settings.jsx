import Head from 'next/head';
import Link from 'next/link';
import { StandardNav } from '@/components/StandardNav';
import { Footer } from '@/components/Footer';
import StudentSettings from '@/components/groups/StudentSettings';
import Loader from '@/components/Loader';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useClassroomSettings } from '@/components/extracted/shard-04/useClassroomSettings';
import { ClassroomSettingsForm } from '@/components/extracted/shard-04/ClassroomSettingsForm';
import { ClassroomConfirmDialog } from '@/components/extracted/shard-04/ClassroomConfirmDialog';

export default function TeacherSettings() {
  const settings = useClassroomSettings();

  if (settings.isStudent) {
    return <StudentSettings />;
  }

  const isSelectedBlacklisted = Boolean(
    settings.selectedStudent &&
      settings.blackListedStudents.includes(settings.selectedStudent.username)
  );

  return (
    <>
      <Head>
        <title>Classroom Settings - CTFGuide</title>
      </Head>
      <StandardNav />

      <div className="border-b border-neutral-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-14 items-center space-x-4">
            <Link
              href={`/groups/${settings.group}/home`}
              className="text-neutral-400 transition-colors hover:text-white"
            >
              Home
            </Link>
            <Link
              href={`/groups/${settings.group}/view-all-assignments`}
              className="text-neutral-400 transition-colors hover:text-white"
            >
              Assignments
            </Link>
            <Link
              href={`/groups/${settings.group}/gradebook`}
              className="text-neutral-400 transition-colors hover:text-white"
            >
              Gradebook
            </Link>
            <Link
              href={`/groups/${settings.group}/settings`}
              className="text-neutral-400 transition-colors hover:text-white"
            >
              Settings
            </Link>
          </div>
        </div>
      </div>

      <Loader isLoad={settings.loadingAuth} />

      {!settings.loadingAuth && (
        <div id="general">
          <div className="mx-auto flex max-w-6xl">
            <div className="flex-1 xl:overflow-y-auto">
              <div className="max-w-4.5xl mx-auto px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
                <div className="flex">
                  <h1 className="text-3xl font-bold tracking-tight text-white">
                    Classroom Settings
                  </h1>
                  <div className="ml-auto">
                    <Link
                      href={`/groups/${settings.classCode}/home`}
                      className="rounded-lg bg-blue-600 px-2 py-1 text-white hover:bg-blue-600/50"
                      style={{ fontSize: '15px' }}
                    >
                      <i className="fa fa-arrow-left text-white" aria-hidden="true" /> Back
                    </Link>
                  </div>
                </div>

                <div className="mt-6 space-y-8">
                  <ClassroomSettingsForm
                    classCode={settings.classCode}
                    numberOfSeats={settings.numberOfSeats}
                    onNumberOfSeatsChange={settings.setNumberOfSeats}
                    nameOfClassroom={settings.nameOfClassroom}
                    onNameOfClassroomChange={settings.setNameOfClassroom}
                    isOpen={settings.isOpen}
                    onIsOpenChange={settings.setIsOpen}
                    emailDomain={settings.emailDomain}
                    onEmailDomainChange={settings.setEmailDomain}
                    inviteEmail={settings.inviteEmail}
                    onInviteEmailChange={settings.setInviteEmail}
                    onInviteLink={settings.handleInviteLink}
                    inviteActivated={settings.inviteActivated}
                    inviteLink={settings.inviteLink}
                    description={settings.description}
                    onDescriptionChange={settings.setDescription}
                    searchInput={settings.searchInput}
                    onSearchInputChange={settings.setSearchInput}
                    filteredStudents={settings.filteredStudents}
                    blackListedStudents={settings.blackListedStudents}
                    selectedStudent={settings.selectedStudent}
                    onSelectStudent={settings.setSelectedStudent}
                    onCopyValue={settings.copyValue}
                  />

                  <ClassroomConfirmDialog
                    open={settings.showOverlay}
                    onClose={settings.setShowOverlay}
                    message={settings.confirmMessage}
                    loading={settings.loading}
                    onConfirm={settings.handleConfirmClick}
                  />

                  <button
                    type="button"
                    onClick={() => settings.openConfirm('save')}
                    className="inline-flex justify-center rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                  >
                    Save
                  </button>

                  <button
                    type="button"
                    onClick={() => settings.openConfirm('blacklist')}
                    style={{
                      marginLeft: '25%',
                      opacity: settings.selectedStudent === null ? 0.5 : 1,
                    }}
                    disabled={settings.selectedStudent === null}
                    className="ml-4 rounded-lg bg-pink-600 px-2 py-1 text-white hover:bg-pink-600/50"
                  >
                    {isSelectedBlacklisted ? 'unblacklist' : 'Blacklist'}{' '}
                    {settings.selectedStudent ? settings.selectedStudent.username : 'student'}
                  </button>

                  <button
                    type="button"
                    onClick={() => settings.openConfirm('leave')}
                    className="ml-4 rounded-lg bg-yellow-600 px-2 py-1 text-white hover:bg-yellow-600/50"
                  >
                    Leave class
                  </button>

                  <button
                    type="button"
                    onClick={() => settings.openConfirm('delete')}
                    className="ml-4 rounded-lg bg-red-600 px-2 py-1 text-white hover:bg-red-600/50"
                  >
                    Delete class
                  </button>
                </div>
              </div>
            </div>
          </div>
          <Footer />
        </div>
      )}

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
    </>
  );
}
