import { useState } from 'react';
import SpaceBackground from './components/SpaceBackground';
import GradeSelect from './screens/GradeSelect';
import ModuleMap from './screens/ModuleMap';
import ActivityPlayer from './screens/ActivityPlayer';
import useProgress from './hooks/useProgress';
import { grade3Data } from './data/grade3';
import { conceptConnections } from './data/conceptConnections';

export default function App() {
  const [screen, setScreen] = useState('gradeSelect'); // 'gradeSelect' | 'moduleMap' | 'activityPlayer'
  const [selectedActivityId, setSelectedActivityId] = useState(null);

  // Initialize progress hook
  const {
    progress,
    completeActivity,
    isActivityUnlocked,
    isModuleUnlocked,
    resetProgress,
  } = useProgress();

  // (Blockly blocks/generators are initialized inside BlocklyWorkspace on first inject)

  // Find the currently selected activity object
  const currentActivity = selectedActivityId
    ? grade3Data.flatMap((m) => m.activities).find((a) => a.id === selectedActivityId)
    : null;

  // Determine if it is the last activity in its module
  const currentModule = currentActivity
    ? grade3Data.find((m) => m.activities.some((a) => a.id === selectedActivityId))
    : null;
  const isLastInModule = currentModule && currentActivity
    ? currentModule.activities[currentModule.activities.length - 1].id === selectedActivityId
    : false;

  const handleSelectGrade = (gradeNum) => {
    if (gradeNum === 3) {
      setScreen('moduleMap');
    }
  };

  const handleSelectActivity = (activityId) => {
    setSelectedActivityId(activityId);
    setScreen('activityPlayer');
  };

  const handleActivityComplete = (activityId, stars, hintsUsed) => {
    // Record completion in progress hook
    completeActivity(activityId, stars, hintsUsed);

    // Auto-advance to the next activity if available
    const allActivities = grade3Data.flatMap((m) => m.activities);
    const currentIndex = allActivities.findIndex((a) => a.id === activityId);
    if (currentIndex >= 0 && currentIndex < allActivities.length - 1) {
      const nextActivity = allActivities[currentIndex + 1];
      setSelectedActivityId(nextActivity.id);
    } else {
      // Return to map if it was the last activity
      setScreen('moduleMap');
      setSelectedActivityId(null);
    }
  };

  return (
    <div style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden' }}>
      {/* Absolute space background layer */}
      <SpaceBackground />

      {/* Screen container */}
      <div style={{ position: 'relative', zIndex: 1, width: '100%', height: '100%' }}>
        {screen === 'gradeSelect' && (
          <GradeSelect onSelectGrade={handleSelectGrade} />
        )}

        {screen === 'moduleMap' && (
          <ModuleMap
            progress={progress}
            modules={grade3Data}
            onSelectActivity={handleSelectActivity}
            onBack={() => setScreen('gradeSelect')}
            isActivityUnlocked={isActivityUnlocked}
            isModuleUnlocked={isModuleUnlocked}
          />
        )}

        {screen === 'activityPlayer' && currentActivity && (
          <ActivityPlayer
            key={currentActivity.id}
            activity={currentActivity}
            onBackToMap={() => {
              setScreen('moduleMap');
              setSelectedActivityId(null);
            }}
            onActivityComplete={handleActivityComplete}
            isLastInModule={isLastInModule}
            conceptData={conceptConnections[currentActivity.conceptConnection]}
          />
        )}
      </div>
    </div>
  );
}
