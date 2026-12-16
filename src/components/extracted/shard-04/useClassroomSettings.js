import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import {
  addSeatToClassRequest,
  deleteClassroomRequest,
  fetchClassroomAuth,
  fetchClassroomDetails,
  leaveClassroomRequest,
  requestTeacherInviteLink,
  saveClassroomRequest,
  toggleBlacklistRequest,
} from './classroomSettingsApi';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function buildConfirmMessage(type, selectedStudent, blackListedStudents) {
  if (type === 'delete') {
    return 'Are you sure you want to delete the class all data will be lost';
  }
  if (type === 'leave') {
    return 'Are you sure you want to leave the class';
  }
  if (type === 'save') {
    return 'Are you sure you want to make these changes?';
  }
  if (!selectedStudent) {
    return 'Please select a student to blacklist';
  }
  if (blackListedStudents.includes(selectedStudent.username)) {
    return `Are you sure you want to unblacklist ${selectedStudent.username}?`;
  }
  return `Are you sure you want to remove ${selectedStudent.username} from the class?`;
}

export function useClassroomSettings() {
  const router = useRouter();
  const { group } = router.query;

  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteLink, setInviteLink] = useState('ctfguide.com/invite/*****/********');
  const [isStudent, setIsStudent] = useState(false);
  const [inviteActivated, setInviteActivated] = useState(false);
  const [description, setDescription] = useState('');
  const [numberOfSeats, setNumberOfSeats] = useState('');
  const [isOpen, setIsOpen] = useState('close');
  const [nameOfClassroom, setNameOfClassroom] = useState('');
  const [emailDomain, setEmailDomain] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [blackListedStudents, setBlackListedStudents] = useState([]);
  const [students, setStudents] = useState([]);
  const [searchInput, setSearchInput] = useState('');
  const [showOverlay, setShowOverlay] = useState(false);
  const [confirmState, setConfirmState] = useState({ type: null, message: '' });
  const [classCode, setClassCode] = useState('');
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [loading, setLoading] = useState(false);

  const classroomIdRef = useRef(-1);
  const originalSeatsRef = useRef(0);
  const weightsRef = useRef([]);
  const pricingPlanRef = useRef('');
  const redirectTimeoutRef = useRef(null);

  useEffect(() => {
    if (!router.isReady) return undefined;
    const targetCode = Array.isArray(group) ? group[0] : group;
    if (!targetCode) return undefined;

    let cancelled = false;
    setClassCode(targetCode);

    async function load() {
      const isTeacher = await fetchClassroomAuth(targetCode);
      if (cancelled) return;

      if (!isTeacher) {
        setIsStudent(true);
        setLoadingAuth(false);
        return;
      }

      setIsStudent(false);
      const classroom = await fetchClassroomDetails(targetCode);
      if (cancelled) return;

      if (classroom) {
        setDescription(classroom.description || '');
        setNumberOfSeats(String(classroom.numberOfSeats ?? ''));
        setIsOpen(classroom.open ? 'open' : 'close');
        setNameOfClassroom(classroom.name || '');
        setBlackListedStudents(classroom.blackList || []);
        setEmailDomain(classroom.org || '');
        setStudents(classroom.students || []);
        weightsRef.current = classroom.weights || [];
        pricingPlanRef.current = classroom.pricingPlan || '';
        classroomIdRef.current = classroom.id ?? -1;
        originalSeatsRef.current = classroom.numberOfSeats ?? 0;
      }
      setLoadingAuth(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [router.isReady, group]);

  useEffect(() => {
    return () => {
      if (redirectTimeoutRef.current) {
        clearTimeout(redirectTimeoutRef.current);
      }
    };
  }, []);

  const filteredStudents = useMemo(() => {
    const query = searchInput.toLowerCase();
    return students.filter((student) =>
      (student.username || '').toLowerCase().includes(query)
    );
  }, [students, searchInput]);

  const handleInviteLink = async () => {
    setInviteActivated(true);
    if (!EMAIL_REGEX.test(inviteEmail)) return;
    setInviteLink('generating...');
    const link = await requestTeacherInviteLink(classCode, inviteEmail);
    setInviteLink(link);
  };

  const openConfirm = (type) => {
    const message = buildConfirmMessage(type, selectedStudent, blackListedStudents);
    setConfirmState({ type: type === 'blacklist' && !selectedStudent ? null : type, message });
    setShowOverlay(true);
  };

  const handleConfirmClick = async () => {
    setLoading(true);
    try {
      if (confirmState.type === 'delete') {
        const deleted = await deleteClassroomRequest(classCode, classroomIdRef.current);
        if (deleted) router.push('/groups');
      } else if (confirmState.type === 'leave') {
        const left = await leaveClassroomRequest(classroomIdRef.current);
        if (left) router.push('/groups');
      } else if (confirmState.type === 'save') {
        const requestedSeats = parseInt(numberOfSeats, 10);
        if (requestedSeats < originalSeatsRef.current) {
          toast.error('You cannot reduce the number of seats');
          return;
        }
        const saved = await saveClassroomRequest(classCode, {
          nameOfClassroom,
          org: emailDomain,
          openStatus: isOpen === 'open',
          description,
          weights: weightsRef.current,
        });
        if (saved) {
          if (originalSeatsRef.current < requestedSeats) {
            await addSeatToClassRequest(
              pricingPlanRef.current,
              classroomIdRef.current,
              requestedSeats - originalSeatsRef.current
            );
          }
          toast.success('Changes have been saved');
          redirectTimeoutRef.current = setTimeout(() => {
            router.push(`/groups/${group}/home`);
          }, 1000);
        }
      } else if (confirmState.type === 'blacklist' && selectedStudent) {
        const username = selectedStudent.username;
        const isBlacklisted = blackListedStudents.includes(username);
        const ok = await toggleBlacklistRequest(
          username,
          classroomIdRef.current,
          isBlacklisted
        );
        if (ok) {
          if (isBlacklisted) {
            setBlackListedStudents((prev) => prev.filter((student) => student !== username));
          } else {
            setBlackListedStudents((prev) => [...prev, username]);
            setStudents((prev) => prev.filter((student) => student.username !== username));
          }
          setSelectedStudent(null);
        }
      }
    } finally {
      setShowOverlay(false);
      setLoading(false);
    }
  };

  const copyValue = async (text) => {
    try {
      await navigator.clipboard.writeText(text || '');
      toast.success('Copied to clipboard!', {
        position: 'bottom-right',
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: 'dark',
      });
    } catch (err) {
      console.log(err);
    }
  };

  return {
    group,
    classCode,
    loadingAuth,
    isStudent,
    inviteEmail,
    setInviteEmail,
    inviteLink,
    inviteActivated,
    description,
    setDescription,
    numberOfSeats,
    setNumberOfSeats,
    isOpen,
    setIsOpen,
    nameOfClassroom,
    setNameOfClassroom,
    emailDomain,
    setEmailDomain,
    selectedStudent,
    setSelectedStudent,
    blackListedStudents,
    filteredStudents,
    searchInput,
    setSearchInput,
    showOverlay,
    setShowOverlay,
    confirmMessage: confirmState.message,
    loading,
    handleInviteLink,
    openConfirm,
    handleConfirmClick,
    copyValue,
  };
}
