import React, { useState } from 'react';
import { Plus, Trash2, Upload, Users, Sparkles } from 'lucide-react';
import { useSmriti } from '../../context/SmritiContext';
import { SafeAvatar } from '../common/SafeAvatar';

export function MemoryVaultPanel() {
  const {
    state,
    addFamilyMember,
    deleteFamilyMember,
    addMemoryTopic,
    deleteMemoryTopic,
  } = useSmriti();

  // Add family member form
  const [name, setName] = useState('');
  const [relationship, setRelationship] = useState('');
  const [memoryNote, setMemoryNote] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');

  // Add approved topic form
  const [topicCategory, setTopicCategory] = useState('');
  const [topicValue, setTopicValue] = useState('');
  const [topicNotes, setTopicNotes] = useState('');

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !relationship.trim()) return;
    addFamilyMember({
      name: name.trim(),
      relationship: relationship.trim(),
      memoryNote: memoryNote.trim() || 'Beloved family member.',
      photoUrl: photoUrl.trim(),
    });
    setName('');
    setRelationship('');
    setMemoryNote('');
    setPhotoUrl('');
  };

  const handleAddTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topicCategory.trim() || !topicValue.trim()) return;
    addMemoryTopic({
      category: topicCategory.trim(),
      value: topicValue.trim(),
      notes: topicNotes.trim() || 'Safe, joyful conversation starter.',
    });
    setTopicCategory('');
    setTopicValue('');
    setTopicNotes('');
  };

  return (
    <div className="space-y-10">
      {/* Section 1: Family Memory Vault */}
      <section className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-[#14212E] flex items-center gap-2.5">
            <Users className="w-6 h-6 text-[#0F5C5C]" />
            <span>Family Memory Vault</span>
          </h2>
          <p className="text-sm text-[#43505E]">
            Photos and notes added here automatically update the Family Match game, Calm Mode
            slideshow, and Ask Saathi.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Existing Members */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {state.familyMembers.map((member) => (
              <div
                key={member.id}
                className="bg-white border border-[#E2D9C8] rounded-2xl p-4 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  <SafeAvatar
                    src={member.photoUrl}
                    alt={member.name}
                    name={member.name}
                    className="w-16 h-16 rounded-xl border border-[#E2D9C8]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-[#0F5C5C]">
                      {member.relationship}
                    </div>
                    <h3 className="text-base font-bold text-[#14212E] truncate">{member.name}</h3>
                    <p className="text-sm text-[#43505E] mt-1 line-clamp-3">
                      {member.memoryNote}
                    </p>
                  </div>
                </div>

                <div className="flex justify-end pt-2 border-t border-[#EFE7DA]">
                  <button
                    type="button"
                    onClick={() => deleteFamilyMember(member.id)}
                    className="text-xs font-semibold text-[#B91C1C] hover:underline inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Add Family Member Form */}
          <form
            onSubmit={handleAddMember}
            className="lg:col-span-5 bg-white border border-[#E2D9C8] rounded-2xl p-5 space-y-4"
          >
            <h3 className="text-lg font-bold text-[#14212E]">Add Family Member</h3>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#43505E]">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Kavita Sharma"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D7CBB7] text-sm focus:outline-none focus:border-[#0F5C5C]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#43505E]">Relationship</label>
              <input
                type="text"
                required
                value={relationship}
                onChange={(e) => setRelationship(e.target.value)}
                placeholder="e.g., Sister / Neighbour / Cousin"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D7CBB7] text-sm focus:outline-none focus:border-[#0F5C5C]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#43505E]">Warm Memory Note</label>
              <textarea
                rows={2}
                value={memoryNote}
                onChange={(e) => setMemoryNote(e.target.value)}
                placeholder="e.g., Visits every festival with homemade besan laddoos."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D7CBB7] text-sm focus:outline-none focus:border-[#0F5C5C]"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-[#43505E]">
                Photo Upload or Image URL
              </label>
              <div className="flex items-center gap-2">
                <label className="px-3.5 py-2 rounded-xl bg-[#E8F3F1] text-[#0F5C5C] border border-[#C6DDD9] text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 shrink-0">
                  <Upload className="w-4 h-4" />
                  <span>Upload Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
                <input
                  type="text"
                  value={photoUrl}
                  onChange={(e) => setPhotoUrl(e.target.value)}
                  placeholder="Or paste photo URL..."
                  className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#D7CBB7] text-xs focus:outline-none focus:border-[#0F5C5C]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full min-h-[44px] rounded-xl bg-[#0F5C5C] hover:bg-[#0B4747] text-white text-sm font-semibold flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Save to Memory Vault</span>
            </button>
          </form>
        </div>
      </section>

      {/* Section 2: Approved Memory Topics & Favorites */}
      <section className="space-y-6 pt-6 border-t border-[#E2D9C8]">
        <div>
          <h2 className="text-2xl font-bold text-[#14212E] flex items-center gap-2.5">
            <Sparkles className="w-6 h-6 text-[#0F5C5C]" />
            <span>Approved Memory Topics & Favorites</span>
          </h2>
          <p className="text-sm text-[#43505E]">
            Safe, joyful conversation starters used by Ask Saathi in Memory Conversations mode and
            Reminiscence Trivia.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-3">
            {state.memoryTopics.map((topic) => (
              <div
                key={topic.id}
                className="bg-white border border-[#E2D9C8] rounded-2xl p-4 flex items-start justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-[#0F5C5C]">
                    {topic.category}
                  </div>
                  <div className="text-base font-bold text-[#14212E]">{topic.value}</div>
                  <p className="text-sm text-[#43505E]">{topic.notes}</p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteMemoryTopic(topic.id)}
                  className="p-2 text-[#B91C1C] hover:bg-[#FEF2F2] rounded-lg shrink-0"
                  aria-label={`Remove ${topic.value}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleAddTopic}
            className="lg:col-span-5 bg-white border border-[#E2D9C8] rounded-2xl p-5 space-y-4"
          >
            <h3 className="text-lg font-bold text-[#14212E]">Add Approved Topic</h3>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#43505E]">Category</label>
              <input
                type="text"
                required
                value={topicCategory}
                onChange={(e) => setTopicCategory(e.target.value)}
                placeholder="e.g., Favourite Cricket Memory"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D7CBB7] text-sm focus:outline-none focus:border-[#0F5C5C]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#43505E]">Favourite Subject</label>
              <input
                type="text"
                required
                value={topicValue}
                onChange={(e) => setTopicValue(e.target.value)}
                placeholder="e.g., 1983 World Cup & Kapil Dev"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D7CBB7] text-sm focus:outline-none focus:border-[#0F5C5C]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#43505E]">Conversation Context</label>
              <textarea
                rows={2}
                value={topicNotes}
                onChange={(e) => setTopicNotes(e.target.value)}
                placeholder="e.g., Remembers listening to radio commentary with brothers."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D7CBB7] text-sm focus:outline-none focus:border-[#0F5C5C]"
              />
            </div>

            <button
              type="submit"
              className="w-full min-h-[44px] rounded-xl bg-[#0F5C5C] hover:bg-[#0B4747] text-white text-sm font-semibold flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Add Approved Topic</span>
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
