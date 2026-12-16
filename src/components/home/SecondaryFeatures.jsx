import { Tab } from '@headlessui/react';
import { ClipboardCheck, MonitorPlay, SquareTerminal } from 'lucide-react';
import styles from './Education.module.css';

const demos = [
  {
    name: 'AI grader',
    description:
      'Review an automatic grade and feedback for each lab submission.',
    video: '/aigrader.mp4',
    Icon: ClipboardCheck,
  },
  {
    name: 'Submission playback',
    description:
      'Replay a student’s terminal session to see where they got stuck.',
    video: '/videoproof.mp4',
    Icon: MonitorPlay,
  },
  {
    name: 'Virtual machines',
    description:
      'Students can open a cloud machine in their browser without installing software.',
    video: '/terminalproof.mp4',
    Icon: SquareTerminal,
  },
];

export function SecondaryFeatures() {
  return (
    <section
      id="secondary-features"
      className={styles.section}
      aria-labelledby="tools-heading"
    >
      <Tab.Group vertical as="div" className={styles.demos}>
        <div>
          <h2 id="tools-heading">Teaching tools</h2>
          <Tab.List aria-label="Teaching tool demos" className={styles.tabs}>
            {demos.map(({ name, description, Icon }) => (
              <Tab key={name} className={styles.tab}>
                <Icon size={22} aria-hidden="true" />
                <span>
                  <strong>{name}</strong>
                  {description}
                </span>
              </Tab>
            ))}
          </Tab.List>
        </div>
        <Tab.Panels>
          {demos.map(({ name, video }) => (
            <Tab.Panel key={name} tabIndex={-1}>
              <video
                aria-label={name + ' demo'}
                width={1920}
                height={1080}
                controls
                playsInline
                muted
                preload="metadata"
                src={video}
              >
                <a href={video}>Watch the {name} demo</a>
              </video>
            </Tab.Panel>
          ))}
        </Tab.Panels>
      </Tab.Group>
    </section>
  );
}
