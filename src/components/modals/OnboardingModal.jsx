import { Dialog, Transition } from '@headlessui/react';
import { Fragment, useState, useEffect, useRef } from 'react';
import { keyframes } from '@emotion/react';
import request from '@/utils/request';
import { OnboardingSkillStep } from '@/components/extracted/shard-02/OnboardingSkillStep';
import { OnboardingScheduleStep } from '@/components/extracted/shard-02/OnboardingScheduleStep';

const moveGrid = keyframes`
  0% {
    transform: translateY(0);
  }
  100% {
    transform: translateY(-24px);
  }
`;

export default function OnboardingModal({ isOpen, onClose }) {
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedSkill, setSelectedSkill] = useState(null);
  const [hoursPerWeek, setHoursPerWeek] = useState(8);
  const [selectedTime, setSelectedTime] = useState('Morning');
  const [selectedStyle, setSelectedStyle] = useState('flexible');
  const [emailReminders, setEmailReminders] = useState(true);
  const [browserNotifications, setBrowserNotifications] = useState(true);
  const [isSliderActive, setIsSliderActive] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const [contentHeight, setContentHeight] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const savingRef = useRef(false);
  const page1Ref = useRef(null);
  const page2Ref = useRef(null);

  useEffect(() => {
    let timeout;
    if (!isSliderActive) {
      timeout = setTimeout(() => {
        setShowTooltip(false);
      }, 800);
    } else {
      setShowTooltip(true);
    }
    return () => clearTimeout(timeout);
  }, [isSliderActive]);

  useEffect(() => {
    const updateHeight = () => {
      const currentRef = currentPage === 1 ? page1Ref.current : page2Ref.current;
      if (currentRef) {
        const originalPosition = currentRef.style.position;
        const originalWidth = currentRef.style.width;

        currentRef.style.position = 'relative';
        currentRef.style.width = '100%';

        const height = currentRef.offsetHeight;

        currentRef.style.position = originalPosition;
        currentRef.style.width = originalWidth;

        setContentHeight(height);
      }
    };

    const timeoutId = setTimeout(updateHeight, 50);
    window.addEventListener('resize', updateHeight);

    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('resize', updateHeight);
    };
  }, [currentPage]);

  const handleSkillSelect = (skill) => {
    setSelectedSkill(skill);
    setCurrentPage(2);
  };

  const saveChanges = async () => {
    const data = {
      skill: selectedSkill,
      hoursPerWeek,
      timePreference: selectedTime,
      learningStyle: selectedStyle,
    };

    try {
      const response = await request(
        `${process.env.NEXT_PUBLIC_API_URL}/account/savePreferences`,
        'POST',
        data
      );
      if (!response) {
        console.error('Failed to save preferences');
      }
    } catch (error) {
      console.error('An error occurred while saving preferences:', error);
    }
  };

  const handleBrowserNotifications = async (checked) => {
    if (!checked) {
      setBrowserNotifications(false);
      return;
    }
    if (!('Notification' in window)) {
      return;
    }

    try {
      const permission = await Notification.requestPermission();
      setBrowserNotifications(permission === 'granted');
      if (permission === 'granted') {
        new Notification('CTFGuide Notifications Enabled', {
          body: "You'll receive practice reminders here!",
        });
      }
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      setBrowserNotifications(false);
    }
  };

  const handleComplete = async () => {
    if (savingRef.current || isSaving) return;
    savingRef.current = true;
    setIsSaving(true);
    try {
      await saveChanges();
      onClose();
    } finally {
      savingRef.current = false;
      setIsSaving(false);
    }
  };

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel
                className="w-full max-w-7xl transform overflow-hidden rounded-2xl bg-neutral-800 mx-auto px-20 py-14 text-left align-middle shadow-xl transition-[opacity,transform] relative"
                style={{ minHeight: Math.max(contentHeight + 112, 400) }}
              >
                <div className="absolute inset-0 pointer-events-none">
                  <div
                    className="h-full w-full"
                    style={{
                      backgroundImage: `
                        linear-gradient(to right, rgba(55, 65, 81, 0.1) 1px, transparent 1px),
                        linear-gradient(to bottom, rgba(55, 65, 81, 0.1) 1px, transparent 1px)
                      `,
                      backgroundSize: '24px 24px',
                      maskImage: 'linear-gradient(to top, black, transparent)',
                      WebkitMaskImage: 'linear-gradient(to top, black, transparent)',
                      animation: `${moveGrid} 2s linear infinite`,
                    }}
                  />
                </div>
                <div className="relative">
                  <Transition
                    show={currentPage === 1}
                    enter="transition-[opacity,transform] duration-300 ease-out delay-300"
                    enterFrom="opacity-0 translate-x-8"
                    enterTo="opacity-100 translate-x-0"
                    leave="transition-[opacity,transform] duration-300 ease-in"
                    leaveFrom="opacity-100 translate-x-0"
                    leaveTo="opacity-0 -translate-x-8"
                    className="absolute w-full"
                  >
                    <OnboardingSkillStep
                      containerRef={page1Ref}
                      onSelectSkill={handleSkillSelect}
                      onClose={onClose}
                    />
                  </Transition>

                  <Transition
                    show={currentPage === 2}
                    enter="transition-[opacity,transform] duration-300 ease-out delay-300"
                    enterFrom="opacity-0 translate-x-8"
                    enterTo="opacity-100 translate-x-0"
                    leave="transition-[opacity,transform] duration-300 ease-in"
                    leaveFrom="opacity-100 translate-x-0"
                    leaveTo="opacity-0 -translate-x-8"
                    className="absolute w-full"
                  >
                    <OnboardingScheduleStep
                      containerRef={page2Ref}
                      selectedSkill={selectedSkill}
                      hoursPerWeek={hoursPerWeek}
                      onHoursChange={setHoursPerWeek}
                      onSliderActiveChange={setIsSliderActive}
                      showTooltip={showTooltip}
                      selectedTime={selectedTime}
                      onTimeChange={setSelectedTime}
                      selectedStyle={selectedStyle}
                      onLearningStyleChange={setSelectedStyle}
                      emailReminders={emailReminders}
                      onEmailRemindersChange={setEmailReminders}
                      browserNotifications={browserNotifications}
                      onBrowserNotificationsChange={handleBrowserNotifications}
                      isSaving={isSaving}
                      onBack={() => setCurrentPage(1)}
                      onComplete={handleComplete}
                    />
                  </Transition>
                </div>

                <div
                  className="transition-[height] duration-300 delay-300"
                  style={{ height: `${contentHeight}px` }}
                />
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}