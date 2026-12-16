import { m } from 'framer-motion';
import { Fragment, useState, useEffect } from 'react';
import Link from 'next/link';
import { Dialog, Transition } from '@headlessui/react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { fetchJson } from '@/utils/request';
import { safeJsonParse } from '@/utils/formatters';
import { useRouter } from 'next/router';
import UpNext from './UpNext';
import { ProBenefitLink } from '@/components/nav/UpgradeProLink';

function parseModuleContent(content) {
  if (Array.isArray(content)) return content;
  if (typeof content !== 'string' || !content) return [];
  const parsed = safeJsonParse(content, []);
  return Array.isArray(parsed) ? parsed : [];
}

const STATUS_STYLE_MAP = {
  Completed: 'bg-green-500/20 text-green-400',
  'In Progress': 'bg-blue-500/20 text-blue-400',
  'Not Started': 'bg-gray-500/20 text-gray-400',
};

const ModuleCard = ({ title, description, progress, content, currentPage, id, onCardClick }) => {
  const parsedContent = parseModuleContent(content);
  const previewPages = parsedContent.slice(0, 4);
  const hasMorePages = parsedContent.length > 4;

  const status = progress === 100 ? 'Completed' : progress > 0 ? 'In Progress' : 'Not Started';
  const statusClasses = STATUS_STYLE_MAP[status] || STATUS_STYLE_MAP['Not Started'];
  const clampedScale = Math.max(0, Math.min(1, Number(progress || 0) / 100));

  return (
    <m.div
      whileHover={{ scale: 1.02 }}
      className="group relative p-6 rounded-2xl bg-[#1c1c1c] border border-[#2b2b2b] hover:border-[#3d3d3d] transition-colors duration-300"
    >
      <button
        type="button"
        aria-label={`Open ${title} module`}
        onClick={() => onCardClick({ id, title, description, content, currentPage })}
        className="absolute inset-0 z-0 rounded-2xl cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      <div className="relative z-10 pointer-events-none flex flex-col h-full">
        <div className="mb-6">
          <h3 className="text-2xl font-bold text-white mb-2">{title}</h3>
          <p className="text-gray-400">{description}</p>
        </div>

        <div className="pointer-events-auto space-y-2 mb-6">
          {previewPages.map((page, index) => (
            <Link
              key={page.id || page.title}
              href={`/learn/${id}?page=${index + 1}`}
              className="flex items-center justify-between p-2 rounded-lg bg-[#2b2b2b]/50 hover:bg-[#2b2b2b] transition-colors"
            >
              <div className="flex items-center space-x-2">
                <span
                  className={`w-2 h-2 rounded-full ${
                    index <= currentPage ? 'bg-green-500' : 'bg-gray-500'
                  }`}
                />
                <span className="text-sm text-gray-300">{page.title}</span>
              </div>
            </Link>
          ))}

          {hasMorePages && (
            <div className="flex items-center justify-center p-2 rounded-lg bg-[#2b2b2b]/30 text-gray-400 text-sm">
              +{parsedContent.length - 4} more pages...
            </div>
          )}
        </div>

        <div className="mt-auto space-y-4">
          <div className="w-full bg-[#2b2b2b] rounded-full h-1.5 overflow-hidden">
            <m.div
              className="h-full w-full origin-left bg-green-500 rounded-full"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: clampedScale }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            />
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-400">{progress}% Complete</span>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusClasses}`}>
              {status}
            </span>
          </div>
        </div>
      </div>
    </m.div>
  );
};

const ModuleSlideOver = ({ module, open, setOpen }) => {
  const router = useRouter();
  const parsedContent = parseModuleContent(module?.content);

  const handlePageClick = (pageIndex) => {
    router.push(`/learn/${module.id}?page=${pageIndex + 1}`);
    setOpen(false);
  };

  return (
    <Transition.Root show={open} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={setOpen}>
        <Transition.Child
          as={Fragment}
          enter="ease-in-out duration-500"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in-out duration-500"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/30 transition-opacity" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-hidden">
          <div className="absolute inset-0 overflow-hidden">
            <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
              <Transition.Child
                as={Fragment}
                enter="transform transition ease-in-out duration-500"
                enterFrom="translate-x-full"
                enterTo="translate-x-0"
                leave="transform transition ease-in-out duration-500"
                leaveFrom="translate-x-0"
                leaveTo="translate-x-full"
              >
                <Dialog.Panel className="pointer-events-auto w-screen max-w-md">
                  <div className="flex h-full flex-col overflow-y-scroll bg-[#1c1c1c] shadow-xl">
                    <div className="px-6 pt-6 pb-4">
                      <div className="flex items-start justify-between">
                        <Dialog.Title className="text-2xl font-bold text-white">
                          {module?.title}
                        </Dialog.Title>
                        <button
                          type="button"
                          aria-label="Close module details"
                          className="relative rounded-md text-gray-400 hover:text-gray-300"
                          onClick={() => setOpen(false)}
                        >
                          <XMarkIcon className="h-6 w-6" aria-hidden="true" />
                        </button>
                      </div>
                      <p className="mt-4 text-gray-400">{module?.description}</p>
                    </div>
                    <div className="border-t border-[#2b2b2b]">
                      <div className="px-6 py-4">
                        <h3 className="text-lg font-semibold text-white mb-4">All Pages</h3>
                        <div className="space-y-3">
                          {parsedContent.map((page, index) => (
                            <button
                              type="button"
                              key={page.id || page.title}
                              className="w-full text-left p-4 rounded-lg bg-[#2b2b2b] hover:bg-[#3d3d3d] transition-colors cursor-pointer"
                              onClick={() => handlePageClick(index)}
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-3">
                                  <span
                                    className={`w-2 h-2 rounded-full ${
                                      index <= module?.currentPage ? 'bg-green-500' : 'bg-gray-500'
                                    }`}
                                  />
                                  <span className="text-gray-300">{page.title}</span>
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
};

const ModuleLayout = () => {
  const [selectedModule, setSelectedModule] = useState(null);
  const [isSlideOverOpen, setIsSlideOverOpen] = useState(false);
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    const fetchModules = async () => {
      try {
        const result = await fetchJson(`${process.env.NEXT_PUBLIC_API_URL}/lessons/published`, {
          includeAuth: true,
          signal: controller.signal,
        });

        if (!cancelled && result.ok && Array.isArray(result.data?.lessons)) {
          const transformedModules = result.data.lessons.map((lesson) => {
            const parsedContent = parseModuleContent(lesson.content);
            const userProgress = lesson.progress?.[0];
            const currentPage = userProgress?.currentPage || 0;
            const percentage = userProgress?.percentage || 0;

            return {
              id: lesson.id,
              title: lesson.title,
              description: lesson.description || 'No description available',
              content: parsedContent,
              currentPage,
              progress: percentage,
              status: percentage > 0 ? 'In Progress' : 'Not Started',
            };
          });
          setModules(transformedModules);
        }
      } catch (error) {
        if (error?.name !== 'AbortError') {
          console.error('Error fetching modules:', error);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchModules();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  const findNextLesson = (items) => {
    return items.find((item) => item.progress < 100) || items[0];
  };

  const handleModuleClick = (moduleData) => {
    setSelectedModule(moduleData);
    setIsSlideOverOpen(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin text-4xl">⚙️</div>
      </div>
    );
  }

  return (
    <div className="mt-2">
      <UpNext nextLesson={findNextLesson(modules)} />
      <div className="mb-8 mt-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <h2 className="text-3xl font-bold text-white">Learning Modules</h2>
        {modules.length > 0 && (
          <ProBenefitLink>Run lesson and challenge terminals together with Pro</ProBenefitLink>
        )}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...modules].reverse().map((module) => (
          <ModuleCard key={module.id} {...module} onCardClick={handleModuleClick} />
        ))}
        <m.div
          whileHover={{ scale: 1.02 }}
          className="group relative p-6 rounded-2xl bg-[#1c1c1c] border border-[#2b2b2b] hover:border-[#3d3d3d] transition-colors duration-300"
        >
          <div className="flex flex-col h-full">
            <h3 className="text-2xl font-bold text-white mb-2">More Lessons Coming Soon</h3>
            <p className="text-gray-400">This feature is in beta.</p>
            <p className="text-gray-400 mt-4">
              Fun Fact: You can actually create your own lessons and share them with the community.{' '}
              <br />
              <br />
              <Link href="/create" className="text-blue-500 hover:text-blue-600 mt-4">
                Visit the create page to get started.
              </Link>
            </p>
          </div>
        </m.div>
      </div>

      <ModuleSlideOver
        module={selectedModule}
        open={isSlideOverOpen}
        setOpen={setIsSlideOverOpen}
      />
    </div>
  );
};

export default ModuleLayout;