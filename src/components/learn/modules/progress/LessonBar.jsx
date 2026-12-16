import { m } from 'framer-motion';

const TYPE_STYLE_MAP = {
  lab: 'bg-[#2b2b2b] hover:bg-[#3d3d3d] text-blue-400',
  task: 'bg-gradient-to-r from-yellow-600/90 to-yellow-700/80 text-white',
  final: 'bg-gradient-to-r from-green-600/90 to-green-700/80 text-white',
};

const LessonBar = ({ name, type = '' }) => {
  const normalizedType = String(type).toLowerCase();
  const typeStyles = TYPE_STYLE_MAP[normalizedType] || 'bg-[#2b2b2b]';

  return (
    <m.div
      whileHover={{ scale: 1.01 }}
      className={`${typeStyles} rounded-lg transition-colors duration-200 cursor-pointer`}
    >
      <div className="px-4 py-3 flex items-center justify-between">
        <h1 className="font-medium">{name}</h1>
        <span className="text-sm font-semibold">{String(type).toUpperCase()}</span>
      </div>
    </m.div>
  );
};

export default LessonBar;
