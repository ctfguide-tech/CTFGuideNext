import { StudioLayout, Notice } from '@/components/create/StudioLayout';
import s from '@/components/create/Studio.module.css';
import { useState } from 'react';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import FileEditorModal from '@/components/FileEditorModal';
import ConfigureContainerModal from '@/components/ConfigureContainerModal';
import ImagesSection from '@/components/extracted/shard-03/ImagesSection';
import ContainersSection from '@/components/extracted/shard-03/ContainersSection';
import DeployContainerModal from '@/components/extracted/shard-03/DeployContainerModal';
import { useComputeData } from '@/components/extracted/shard-03/useComputeData';
import { generateCoolName } from '@/components/extracted/shard-03/computeHelpers';

export default function DockerContainers() {
  const {
    available,
    retry,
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
  const [createContainerModalOpen, setCreateContainerModalOpen] =
    useState(false);
  const [selectedImageId, setSelectedImageId] = useState(null);
  const [hasDeployedThisSession, setHasDeployedThisSession] = useState(false);
  const [configureModalOpen, setConfigureModalOpen] = useState(false);
  const [selectedContainer, setSelectedContainer] = useState(null);

  const handleEditUploadedFile = (index, e) => {
    if (e) e.stopPropagation();
    const file = uploadedFiles[index];
    const reader = new FileReader();
    reader.onload = (loadEvent) => {
      setEditingFile({
        index,
        name: file.name,
        value: loadEvent.target.result,
      });
    };
    reader.readAsText(file);
  };

  const handleSaveUploadedFile = (newContent) => {
    const oldFile = uploadedFiles[editingFile.index];
    const updatedFile = new File([newContent], oldFile.name, {
      type: oldFile.type,
    });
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
      <StudioLayout title="Containers" back="/create">
        <div className={s.heading}>
          <div>
            <h1>Containers</h1>
            <p className={s.sub}>
              Manage the images and containers for your challenges.
            </p>
          </div>
        </div>
        {loading ? (
          <Notice>Loading containers…</Notice>
        ) : !available ? (
          <Notice retry={retry}>
            The container service is unavailable. Your challenges are still
            available in Creator Studio.
          </Notice>
        ) : (
          <>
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
          </>
        )}
      </StudioLayout>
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
