import { useState, useEffect, useRef } from 'react';
import { toast } from 'react-toastify';
import { getAttachments, selectedAttachmentIds, getFile } from '@/utils/file-api';
import request from '@/utils/request';

export function useForkEditor({ id, title, assignmentInfo }) {
  const [contentPreview, setContentPreview] = useState('');
  const [penalty, setPenalty] = useState([0, 0, 0]);
  const [hints, setHints] = useState(['No hints set', 'No hints set', 'No hints set']);
  const [solution, setSolution] = useState('');
  const difficultyRef = useRef('');
  const categoryRef = useRef([]);
  const [titleEdits, setTitleEdits] = useState({});
  const [penaltyErr, setPenaltyErr] = useState('');
  const [existingFiles, setExistingFiles] = useState(null);
  const [existingConfig, setExistingConfig] = useState('');
  const [newConfig, setNewConfig] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [isCreating, setIsCreating] = useState(false);

  const newChallengeName = titleEdits[id] ?? title ?? '';

  const validateNewChallenge = () => {
    for (const p of penalty) {
      if (p > 0) {
        toast.error('Please enter negative values for the points');
        return false;
      }
    }
    setPenaltyErr('');
    return true;
  };

  const uploadChallenge = async (fileIds) => {
    const classCode = window.location.href.split('/')[4];
    const exConfig = existingConfig.replace('\n', ' && ');
    const nConfig = newConfig.replace('\n', ' && ');
    const finalConfig = exConfig && nConfig ? `${exConfig} && ${nConfig}` : exConfig || nConfig;

    const challengeInfo = {
      name: newChallengeName,
      hints,
      penalty,
      content: contentPreview,
      solution,
      difficulty: difficultyRef.current,
      category: categoryRef.current,
      commands: finalConfig,
      fileIds,
    };

    const body = {
      id,
      challengeInfo,
      assignmentInfo: assignmentInfo?.assignmentInfo,
      username: localStorage.getItem('username'),
    };

    const url = `${process.env.NEXT_PUBLIC_API_URL}/classroom-assignments/create-fork-assignment/${classCode}`;
    const data = await request(url, 'POST', body);

    if (data && data.success) {
      window.location.href = '';
    } else {
      toast.error('Something went wrong with the challenge creation, try again');
    }
  };

  const submitChallenge = async () => {
    if (!validateNewChallenge()) {
      return;
    }

    if (isCreating) return;
    setIsCreating(true);
    try {
      await uploadChallenge(await selectedAttachmentIds(existingFiles, selectedFile));
    } catch (error) {
      toast.error(error.message || 'Could not create this assignment.');
    } finally {
      setIsCreating(false);
    }
  };

  useEffect(() => {
    if (!id) {
      return;
    }

    let cancelled = false;
    setExistingFiles(null);
    setSelectedFile(null);

    const loadChallenge = async () => {
      try {
        const url = `${process.env.NEXT_PUBLIC_API_URL}/challenges/basicInfo/${id}`;
        const data = await request(url, 'GET', null);
        if (cancelled) {
          return;
        }
        if (!data?.success) {
          throw new Error(data?.message || 'Could not load this challenge.');
        }

        setHints(data.body.hints || ['No hints set', 'No hints set', 'No hints set']);
        setContentPreview(data.body.content || '');
        setSolution(data.body.solution || '');
        difficultyRef.current = data.body.difficulty || '';
        categoryRef.current = data.body.category || [];
        setExistingConfig((data.body.commands || '').replace(' && ', '\n'));
        setPenalty(data.body.hintsPenalty || [0, 0, 0]);

        const files = await getAttachments({ ...data.body, id });
        if (!cancelled) setExistingFiles(files.map((file) => ({ ...file, using: true })));
      } catch (err) {
        if (!cancelled) toast.error(err.message || 'Could not load the challenge files.');
      }
    };

    loadChallenge();

    return () => {
      cancelled = true;
    };
  }, [id]);

  return {
    newChallengeName,
    setChallengeTitle: (nextValue) => setTitleEdits((prev) => ({ ...prev, [id]: nextValue })),
    contentPreview,
    setContentPreview,
    hints,
    handleHintChange: (idx, value) =>
      setHints((prev) => prev.map((item, i) => (i === idx ? value : item))),
    penalty,
    handlePenaltyChange: (idx, value) =>
      setPenalty((prev) => prev.map((item, i) => (i === idx ? (Number.isNaN(value) ? 0 : value) : item))),
    penaltyErr,
    solution,
    setSolution,
    existingConfig,
    setExistingConfig,
    newConfig,
    setNewConfig,
    existingFiles,
    handleToggleFile: (idx) =>
      setExistingFiles((prev) =>
        prev.map((file, i) => (i === idx ? { ...file, using: !file.using } : file))
      ),
    downloadFile: (file) => getFile(file, id),
    selectedFile,
    handleFileChange: (event) => {
      setSelectedFile(event.target.files?.[0] || null);
    },
    isCreating,
    submitChallenge,
  };
}
