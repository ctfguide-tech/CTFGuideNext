import { useRef, useState } from 'react';

export default function LessonNavbar({ lessonId }) {
  const [isImporting, setIsImporting] = useState(false);
  const importingRef = useRef(false);

  const handleImport = async () => {
    if (importingRef.current || isImporting) return;
    importingRef.current = true;
    try {
      setIsImporting(true);
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/lessons/import/${lessonId}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) throw new Error('Import failed');

      alert('Lesson imported successfully!');
    } catch (error) {
      console.error('Error importing lesson:', error);
      alert('Failed to import lesson');
    } finally {
      importingRef.current = false;
      setIsImporting(false);
    }
  };

  return (
    <nav className="bg-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            {/* Add your other navbar items here */}
          </div>
          <div className="flex items-center">
            <button
              type="button"
              onClick={handleImport}
              disabled={isImporting}
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
            >
              {isImporting ? 'Importing...' : 'Import Lesson'}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}