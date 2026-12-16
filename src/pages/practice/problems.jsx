import { ProblemSetCards } from '@/components/practice/GoToCreate';
import ProblemSetCard from '@/components/practice/ProblemSetCard';
import { PracticeShell } from '@/components/shared/PracticeShell';

const PROBLEM_SETS = [
  {
    name: 'Cryptography',
    description:
      'Cryptography deals with algorithms to secure info. Encryption/decryption are the foundation of cybersecurity.',
    category: 'cryptography',
  },
  {
    name: 'Forensics',
    description:
      'Sometimes, secrets are hidden in plain site. Can you crack these challenges?',
    category: 'forensics',
  },
  {
    name: 'Web',
    description:
      'Cryptography deals with algorithms to secure info. Encryption/decryption are the foundation of cybersecurity.',
    category: 'web',
  },
];

export default function ProblemsPage() {
  return (
    <PracticeShell pageTitle="Problem Sets - CTFGuide" heading="Problem Sets">
      <div className="w-3/4">
        <ProblemSetCards />
      </div>
      {PROBLEM_SETS.map((setInfo) => (
        <div
          key={setInfo.category}
          className="mb-16 mr-4 overflow-hidden rounded-lg border-2 border-[#323232] shadow-lg"
        >
          <h2 className="mt-4 text-center text-3xl font-bold tracking-tight text-gray-100">
            {setInfo.name}
          </h2>
          <p className="mt-2 py-2 text-center text-gray-200">{setInfo.description}</p>
          <div className="border-2 border-[#212121]">
            <ProblemSetCard categoryName={setInfo.category} />
          </div>
        </div>
      ))}
    </PracticeShell>
  );
}
