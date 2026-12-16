import React, { useState, useEffect, useRef } from 'react';
import { StandardNav } from '../../../components/StandardNav';
import StudioEditor from '../../../components/learn/editor/StudioEditor';
import request from '../../../utils/request';
import { safeJsonParse } from '@/utils/formatters';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useRouter } from 'next/router';
import {
  ImportLessonModal,
  NewLessonModal,
} from '@/components/extracted/shard-11/LearnEditorModals';
import { LearnLessonPicker } from '@/components/extracted/shard-11/LearnLessonPicker';

const LearnEditor = () => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [userLessons, setUserLessons] = useState([]);
  const [isLoadingLessons, setIsLoadingLessons] = useState(true);
  const [projectJsonInput, setProjectJsonInput] = useState('');
  const [importError, setImportError] = useState('');
  const [importedProject, setImportedProject] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const fileInputRef = useRef(null);
  const [showNewLessonModal, setShowNewLessonModal] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('GENERAL');

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    const fetchData = async () => {
      try {
        const lessonsResponse = await request(
          `${process.env.NEXT_PUBLIC_API_URL}/lessons`,
          'GET',
          null,
          { signal: controller.signal }
        );
        if (!cancelled) {
          setUserLessons(lessonsResponse?.lessons || []);
        }
      } catch (error) {
        if (!cancelled) {
          console.error('Failed to fetch data:', error);
          setUserLessons([]);
        }
      } finally {
        if (!cancelled) {
          setIsLoadingLessons(false);
        }
      }
    };

    fetchData();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  const handleLoadLesson = async (lesson) => {
    try {
      setIsLoading(true);
      const response = await request(
        `${process.env.NEXT_PUBLIC_API_URL}/lessons/${lesson.id}`,
        'GET'
      );
      setImportedProject(response);
    } catch (error) {
      console.error('Failed to load lesson:', error);
      toast.error('Failed to load lesson. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleImportProject = (jsonContent) => {
    const parsedJson = safeJsonParse(jsonContent);
    if (!parsedJson || !Array.isArray(parsedJson.pages)) {
      setImportError('Invalid project format: missing pages array');
      return;
    }

    setImportedProject(parsedJson);
    setIsLoading(false);
    setProjectJsonInput('');
    setImportError('');
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file && file.type === 'application/json') {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          handleImportProject(event.target.result);
        } catch {
          setImportError('Failed to read JSON file');
        }
      };
      reader.readAsText(file);
    } else {
      setImportError('Please drop a valid JSON file');
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/json') {
      const reader = new FileReader();
      reader.onload = (event) => {
        const parsedJson = safeJsonParse(event.target.result);
        if (parsedJson) {
          setImportedProject(parsedJson);
          setIsLoading(false);
        } else {
          setImportError('Failed to parse JSON');
        }
      };
      reader.readAsText(file);
    }
  };

  const handleInitialImport = () => {
    const parsedJson = safeJsonParse(projectJsonInput);
    if (!parsedJson || !Array.isArray(parsedJson.pages)) {
      setImportError('Invalid project format: missing pages array');
      return;
    }

    setImportedProject(parsedJson);
    setIsLoading(false);
    setShowImportModal(false);
    setProjectJsonInput('');
    setImportError('');
  };

  const handleStartLesson = async () => {
    try {
      const uniqueTitle = `${title} - ${new Date().toISOString().slice(0, 19).replace('T', ' ')}`;
      const response = await request(`${process.env.NEXT_PUBLIC_API_URL}/lessons`, 'POST', {
        title: uniqueTitle,
        description,
        category,
        pages: [{ title: 'Page 1', content: '[]', order: 0 }],
      });

      setImportedProject(response);
      setShowNewLessonModal(false);
      setIsLoading(false);
      toast.success('Lesson created successfully!');
    } catch (error) {
      console.error('Failed to create lesson:', error);
      toast.error(error.message || 'Failed to create lesson. Please try again.');
    }
  };

  const handlePreviewLesson = (lessonId) => {
    router.push(`/learn/${lessonId}`);
  };

  return (
    <>
      <StandardNav />
      <ImportLessonModal
        showModal={showImportModal}
        onClose={() => setShowImportModal(false)}
        fileInputRef={fileInputRef}
        onFileSelect={handleFileSelect}
        projectJsonInput={projectJsonInput}
        setProjectJsonInput={setProjectJsonInput}
        importError={importError}
        onImport={handleInitialImport}
      />
      <NewLessonModal
        showModal={showNewLessonModal}
        onClose={() => setShowNewLessonModal(false)}
        title={title}
        setTitle={setTitle}
        description={description}
        setDescription={setDescription}
        category={category}
        setCategory={setCategory}
        onCreateLesson={handleStartLesson}
      />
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
      {isLoading ? (
        <LearnLessonPicker
          isLoadingLessons={isLoadingLessons}
          userLessons={userLessons}
          onLoadLesson={handleLoadLesson}
          onPreviewLesson={handlePreviewLesson}
          onOpenImport={() => setShowImportModal(true)}
          onOpenNewLesson={() => setShowNewLessonModal(true)}
          isDragging={isDragging}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          projectJsonInput={projectJsonInput}
          setProjectJsonInput={setProjectJsonInput}
          importError={importError}
        />
      ) : (
        <div className="h-full">
          <div className="flex w-full items-center justify-between bg-neutral-800 px-6 text-xl text-white">
            <div className="flex items-center space-x-4">
              <h1 className="py-2 text-sm">
                Learn Studio
                <span className="ml-2 rounded-full bg-blue-800 px-3 text-sm text-white">
                  v.0.2
                </span>
              </h1>
              {importedProject && (
                <>
                  <span className="text-neutral-500">/</span>
                  <span className="text-sm text-neutral-300">{importedProject.title}</span>
                </>
              )}
            </div>
          </div>
          <StudioEditor
            initialLesson={importedProject}
            onLessonCreated={(lesson) => {
              setUserLessons((prev) => [lesson, ...prev]);
            }}
          />
        </div>
      )}
    </>
  );
};

export default LearnEditor;