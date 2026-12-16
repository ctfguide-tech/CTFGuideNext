import { Dialog } from '@headlessui/react';

const TOOLTIP_LEVELS = [
  { max: 3, emoji: '🌱', message: 'Starting small!' },
  { max: 7, emoji: '⭐', message: 'Good balance!' },
  { max: 12, emoji: '🚀', message: 'Ambitious!' },
  { max: 16, emoji: '🔥', message: 'Dedicated!' },
  { max: Infinity, emoji: '💪', message: 'Beast mode!' },
];

const TIME_CONFIG = {
  Morning: {
    emoji: '🌅',
    gradient: 'from-amber-400 to-orange-500',
    hoverGradient: 'from-amber-500 to-orange-600',
  },
  Afternoon: {
    emoji: '☀️',
    gradient: 'from-blue-400 to-blue-500',
    hoverGradient: 'from-blue-500 to-blue-600',
  },
  Evening: {
    emoji: '🌆',
    gradient: 'from-orange-400 to-red-500',
    hoverGradient: 'from-orange-500 to-red-600',
  },
  'Late Night': {
    emoji: '🌙',
    gradient: 'from-gray-900 to-black',
    hoverGradient: 'from-indigo-500 to-violet-600',
  },
};

const PRACTICE_TIMES = ['Morning', 'Afternoon', 'Evening', 'Late Night'];

function getTooltipConfig(hours) {
  return TOOLTIP_LEVELS.find((level) => hours <= level.max) || TOOLTIP_LEVELS[4];
}

export function OnboardingScheduleStep({
  containerRef,
  selectedSkill,
  hoursPerWeek,
  onHoursChange,
  onSliderActiveChange,
  showTooltip,
  selectedTime,
  onTimeChange,
  selectedStyle,
  onLearningStyleChange,
  emailReminders,
  onEmailRemindersChange,
  browserNotifications,
  onBrowserNotificationsChange,
  isSaving,
  onBack,
  onComplete,
}) {
  const tooltipConfig = getTooltipConfig(hoursPerWeek);
  const progressPercent = ((hoursPerWeek - 1) / 19) * 100;

  return (
    <div ref={containerRef}>
      <div>
        <Dialog.Title as="h1" className="text-2xl leading-6 text-white">
          Set Your Learning Schedule
        </Dialog.Title>
        <div className="mt-2">
          <p className="text-sm text-neutral-300">
            Based on your {selectedSkill} skill level, let&apos;s create a personalized practice schedule.
          </p>

          <div className="mt-8">
            <div className="space-y-8">
              {/* Time Commitment Slider */}
              <div>
                <label
                  htmlFor="onboarding-hours-range"
                  className="block text-white text-lg mb-4"
                >
                  How many hours can you commit per week?
                </label>
                <div className="relative">
                  <input
                    id="onboarding-hours-range"
                    type="range"
                    min="1"
                    max="20"
                    value={hoursPerWeek}
                    className="w-full h-2 rounded-lg appearance-none cursor-pointer bg-neutral-700"
                    onChange={(e) => onHoursChange(parseInt(e.target.value, 10))}
                    onMouseDown={() => onSliderActiveChange(true)}
                    onMouseUp={() => onSliderActiveChange(false)}
                    onMouseLeave={() => onSliderActiveChange(false)}
                    onTouchStart={() => onSliderActiveChange(true)}
                    onTouchEnd={() => onSliderActiveChange(false)}
                    style={{
                      background: `linear-gradient(to right, #3b82f6 ${progressPercent}%, #404040 ${progressPercent}%)`,
                    }}
                  />
                  <div
                    className={`absolute -top-14 transform -translate-x-1/2 transition-opacity duration-500 ${
                      showTooltip ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
                    } pointer-events-none z-50`}
                    style={{
                      left: `${progressPercent}%`,
                      transition: 'left 0s, opacity 0.5s, transform 0.5s',
                    }}
                  >
                    <div className="bg-blue-500 text-white px-3 py-2 rounded-lg text-sm whitespace-nowrap shadow-lg">
                      <div className="flex items-center gap-2">
                        <span className="text-xl animate-bounce" aria-hidden="true">
                          {tooltipConfig.emoji}
                        </span>
                        <div className="flex flex-col">
                          <span className="font-medium">
                            {hoursPerWeek} {hoursPerWeek === 1 ? 'hour' : 'hours'}
                          </span>
                          <span className="text-xs opacity-90">{tooltipConfig.message}</span>
                        </div>
                      </div>
                    </div>
                    <div className="w-2 h-2 bg-blue-500 rotate-45 absolute -bottom-1 left-1/2 transform -translate-x-1/2" />
                  </div>
                  <div className="flex justify-between text-sm text-neutral-400 mt-4">
                    <span>1 hour</span>
                    <span>10 hours</span>
                    <span>20 hours</span>
                  </div>
                </div>
              </div>

              {/* Preferred Practice Times */}
              <div>
                <h2 className="text-white text-lg mb-4">When do you prefer to practice?</h2>
                <div className="flex flex-wrap gap-3">
                  {PRACTICE_TIMES.map((time) => (
                    <button
                      key={time}
                      type="button"
                      onClick={() => onTimeChange(time)}
                      className={`px-6 py-2 rounded-full text-sm font-medium transition-transform duration-300 flex items-center gap-2 shadow-lg transform hover:scale-105 ${
                        selectedTime === time
                          ? `bg-gradient-to-r ${TIME_CONFIG[time].gradient} text-white`
                          : `bg-neutral-700 text-neutral-300 ${TIME_CONFIG[time].hoverGradient}`
                      }`}
                    >
                      <span className="text-lg" aria-hidden="true">
                        {TIME_CONFIG[time].emoji}
                      </span>
                      {time}
                    </button>
                  ))}
                </div>
              </div>

              {/* Learning Style */}
              <div>
                <h2 className="text-white text-lg mb-4">Choose your learning style</h2>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => onLearningStyleChange('structured')}
                    className="group relative p-4 rounded-lg border-2 border-neutral-700 transition-colors duration-300 cursor-not-allowed opacity-75 text-left"
                  >
                    <div className="absolute top-2 right-2">
                      <span className="bg-neutral-600 text-xs font-medium text-neutral-200 px-2 py-1 rounded-full">
                        Coming Soon
                      </span>
                    </div>
                    <div className="relative">
                      <h3 className="text-white font-medium">Structured Learning</h3>
                      <p className="text-sm text-neutral-400 mt-1">
                        Follow a guided curriculum with clear progression
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onLearningStyleChange('flexible')}
                    className={`group relative p-4 rounded-lg border-2 transition-colors duration-300 cursor-pointer overflow-hidden text-left ${
                      selectedStyle === 'flexible'
                        ? 'border-blue-500 bg-blue-500/10'
                        : 'border-neutral-700 hover:border-neutral-600'
                    }`}
                  >
                    <div
                      className={`absolute inset-0 transition-opacity duration-300 ${
                        selectedStyle === 'flexible'
                          ? 'opacity-100'
                          : 'opacity-0 group-hover:opacity-100'
                      }`}
                    >
                      <div className="absolute inset-0 translate-x-[-100%] group-hover:translate-x-[100%] bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-1000" />
                    </div>
                    <div className="relative">
                      <h3 className="text-white font-medium">Flexible Learning</h3>
                      <p className="text-sm text-neutral-400 mt-1">
                        Choose challenges based on your interests
                      </p>
                    </div>
                  </button>
                </div>
              </div>

              {/* Reminder Preferences */}
              <div>
                <h2 className="text-white text-lg mb-4">Would you like practice reminders?</h2>
                <div className="flex items-center space-x-4">
                  <label htmlFor="onboarding-email-reminders" className="flex items-center space-x-2">
                    <input
                      id="onboarding-email-reminders"
                      type="checkbox"
                      checked={emailReminders}
                      className="form-checkbox h-5 w-5 text-blue-600 rounded bg-neutral-700 border-neutral-600"
                      onChange={(e) => onEmailRemindersChange(e.target.checked)}
                    />
                    <span className="text-neutral-300">Email reminders</span>
                  </label>
                  <label htmlFor="onboarding-browser-notifications" className="flex items-center space-x-2">
                    <input
                      id="onboarding-browser-notifications"
                      type="checkbox"
                      className="form-checkbox h-5 w-5 text-blue-600 rounded bg-neutral-700 border-neutral-600"
                      checked={browserNotifications}
                      onChange={(e) => onBrowserNotificationsChange(e.target.checked)}
                    />
                    <span className="text-neutral-300">Browser notifications</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="relative mt-8 mb-6 overflow-hidden rounded-lg">
        <div className="absolute inset-0">
          <div
            style={{
              backgroundImage: `
                linear-gradient(to right, rgba(55, 65, 81, 0.1) 1px, transparent 1px),
                linear-gradient(to bottom, rgba(55, 65, 81, 0.1) 1px, transparent 1px)
              `,
              backgroundSize: '24px 24px',
              maskImage: 'linear-gradient(to bottom, transparent, black)',
              WebkitMaskImage: 'linear-gradient(to bottom, transparent, black)',
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-neutral-800 via-neutral-800/80 to-transparent" />
        </div>
      </div>

      <div className="mt-8 flex justify-end space-x-3">
        <button
          type="button"
          className="inline-flex justify-center rounded-md border border-neutral-600 px-4 py-2 text-sm font-medium text-neutral-300 hover:bg-neutral-700 focus:outline-none transition-colors duration-300"
          onClick={onBack}
        >
          Back
        </button>
        <button
          type="button"
          disabled={isSaving}
          className="inline-flex justify-center rounded-md bg-blue-600 px-6 py-2 text-sm font-medium text-white hover:bg-blue-500 focus:outline-none transition-colors duration-300 disabled:opacity-60"
          onClick={onComplete}
        >
          Start Learning
        </button>
      </div>
    </div>
  );
}
