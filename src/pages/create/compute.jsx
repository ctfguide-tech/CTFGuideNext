import Head from 'next/head';
import { useState } from 'react';
import Link from 'next/link';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { StandardNav } from '@/components/StandardNav';
import { Footer } from '@/components/Footer';
import FileEditorModal from '@/components/FileEditorModal';
import ConfigureContainerModal from '@/components/ConfigureContainerModal';
import ImagesSection from '@/components/extracted/shard-03/ImagesSection';
import ContainersSection from '@/components/extracted/shard-03/ContainersSection';
import DeployContainerModal from '@/components/extracted/shard-03/DeployContainerModal';
import { useComputeData } from '@/components/extracted/shard-03/useComputeData';
import { generateCoolName } from '@/components/extracted/shard-03/computeHelpers';

export default function DockerContainers() {
  const {
    containers,
    userImages,
    challengeList,
    loading,
    error,
    setError,
    getUserId,
    getDocketHeaders,
    refreshUserImages,
    deleteContainer,
    rebootContainer,
  } = useComputeData();

  const [formData, setFormData] = useState(() => ({
    name: generateCoolName(),
    image: 'ubuntu:latest',
    cpu: '1',
    memory: '512',
    ports: [],
  }));
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [editingFile, setEditingFile] = useState(null);
  const [createContainerModalOpen, setCreateContainerModalOpen] = useState(false);
  const [selectedImageId, setSelectedImageId] = useState(null);
  const [hasDeployedThisSession, setHasDeployedThisSession] = useState(false);
  const [configureModalOpen, setConfigureModalOpen] = useState(false);
  const [selectedContainer, setSelectedContainer] = useState(null);

  const handleEditUploadedFile = (index, e) => {
    if (e) e.stopPropagation();
    const file = uploadedFiles[index];
    const reader = new FileReader();
    reader.onload = (loadEvent) => {
      setEditingFile({ index, name: file.name, value: loadEvent.target.result });
    };
    reader.readAsText(file);
  };

  const handleSaveUploadedFile = (newContent) => {
    const oldFile = uploadedFiles[editingFile.index];
    const updatedFile = new File([newContent], oldFile.name, { type: oldFile.type });
    const newFiles = Array.from(uploadedFiles);
    newFiles[editingFile.index] = updatedFile;
    setUploadedFiles(newFiles);
    setEditingFile(null);
  };

  const handleOpenDeployModal = (image) => {
    const imageRef = image.fullName || image.name || image.repo || '';
    setSelectedImageId(imageRef);
    setFormData((prev) => ({ ...prev, image: imageRef }));
    setHasDeployedThisSession(false);
    setCreateContainerModalOpen(true);
  };

  const handleConfigureContainer = (container) => {
    setSelectedContainer(container);
    setConfigureModalOpen(true);
  };

  return (
    <>
      <Head>
        <title>Docker Containers - CTFGuide</title>
      </Head>
      <StandardNav />
      <main className="min-h-screen bg-gradient-to-b from-neutral-900/50 via-neutral-900/30 to-neutral-800/20 backdrop-blur-xl">
        <div className="border-b border-[#232323] bg-[#161616]/80 backdrop-blur-xl sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center space-x-8 h-16">
              <Link
                href="/create"
                className="text-sm font-medium border-b-2 h-full flex items-center transition-colors border-transparent text-neutral-400 hover:text-white hover:border-[#333333]"
              >
                Home
              </Link>
              <Link
                href="/create/compute"
                className="text-sm font-medium border-b-2 h-full flex items-center transition-colors border-blue-500 text-white"
              >
                <i className="fas fa-server mr-2" aria-hidden="true" />
                Docker Containers{' '}
                <span className="text-xs text-blue-400 px-1 ml-2 rounded bg-blue-900 text-white">
                  BETA
                </span>
              </Link>
              <Link
                href="/create/earnings"
                className="text-sm font-medium border-b-2 h-full flex items-center transition-colors border-transparent text-neutral-400 hover:text-white hover:border-[#333333]"
              >
                <i className="fas fa-wallet mr-2" aria-hidden="true" />
                Earnings
              </Link>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <ImagesSection
            userImages={userImages}
            uploadedFiles={uploadedFiles}
            setUploadedFiles={setUploadedFiles}
            onEditUploadedFile={handleEditUploadedFile}
            onUploadSuccess={refreshUserImages}
            onOpenDeployModal={handleOpenDeployModal}
            getUserId={getUserId}
            getDocketHeaders={getDocketHeaders}
            setError={setError}
          />

          <ContainersSection
            containers={containers}
            challengeList={challengeList}
            loading={loading}
            error={error}
            onConfigure={handleConfigureContainer}
            onRebootContainer={rebootContainer}
            onDeleteContainer={deleteContainer}
          />
        </div>
      </main>
      <Footer />
      <ToastContainer position="bottom-right" theme="dark" />

      <DeployContainerModal
        open={createContainerModalOpen}
        onClose={() => setCreateContainerModalOpen(false)}
        formData={formData}
        setFormData={setFormData}
        selectedImageId={selectedImageId}
        challengeList={challengeList}
        error={error}
        hasDeployedThisSession={hasDeployedThisSession}
        setHasDeployedThisSession={setHasDeployedThisSession}
        getUserId={getUserId}
        getDocketHeaders={getDocketHeaders}
      />

      {editingFile && (
        <FileEditorModal
          fileName={editingFile.name}
          initialValue={editingFile.value}
          onSave={handleSaveUploadedFile}
          onClose={() => setEditingFile(null)}
        />
      )}

      <ConfigureContainerModal
        open={configureModalOpen}
        onClose={() => setConfigureModalOpen(false)}
        container={selectedContainer}
      />
    </>
  );
}
