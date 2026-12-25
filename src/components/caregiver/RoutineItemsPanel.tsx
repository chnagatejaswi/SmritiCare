import React, { useState } from 'react';
import { CalendarClock, CheckCircle2, Circle, MapPin, Plus, Trash2 } from 'lucide-react';
import { useSmriti } from '../../context/SmritiContext';
import type { RoutineTask } from '../../types/smriticare';

export function RoutineItemsPanel() {
  const {
    state,
    addRoutineTask,
    toggleRoutineTask,
    deleteRoutineTask,
    addItemLocation,
    deleteItemLocation,
  } = useSmriti();

  const [time, setTime] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<RoutineTask['category']>('medication');

  const [itemName, setItemName] = useState('');
  const [itemLocation, setItemLocation] = useState('');

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!time.trim() || !title.trim()) return;
    addRoutineTask({
      time: time.trim(),
      title: title.trim(),
      description: description.trim() || 'Daily gentle reminder.',
      category,
    });
    setTime('');
    setTitle('');
    setDescription('');
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName.trim() || !itemLocation.trim()) return;
    addItemLocation({
      item: itemName.trim(),
      location: itemLocation.trim(),
    });
    setItemName('');
    setItemLocation('');
  };

  return (
    <div className="space-y-10">
      {/* Daily Routine Scheduler */}
      <section className="space-y-5">
        <div>
          <h2 className="text-2xl font-bold text-[#14212E] flex items-center gap-2.5">
            <CalendarClock className="w-6 h-6 text-[#0F5C5C]" />
            <span>Daily Routine & Medication Schedule</span>
          </h2>
          <p className="text-sm text-[#43505E]">
            Patient Mode automatically displays only the current & next uncompleted tasks to
            prevent overwhelm.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-3">
            {state.routineTasks.map((task) => (
              <div
                key={task.id}
                className="bg-white border border-[#E2D9C8] rounded-2xl p-4 flex items-start justify-between gap-4"
              >
                <button
                  type="button"
                  onClick={() => toggleRoutineTask(task.id)}
                  className="flex items-start gap-3 text-left flex-1 min-w-0"
                >
                  {task.completed ? (
                    <CheckCircle2 className="w-6 h-6 text-[#0F5C5C] shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-6 h-6 text-[#A39887] shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#0F5C5C] tabular-nums">
                      {task.time} · {task.category}
                    </div>
                    <div
                      className={`text-base font-bold ${
                        task.completed ? 'line-through text-[#6B7682]' : 'text-[#14212E]'
                      }`}
                    >
                      {task.title}
                    </div>
                    <p className="text-sm text-[#43505E]">{task.description}</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => deleteRoutineTask(task.id)}
                  className="p-2 text-[#B91C1C] hover:bg-[#FEF2F2] rounded-lg shrink-0"
                  aria-label={`Delete ${task.title}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleAddTask}
            className="lg:col-span-5 bg-white border border-[#E2D9C8] rounded-2xl p-5 space-y-4"
          >
            <h3 className="text-lg font-bold text-[#14212E]">Add Routine Task</h3>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#43505E]">Time</label>
                <input
                  type="text"
                  required
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  placeholder="e.g., 04:00 PM"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D7CBB7] text-sm focus:outline-none focus:border-[#0F5C5C]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#43505E]">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as RoutineTask['category'])}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D7CBB7] text-sm focus:outline-none focus:border-[#0F5C5C]"
                >
                  <option value="medication">Medication</option>
                  <option value="meal">Meal / Tea</option>
                  <option value="walk">Walk / Exercise</option>
                  <option value="music">Music / Rest</option>
                  <option value="general">General</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#43505E]">Task Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Evening Glucose Check"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D7CBB7] text-sm focus:outline-none focus:border-[#0F5C5C]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#43505E]">Instructions</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g., Simple pillbox compartment or helpful cue."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D7CBB7] text-sm focus:outline-none focus:border-[#0F5C5C]"
              />
            </div>

            <button
              type="submit"
              className="w-full min-h-[44px] rounded-xl bg-[#0F5C5C] hover:bg-[#0B4747] text-white text-sm font-semibold flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Add Task to Schedule</span>
            </button>
          </form>
        </div>
      </section>

      {/* "Where Did I Keep It?" Item Logger */}
      <section className="space-y-5 pt-6 border-t border-[#E2D9C8]">
        <div>
          <h2 className="text-2xl font-bold text-[#14212E] flex items-center gap-2.5">
            <MapPin className="w-6 h-6 text-[#0F5C5C]" />
            <span>“Where Did I Keep It?” Item Logger</span>
          </h2>
          <p className="text-sm text-[#43505E]">
            Log spots of frequently misplaced essentials so Ask Saathi can answer instantly with
            patience.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-3">
            {state.itemLocations.map((entry) => (
              <div
                key={entry.id}
                className="bg-white border border-[#E2D9C8] rounded-2xl p-4 flex items-center justify-between gap-4"
              >
                <div>
                  <div className="text-base font-bold text-[#14212E]">{entry.item}</div>
                  <p className="text-sm text-[#43505E]">{entry.location}</p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteItemLocation(entry.id)}
                  className="p-2 text-[#B91C1C] hover:bg-[#FEF2F2] rounded-lg shrink-0"
                  aria-label={`Remove ${entry.item}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleAddItem}
            className="lg:col-span-5 bg-white border border-[#E2D9C8] rounded-2xl p-5 space-y-4"
          >
            <h3 className="text-lg font-bold text-[#14212E]">Log Item Location</h3>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#43505E]">Item Name</label>
              <input
                type="text"
                required
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                placeholder="e.g., Wristwatch / Wallet"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D7CBB7] text-sm focus:outline-none focus:border-[#0F5C5C]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#43505E]">Exact Location</label>
              <textarea
                rows={2}
                required
                value={itemLocation}
                onChange={(e) => setItemLocation(e.target.value)}
                placeholder="e.g., Wooden bowl on top of the study shelf."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D7CBB7] text-sm focus:outline-none focus:border-[#0F5C5C]"
              />
            </div>

            <button
              type="submit"
              className="w-full min-h-[44px] rounded-xl bg-[#0F5C5C] hover:bg-[#0B4747] text-white text-sm font-semibold flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Save Item Location</span>
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
