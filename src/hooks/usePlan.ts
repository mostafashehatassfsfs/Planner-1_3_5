import { useState, useEffect, useRef } from 'react';
import { DailyPlan, Task } from '../types';
import { fetchDailyPlan, saveDailyPlan } from '../lib/plans';

export default function usePlan(userId: string | undefined = 'local', date: string) {
  const [plan, setPlan] = useState<DailyPlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  const planRef = useRef<DailyPlan | null>(null);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Sync ref with state
  useEffect(() => {
    planRef.current = plan;
  }, [plan]);

  // Load plan when date or userId changes
  useEffect(() => {
    // Flush any pending save for the previous date before loading the new one
    flushPendingSave();

    async function load() {
      setLoading(true);
      try {
        const data = await fetchDailyPlan(userId || 'local', date);
        setPlan(data);
        setSaveStatus('idle');
      } catch (err) {
        console.error('Error fetching plan:', err);
      } finally {
        setLoading(false);
      }
    }

    load();

    // Cleanup: flush on unmount
    return () => {
      flushPendingSave();
    };
  }, [userId, date]);

  // Immediately save the plan
  const saveNow = async (planToSave: DailyPlan) => {
    setSaving(true);
    setSaveStatus('saving');
    try {
      await saveDailyPlan(userId || 'local', planToSave);
      setSaveStatus('saved');
    } catch (err) {
      console.error('Failed to save plan:', err);
      setSaveStatus('error');
    } finally {
      setSaving(false);
    }
  };

  // Debounced save for text changes
  const triggerDebouncedSave = (updatedPlan: DailyPlan) => {
    setSaveStatus('saving');
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    saveTimeoutRef.current = setTimeout(() => {
      saveNow(updatedPlan);
    }, 500);
  };

  // Flush any pending timeout save immediately
  const flushPendingSave = () => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = null;
      if (planRef.current) {
        saveNow(planRef.current);
      }
    }
  };

  // State mutation functions (Pure and functional)
  const updateMainTaskText = (text: string) => {
    if (!plan) return;
    const updated = {
      ...plan,
      mainTask: { ...plan.mainTask, text },
    };
    setPlan(updated);
    triggerDebouncedSave(updated);
  };

  const toggleMainTaskComplete = () => {
    if (!plan) return;
    const updated = {
      ...plan,
      mainTask: { ...plan.mainTask, completed: !plan.mainTask.completed },
    };
    setPlan(updated);
    flushPendingSave(); // Checkbox toggles save immediately!
    saveNow(updated);
  };

  const updateImportantTaskText = (index: number, text: string) => {
    if (!plan) return;
    const updatedTasks = [...plan.importantTasks];
    updatedTasks[index] = { ...updatedTasks[index], text };
    const updated = {
      ...plan,
      importantTasks: updatedTasks,
    };
    setPlan(updated);
    triggerDebouncedSave(updated);
  };

  const toggleImportantTaskComplete = (index: number) => {
    if (!plan) return;
    const updatedTasks = [...plan.importantTasks];
    updatedTasks[index] = { ...updatedTasks[index], completed: !updatedTasks[index].completed };
    const updated = {
      ...plan,
      importantTasks: updatedTasks,
    };
    setPlan(updated);
    flushPendingSave(); // Checkbox toggles save immediately!
    saveNow(updated);
  };

  const updateSmallTaskText = (index: number, text: string) => {
    if (!plan) return;
    const updatedTasks = [...plan.smallTasks];
    updatedTasks[index] = { ...updatedTasks[index], text };
    const updated = {
      ...plan,
      smallTasks: updatedTasks,
    };
    setPlan(updated);
    triggerDebouncedSave(updated);
  };

  const toggleSmallTaskComplete = (index: number) => {
    if (!plan) return;
    const updatedTasks = [...plan.smallTasks];
    updatedTasks[index] = { ...updatedTasks[index], completed: !updatedTasks[index].completed };
    const updated = {
      ...plan,
      smallTasks: updatedTasks,
    };
    setPlan(updated);
    flushPendingSave(); // Checkbox toggles save immediately!
    saveNow(updated);
  };

  const updateNotes = (notes: string) => {
    if (!plan) return;
    const updated = {
      ...plan,
      notes,
    };
    setPlan(updated);
    triggerDebouncedSave(updated);
  };

  return {
    plan,
    loading,
    saving,
    saveStatus,
    updateMainTaskText,
    toggleMainTaskComplete,
    updateImportantTaskText,
    toggleImportantTaskComplete,
    updateSmallTaskText,
    toggleSmallTaskComplete,
    updateNotes,
    flushPendingSave,
  };
}
