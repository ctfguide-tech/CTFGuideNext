import { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import request from '@/utils/request';

const INITIAL_STATS = [
  { id: 1, name: 'Challenges Created', value: '0' },
  { id: 2, name: 'Challenge Views', value: '0' },
  { id: 3, name: 'Challenge Attempts', value: '0' },
  { id: 4, name: 'Challenge Solves', value: '0' },
];

const CHALLENGE_ENDPOINTS = {
  unverified: 'unverified',
  pending: 'pending',
  published: 'published',
};

function buildStats(data) {
  return [
    { id: 1, name: 'Challenges Created', value: data?.challengesCreated ?? 0 },
    { id: 2, name: 'Challenge Views', value: data?.challengeViews ?? 0 },
    { id: 3, name: 'Challenge Attempts', value: data?.challengeAttempts ?? 0 },
    { id: 4, name: 'Challenge Solves', value: data?.challengeSolves ?? 0 },
  ];
}

function filterModulesByState(lessons, selection) {
  if (!Array.isArray(lessons)) return [];
  if (selection === 'unverified') return lessons.filter((mod) => !mod.published);
  if (selection === 'published') return lessons.filter((mod) => mod.published);
  return lessons;
}

export function useCreatorStudio() {
  const [challengeState, setChallengeState] = useState('unverified');
  const [challenges, setChallenges] = useState([]);
  const [isCreating, setIsCreating] = useState(false);
  const [moduleState, setModuleState] = useState('unverified');
  const [modules, setModules] = useState([]);
  const [writeupState, setWriteupState] = useState('all');
  const [allWriteups, setAllWriteups] = useState([]);
  const [stats, setStats] = useState(INITIAL_STATS);
  const [solvedChallenges, setSolvedChallenges] = useState([]);
  const [creatorMode, setCreatorMode] = useState(false);
  const [isEnableModalOpen, setIsEnableModalOpen] = useState(false);
  const [isDisableModalOpen, setIsDisableModalOpen] = useState(false);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [currentVideo, setCurrentVideo] = useState({ title: '', videoId: '' });

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('success') === 'true') {
      toast.success('All changes saved');
    }
    if (urlParams.get('wdeleted') === 'true') {
      toast.success('Writeup deleted successfully');
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    const loadCreatorStudio = async () => {
      try {
        const [statsRes, accountRes, challengesRes, lessonsRes] = await Promise.all([
          request(`${process.env.NEXT_PUBLIC_API_URL}/stats/creator`, 'GET', null, {
            signal: controller.signal,
          }),
          request(`${process.env.NEXT_PUBLIC_API_URL}/account`, 'GET', null, {
            signal: controller.signal,
          }),
          request(
            `${process.env.NEXT_PUBLIC_API_URL}/account/challenges?state=unverified`,
            'GET',
            null,
            { signal: controller.signal }
          ),
          request(`${process.env.NEXT_PUBLIC_API_URL}/lessons`, 'GET', null, {
            signal: controller.signal,
          }),
        ]);
        if (cancelled) return;

        if (statsRes) {
          setStats(buildStats(statsRes));
        }
        setChallenges(Array.isArray(challengesRes) ? challengesRes : []);
        setModules(filterModulesByState(lessonsRes?.lessons, 'unverified'));

        if (accountRes?.username) {
          setCreatorMode(Boolean(accountRes.creatorMode));
          const [writeupsRes, solvedRes] = await Promise.all([
            request(
              `${process.env.NEXT_PUBLIC_API_URL}/users/${accountRes.username}/writeups`,
              'GET',
              null,
              { signal: controller.signal }
            ),
            request(
              `${process.env.NEXT_PUBLIC_API_URL}/users/${accountRes.username}/solvedChallenges`,
              'GET',
              null,
              { signal: controller.signal }
            ),
          ]);
          if (cancelled) return;

          setAllWriteups(Array.isArray(writeupsRes) ? writeupsRes : []);
          setSolvedChallenges(Array.isArray(solvedRes) ? solvedRes : []);
        }
      } catch (err) {
        if (cancelled) return;
        if (err?.name !== 'AbortError') {
          console.error('Error loading creator studio:', err);
        }
      }
    };

    loadCreatorStudio();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  const fetchChallenges = async (selection) => {
    const stateParam = CHALLENGE_ENDPOINTS[selection] || 'verified';
    setChallengeState(selection);
    try {
      const response = await request(
        `${process.env.NEXT_PUBLIC_API_URL}/account/challenges?state=${stateParam}`,
        'GET',
        null
      );
      setChallenges(Array.isArray(response) ? response : []);
    } catch {
      setChallenges([]);
    }
  };

  const fetchModules = async (selection) => {
    setModuleState(selection);
    try {
      const response = await request(`${process.env.NEXT_PUBLIC_API_URL}/lessons`, 'GET', null);
      setModules(filterModulesByState(response?.lessons, selection));
    } catch (error) {
      console.error('Error fetching modules:', error);
      setModules([]);
    }
  };

  const writeups = useMemo(() => {
    if (writeupState === 'draft') return allWriteups.filter((item) => item.draft);
    if (writeupState === 'published') return allWriteups.filter((item) => !item.draft);
    return allWriteups;
  }, [allWriteups, writeupState]);

  const updateCreatorMode = async (enabled) => {
    try {
      await request(`${process.env.NEXT_PUBLIC_API_URL}/account/creatorMode`, 'POST', {
        creatorMode: enabled,
      });
      setCreatorMode(enabled);
      setIsEnableModalOpen(false);
      setIsDisableModalOpen(false);
      toast.success(
        enabled ? 'Creator mode enabled successfully' : 'Creator mode disabled successfully'
      );
    } catch (error) {
      console.error('Error updating creator mode:', error);
      if (enabled) toast.error('Failed to enable creator mode');
    }
  };

  const openTutorialVideo = (tutorial) => {
    setCurrentVideo({ title: tutorial.title, videoId: tutorial.videoId });
    setIsVideoModalOpen(true);
  };

  return {
    challengeState,
    challenges,
    isCreating,
    setIsCreating,
    moduleState,
    modules,
    writeupState,
    setWriteupState,
    writeups,
    stats,
    solvedChallenges,
    creatorMode,
    isEnableModalOpen,
    setIsEnableModalOpen,
    isDisableModalOpen,
    setIsDisableModalOpen,
    isVideoModalOpen,
    setIsVideoModalOpen,
    currentVideo,
    fetchChallenges,
    fetchModules,
    handleEnableCreatorMode: () => updateCreatorMode(true),
    handleDisableCreatorMode: () => updateCreatorMode(false),
    openTutorialVideo,
  };
}
