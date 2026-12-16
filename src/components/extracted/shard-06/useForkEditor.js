import { useState, useEffect, useRef } from 'react';
import { toast } from 'react-toastify';
import fileApi, { getNewFileIds, getFileName, getFile } from '@/utils/file-api';
import request, { getCookie, hydrateAuthSession } from '@/utils/request';
import { jwtDecode } from 'jwt-decode';

export function useForkEditor({ id, title, assignmentInfo }) {
  const [contentPreview, setContentPreview] = useState('');
  const [penalty, setPenalty] = useState([0, 0, 0]);
  const [hints, setHints] = useState(['No hints set', 'No hints set', 'No hints set']);
  const [solution, setSolution] = useState('');
  const difficultyRef = useRef('');
  const categoryRef = useRef([]);
  const [titleEdits, setTitleEdits] = useState({});
  const [penaltyErr, setPenaltyErr] = useState('');
  const [existingFiles, setExistingFiles] = useState([]);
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

    const cookie = getCookie() || (await hydrateAuthSession());
    if (!cookie) {
      toast.error('Authentication session missing');
      return;
    }

    let token;
    try {
      const decoded = jwtDecode(cookie);
      token = decoded.id;
    } catch {
      toast.error('Invalid authentication session');
      return;
    }

    setIsCreating(true);
    try {
      let fileIds = [];
      const originalFileIds = existingFiles
        .filter((file) => file.using)
        .map((file) => file.fileId);

      if (originalFileIds.length > 0) {
        const res = await getNewFileIds(originalFileIds, token);
        if (res === null) {
          toast.error('Something went wrong with the file upload');
          return;
        }
        fileIds = res;
      }
      if (selectedFile) {
        const fileId = await fileApi(token, selectedFile);
        if (fileId === null) {
          toast.error('Something went wrong with the file upload');
          return;
        }
        fileIds.push(fileId);
      }
      await uploadChallenge(fileIds);
    } finally {
      setIsCreating(false);
    }
  };

  useEffect(() => {
    if (!id) {
      return;
    }

    let cancelled = false;

    const loadChallenge = async () => {
      try {
        const url = `${process.env.NEXT_PUBLIC_API_URL}/challenges/basicInfo/${id}`;
        const data = await request(url, 'GET', null);
        if (cancelled) {
          return;
        }
        if (!data?.success) {
          return;
        }

        setHints(data.body.hints || ['No hints set', 'No hints set', 'No hints set']);
        setContentPreview(data.body.content || '');
        setSolution(data.body.solution || '');
        difficultyRef.current = data.body.difficulty || '';
        categoryRef.current = data.body.category || [];
        setExistingConfig((data.body.commands || '').replace(' && ', '\n'));
        setPenalty(data.body.hintsPenalty || [0, 0, 0]);

        const fileIds = Array.isArray(data.body.fileIds) ? data.body.fileIds : [];
        const loadedFiles = await Promise.all(
          fileIds.map(async (fileId, index) => {
            const name = await getFileName(fileId);
            return { name: name || `File ${index}`, using: true, fileId };
          })
        );

        if (cancelled) {
          return;
        }
        setExistingFiles(loadedFiles);
      } catch (err) {
        console.log(err);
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
    downloadFile: (fileId, filename) => getFile(fileId, filename),
    selectedFile,
    handleFileChange: (event) => {
      setSelectedFile(event.target.files?.[0] || null);
      toast.success('File uploaded successfully');
    },
    isCreating,
    submitChallenge,
  };
}
