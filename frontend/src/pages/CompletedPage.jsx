import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { TrainingCard } from '../components/TrainingCard';
import { CourseDetailModal } from '../components/CourseDetailModal';
import { RosterDrawer } from '../components/RosterDrawer';
import { getProgramCode } from '../utils/trainingHelpers';

export function CompletedPage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [trainings, setTrainings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCourseId, setSelectedCourseId] = useState(null);
  const [selectedCode, setSelectedCode] = useState('PRG-101');
  const [rosterTraining, setRosterTraining] = useState(null);

  const loadCompleted = useCallback(async () => {
    try {
      const res = await api.get('/trainings?status=COMPLETED');
      setTrainings(res.data.trainings || []);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to load completed programs', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadCompleted();
  }, [loadCompleted]);

  const selectedCourse = trainings.find((t) => t._id === selectedCourseId) || null;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-mono uppercase tracking-widest text-teal-400">
          Archive & Credentials
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-50">
          Completed Programs
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Review finished training cohorts and past workshop records.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {[1, 2].map((n) => (
            <div key={n} className="glass-card h-64 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : trainings.length === 0 ? (
        <div className="glass-panel rounded-2xl border-dashed p-12 text-center space-y-2">
          <CheckCircle2 className="h-8 w-8 text-teal-400 mx-auto" />
          <p className="text-sm text-zinc-200 font-medium">No completed programs yet</p>
          <p className="text-xs text-zinc-500">
            Finished training cohorts will appear here once marked completed.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {trainings.map((training, idx) => (
            <TrainingCard
              key={training._id}
              training={training}
              programCode={getProgramCode(training, idx)}
              role={user?.role}
              currentUserId={user?._id}
              onSelect={(t, code) => {
                setSelectedCourseId(t._id);
                setSelectedCode(code);
              }}
              onManageRoster={setRosterTraining}
            />
          ))}
        </div>
      )}

      <CourseDetailModal
        training={selectedCourse}
        programCode={selectedCode}
        role={user?.role}
        currentUserId={user?._id}
        onClose={() => setSelectedCourseId(null)}
        onManageRoster={setRosterTraining}
      />

      <RosterDrawer
        training={rosterTraining}
        onClose={() => setRosterTraining(null)}
        onUpdated={loadCompleted}
      />
    </div>
  );
}
