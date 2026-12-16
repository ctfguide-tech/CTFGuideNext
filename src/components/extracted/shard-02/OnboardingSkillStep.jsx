import { Dialog } from '@headlessui/react';
import { GraduationCap, Code, Terminal } from 'lucide-react';

const SKILL_OPTIONS = [
  {
    id: 'beginner',
    title: 'Beginner',
    description:
      'New to cybersecurity? Start here to learn CTF basics and fundamental concepts.',
    gradient: 'from-green-600 to-green-800 hover:from-green-500 hover:to-green-700',
    Icon: GraduationCap,
  },
  {
    id: 'intermediate',
    title: 'Intermediate',
    description:
      'Familiar with CTFs? Enhance your skills with more complex challenges and tools.',
    gradient: 'from-blue-600 to-blue-800 hover:from-blue-500 hover:to-blue-700',
    Icon: Code,
  },
  {
    id: 'advanced',
    title: 'Advanced',
    description:
      'Expert-level challenges covering advanced exploitation, forensics, and reverse engineering.',
    gradient: 'from-purple-600 to-purple-800 hover:from-purple-500 hover:to-purple-700',
    Icon: Terminal,
  },
];

export function OnboardingSkillStep({ containerRef, onSelectSkill, onClose }) {
  return (
    <div ref={containerRef}>
      <div className="pb-10">
        <Dialog.Title as="h1" className="text-2xl leading-6 text-white">
          Welcome to CTFGuide!
        </Dialog.Title>
        <div className="mt-2">
          <p className="text-sm text-neutral-300">
            Let&apos;s try to make the best out of your learning experience.
          </p>

          <div>
            <h2 className="text-white text-lg mt-4">
              What would you say your skill level is?
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mt-4">
              {SKILL_OPTIONS.map(({ id, title, description, gradient, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectSkill(id)}
                  className={`group relative bg-gradient-to-br ${gradient} p-4 rounded-lg transition-colors duration-300 cursor-pointer overflow-hidden text-left`}
                >
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="absolute inset-0 translate-x-[-100%] group-hover:translate-x-[100%] bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-1000" />
                  </div>
                  <div className="relative">
                    <div className="flex items-center gap-2 mb-2">
                      <Icon className="w-5 h-5 text-white" aria-hidden="true" />
                      <span className="text-lg font-semibold text-white">{title}</span>
                    </div>
                    <p className="text-sm text-neutral-200 mt-2">{description}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end space-x-3 hidden">
          <button
            type="button"
            className="inline-flex justify-center rounded-md border border-transparent bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 focus:outline-none"
            onClick={onClose}
          >
            Let&apos;s get started!
          </button>
        </div>
      </div>
    </div>
  );
}
