import Head from 'next/head';
import { useContext, useState } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { jwtDecode } from 'jwt-decode';
import { StandardNav } from '@/components/StandardNav';
import { Footer } from '@/components/Footer';
import fileApi from '@/utils/file-api';
import request, { getCookie } from '@/utils/request';
import { Context } from '@/context';
import {
  ChallengeBreadcrumb,
  SavedChangesToast,
} from '@/components/shared/ChallengeFormParts';
import {
  ChallengeMetadataFields,
  ChallengeContentSection,
  ChallengeSolutionSection,
  ChallengeContainerConfigSection,
} from '@/components/extracted/shard-10/AssignmentChallengeSections';

const styles = {
  h1: { fontSize: '2.4rem' },
  h2: { fontSize: '2rem' },
  h3: { fontSize: '1.8rem' },
  h4: { fontSize: '1.6rem' },
  h5: { fontSize: '1.4rem' },
  h6: { fontSize: '1.2rem' },
};

export default function CreateAssignmentChallenge(props) {
  const { username } = useContext(Context);
  const [contentPreview, setContentPreview] = useState('');
  const [penalty, setPenalty] = useState([0, 0, 0]);
  const [hints, setHints] = useState([
    'Looks like the challenge creator did not set hint 1.',
    'Looks like the challenge creator did not set hint 2.',
    'Looks like the challenge creator did not set hint 3.',
  ]);
  const [solution, setSolution] = useState('');
  const [difficulty, setDifficulty] = useState('easy');
  const [category, setCategory] = useState('forensics');
  const [newChallengeName, setNewChallengeName] = useState('');
  const [penaltyErr, setPenaltyErr] = useState('');
  const [newConfig, setNewConfig] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [isCreating, setIsCreating] = useState(false);

  const pages = [
    {
      name: 'Create Assignment',
      click: () => props.setDisplay(false),
      href: '../create',
      current: false,
    },
    {
      name: 'Challenge Creation',
      href: './',
      current: true,
    },
  ];

  const validateNewChallenge = () => {
    for (const p of penalty) {
      if (p > 0) {
        toast.warn('Please enter negative values for points', {
          position: 'bottom-right',
          autoClose: 5000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          theme: 'dark',
        });
        setPenaltyErr("Can't have a positive value for penalties");
        return false;
      }
    }
    setPenaltyErr('');
    return true;
  };

  const uploadChallenge = async (fileId) => {
    const nConfig = newConfig.replace('\n', ' && ');
    const newSolution = props.assignmentInfo?.option !== 'dynamicLab' ? solution : '';

    const challengeInfo = {
      name: newChallengeName,
      category: [category],
      hints,
      penalty,
      content: contentPreview,
      solution: newSolution,
      difficulty,
      commands: nConfig,
      fileId,
    };

    const classCode = window.location.pathname.split('/')[2];
    const url = `${process.env.NEXT_PUBLIC_API_URL}/classroom-assignments/create-new-assignment/${classCode}`;
    const data = await request(url, 'POST', {
      challengeInfo,
      assignmentInfo: props.assignmentInfo,
      username: username || localStorage.getItem('username'),
    });

    if (data && data.success) {
      toast.success('Assignment Created', {
        position: 'bottom-right',
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        theme: 'dark',
      });
      window.location.reload();
    }
  };

  const sendToFileApi = async () => {
    if (!validateNewChallenge()) {
      console.warn('Either the file, token, or challenge is invalid');
      return;
    }

    setIsCreating(true);
    try {
      if (!selectedFile) {
        await uploadChallenge('');
        return;
      }

      const cookie = getCookie('idToken');
      if (!cookie) {
        toast.error('Authentication required to upload files');
        return;
      }

      const decoded = jwtDecode(cookie);
      const fileId = await fileApi(decoded.id, selectedFile);
      if (fileId !== null) {
        await uploadChallenge(fileId);
      } else {
        toast.error('Something went wrong with the file upload');
      }
    } catch (err) {
      console.log(err);
    } finally {
      setIsCreating(false);
    }
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    toast.success(`Successfully uploaded ${file.name}`, {
      position: 'bottom-right',
      autoClose: 5000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      theme: 'dark',
    });
  };

  return (
    <>
      <Head>
        <title>Create - CTFGuide</title>
      </Head>
      <StandardNav />

      <main style={styles}>
        <ChallengeBreadcrumb homeHref="/groups" pages={pages} />

        <div id="createChallenges" className="mx-auto mt-10 max-w-7xl text-white">
          <ChallengeMetadataFields
            newChallengeName={newChallengeName}
            setNewChallengeName={setNewChallengeName}
            difficulty={difficulty}
            setDifficulty={setDifficulty}
            category={category}
            setCategory={setCategory}
          />

          <ChallengeContentSection
            contentPreview={contentPreview}
            setContentPreview={setContentPreview}
            hints={hints}
            setHints={setHints}
            penalty={penalty}
            setPenalty={setPenalty}
            penaltyErr={penaltyErr}
            newChallengeName={newChallengeName}
            username={username}
          />

          {props.assignmentInfo && props.assignmentInfo.option !== 'dynamicLab' && (
            <ChallengeSolutionSection solution={solution} setSolution={setSolution} />
          )}

          <ChallengeContainerConfigSection
            newConfig={newConfig}
            setNewConfig={setNewConfig}
            selectedFile={selectedFile}
            onFileChange={handleFileChange}
          />

          <button
            type="button"
            onClick={sendToFileApi}
            disabled={isCreating}
            className="mr-2 mt-6 rounded-lg border-green-600 bg-green-900 px-4 py-2 text-2xl text-white shadow-lg hover:bg-green-800"
          >
            <i className="fas fa-send" aria-hidden="true" />{' '}
            {isCreating ? 'Creating Challenge...' : 'Create Challenge'}
          </button>

          <button
            type="button"
            className="mr-2 mt-6 hidden rounded-sm border-blue-600 bg-blue-700 px-4 py-2 text-2xl text-white shadow-lg hover:bg-blue-800"
          >
            <i className="fas fa-save" aria-hidden="true" /> Save as draft
          </button>
        </div>

        <SavedChangesToast />
      </main>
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
      <Footer />
    </>
  );
}
