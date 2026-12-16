import { useRef, useState } from 'react';
import request from '@/utils/request';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import {
  NewAnnouncementForm,
  StudentAnnouncementsView,
  TeacherAnnouncementItem,
} from '@/components/extracted/shard-12/AnnouncementItems';
import { getAnnouncementKey } from '@/components/extracted/shard-12/announcementUtils';

const baseUrl = process.env.NEXT_PUBLIC_API_URL;

const Announcement = ({
  isTeacher,
  classCode,
  announcementsProp,
  isModalOpen,
  setIsModalOpen,
}) => {
  const [announcements, setAnnouncements] = useState(announcementsProp || []);
  const [announcement, setAnnouncement] = useState('');
  const [editingKey, setEditingKey] = useState(null);
  const [loading, setLoading] = useState(false);
  const [confirmDeleteKey, setConfirmDeleteKey] = useState(null);
  const makingNewPostRef = useRef(false);

  const handleCloseModal = () => {
    setEditingKey(null);
    setIsModalOpen(false);
    makingNewPostRef.current = false;
  };

  const updateAnnouncement = async (id, message) => {
    setLoading(true);
    if (!id) {
      toast.error('Unable to make announcement, Please refresh the page.');
      setLoading(false);
      return;
    }
    const url = `${baseUrl}/classroom/announcements/${id}/${classCode}`;
    const data = await request(url, 'PUT', { message });
    if (data && data.success) {
      setAnnouncements((currentItems) =>
        currentItems.map((item) => (item.id === id ? { ...item, message } : item))
      );
    } else {
      console.log(data?.message);
      toast.error('Unable to make announcement, Please refresh the page.');
    }
    setAnnouncement('');
    setEditingKey(null);
    setLoading(false);
  };

  const createAnnouncement = async (message) => {
    setLoading(true);
    const username = localStorage.getItem('username');
    if (message.length < 1) {
      toast.error('Announcement cannot be empty.');
      setLoading(false);
      setAnnouncement('');
      setEditingKey(null);
      makingNewPostRef.current = false;
      return;
    }
    const body = {
      classCode,
      message,
      type: 'IMPORTANT',
      username,
    };
    const url = `${baseUrl}/classroom/announcements/${classCode}`;
    const data = await request(url, 'POST', body);
    if (data && data.success) {
      setAnnouncements((currentItems) => [...currentItems, data.body]);
      setIsModalOpen(false);
    }
    setLoading(false);
    setAnnouncement('');
    setEditingKey(null);
    makingNewPostRef.current = false;
  };

  const deleteAnnouncement = async (id) => {
    setLoading(true);
    if (!id) {
      setLoading(false);
      return;
    }
    const url = `${baseUrl}/classroom/announcements/${id}/${classCode}`;
    const data = await request(url, 'DELETE', null);
    if (data && data.success) {
      setAnnouncements((currentItems) =>
        currentItems.filter((item) => item.id !== id)
      );
    } else {
      console.log(data?.message);
    }
    setAnnouncement('');
    setLoading(false);
  };

  if (!isTeacher) {
    return <StudentAnnouncementsView announcements={announcements} />;
  }

  return (
    <div className="l col-span-6 rounded-lg">
      <div className="flex items-center">
        <h1 className="mb-2 mt-10 text-xl font-semibold text-white">
          Announcements
        </h1>
        <div className="ml-auto mt-8">
          <button
            type="button"
            disabled={editingKey !== null}
            onClick={() => {
              makingNewPostRef.current = true;
              setIsModalOpen(true);
              setAnnouncement('');
            }}
            className="rounded-lg bg-neutral-800/80 px-4 py-0.5 text-white"
          >
            <i className="fas fa-bullhorn pe-2" aria-hidden="true" /> New Post
          </button>
        </div>
      </div>

      <ul
        style={{
          color: 'white',
          padding: '0',
          margin: '0',
          height: '500px',
          overflowY: 'auto',
        }}
      >
        {isModalOpen && (
          <NewAnnouncementForm
            announcement={announcement}
            onAnnouncementChange={setAnnouncement}
            loading={loading}
            onSubmit={() => createAnnouncement(announcement)}
            onCancel={handleCloseModal}
          />
        )}

        {announcements
          .slice()
          .reverse()
          .map((announcementObj) => {
            const itemKey = getAnnouncementKey(announcementObj);
            return (
              <TeacherAnnouncementItem
                key={itemKey}
                announcementObj={announcementObj}
                itemKey={itemKey}
                isEditing={editingKey === itemKey}
                isConfirmingDelete={confirmDeleteKey === itemKey}
                draftMessage={announcement}
                onDraftChange={setAnnouncement}
                loading={loading}
                onStartEdit={() => {
                  if (!makingNewPostRef.current) {
                    setEditingKey(itemKey);
                    setAnnouncement(announcementObj.message);
                  }
                }}
                onSaveEdit={() => updateAnnouncement(announcementObj.id, announcement)}
                onCancelEdit={() => setEditingKey(null)}
                onRequestDelete={() => setConfirmDeleteKey(itemKey)}
                onConfirmDelete={() => {
                  deleteAnnouncement(announcementObj.id);
                  setConfirmDeleteKey(null);
                }}
                onCancelDelete={() => setConfirmDeleteKey(null)}
              />
            );
          })}
      </ul>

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
    </div>
  );
};

export default Announcement;
