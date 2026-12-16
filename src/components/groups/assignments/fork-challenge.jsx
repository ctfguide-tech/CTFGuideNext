import Head from 'next/head';
import { useState } from 'react';
import { StandardNav } from '@/components/StandardNav';
import { Footer } from '@/components/Footer';
import Editor from '@/components/studio/forking/editor';
import ChallengeSelectView from '@/components/studio/forking/ChallengeSelectView';
import { ChallengeBreadcrumb } from '@/components/shared/ChallengeFormParts';

const styles = {
  h1: { fontSize: '2.4rem' },
  h2: { fontSize: '2rem' },
  h3: { fontSize: '1.8rem' },
  h4: { fontSize: '1.6rem' },
  h5: { fontSize: '1.4rem' },
  h6: { fontSize: '1.2rem' },
};

export default function ForkChallenge(props) {
  const [challengeSelected, setChallengeSelected] = useState(false);
  const [selectedChallenge, setSelectedChallenge] = useState(null);

  const pages = [
    {
      name: 'Groups',
      href: '/groups',
      current: false,
    },
    {
      name: 'classroom',
      click: () => window.location.reload(),
    },
    {
      name: 'New Assignment',
      click: () => props.setDisplay(false),
      current: false,
    },
    {
      name: 'Fork Challenge',
      href: '#',
      current: true,
    },
  ];

  function updateSelectionState(_status, data) {
    setChallengeSelected(true);
    setSelectedChallenge(data);
  }

  return (
    <>
      <Head>
        <title>Create - CTFGuide</title>
      </Head>
      <StandardNav />

      <main style={styles}>
        <ChallengeBreadcrumb homeHref="/groups" pages={pages} />

        <div className="mx-auto mt-10 max-w-7xl">
          {challengeSelected && selectedChallenge ? (
            <Editor
              id={selectedChallenge.id}
              title={selectedChallenge.title}
              creator={selectedChallenge.creator}
              assignmentInfo={props}
            />
          ) : (
            <ChallengeSelectView updateChallenge={updateSelectionState} />
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
