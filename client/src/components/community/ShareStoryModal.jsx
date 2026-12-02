import React, { useState } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import Input from '../common/Input';
import Select from '../common/Select';
import Textarea from '../common/Textarea';
import { Sparkles, ImagePlus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const PARTNER_SHELTERS = [
  'Delhi Paws Haven',
  'Bangalore Pet Sanctuary',
  'Mumbai Hope Rescue',
  'Pune Animal Rescue',
  'Chandigarh Animal Welfare',
  'Hyderabad Happy Tails',
  'Jaipur Royal Paws',
  'Independent Street Rescue'
];

const SAMPLE_PHOTOS = [
  {
    label: 'Happy Indie Dog',
    url: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&q=80&w=700'
  },
  {
    label: 'Adopted Cat',
    url: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=700'
  },
  {
    label: 'Golden Smile',
    url: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&q=80&w=700'
  }
];

const ShareStoryModal = ({ isOpen, onClose, onSubmitStory }) => {
  const { user } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    author_name: user?.name || '',
    city: user?.location || 'Delhi NCR',
    pet_name: '',
    pet_breed: '',
    adopted_date: 'October 2026',
    shelter_name: PARTNER_SHELTERS[0],
    category: 'Before & After Transformations',
    title: '',
    content: '',
    tags: '#HappyTails, #AdoptDontShop',
    before_image_url: '',
    after_image_url: SAMPLE_PHOTOS[0].url
  });

  const handleFilePreview = (field, file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setForm((prev) => ({ ...prev, [field]: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.pet_name.trim() || !form.title.trim() || !form.content.trim()) {
      setError('Please enter your pet name, story title, and experience.');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      await Promise.all([
        onSubmitStory({
          ...form,
          author_name: form.author_name.trim() || user?.name || 'PetVerse Adopter'
        }),
        new Promise((resolve) => setTimeout(resolve, 600))
      ]);
      setForm({
        author_name: user?.name || '',
        city: user?.location || 'Delhi NCR',
        pet_name: '',
        pet_breed: '',
        adopted_date: 'October 2026',
        shelter_name: PARTNER_SHELTERS[0],
        category: 'Before & After Transformations',
        title: '',
        content: '',
        tags: '#HappyTails, #AdoptDontShop',
        before_image_url: '',
        after_image_url: SAMPLE_PHOTOS[0].url
      });
      onClose();
    } catch (err) {
      console.error('Story creation failed:', err);
      setError('Could not publish your story. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Share Your Happy Tail"
      subtitle="Inspire other families to choose ethical shelter adoption"
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Your Name"
            placeholder="e.g. Rahul Sharma"
            value={form.author_name}
            onChange={(e) => setForm({ ...form, author_name: e.target.value })}
          />
          <Input
            label="City"
            placeholder="e.g. Chandigarh"
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Pet Name *"
            required
            placeholder="e.g. Leo"
            value={form.pet_name}
            onChange={(e) => setForm({ ...form, pet_name: e.target.value })}
          />
          <Input
            label="Species / Breed *"
            required
            placeholder="e.g. Indie Dog / Tabby Cat"
            value={form.pet_breed}
            onChange={(e) => setForm({ ...form, pet_breed: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Input
            label="Gotcha Day / Adopted Date"
            placeholder="e.g. October 2025"
            value={form.adopted_date}
            onChange={(e) => setForm({ ...form, adopted_date: e.target.value })}
          />
          <Select
            label="Shelter / Rescue Name"
            value={form.shelter_name}
            onChange={(e) => setForm({ ...form, shelter_name: e.target.value })}
            options={PARTNER_SHELTERS.map((s) => ({ value: s, label: s }))}
          />
          <Select
            label="Story Category"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            options={[
              { value: 'Before & After Transformations', label: 'Transformation' },
              { value: 'Puppies & Kittens', label: 'Puppies & Kittens' },
              { value: 'Senior Dogs & Cats', label: 'Senior Dogs & Cats' },
              { value: 'Adoption Milestones', label: 'Adoption Milestones' }
            ]}
          />
        </div>

        <Input
          label="Story Headline *"
          required
          placeholder="e.g. From street survivor to our little shadow!"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />

        <Textarea
          label="Your Adoption Experience *"
          required
          rows={3}
          placeholder="Tell the community how your rescue settled in, milestones achieved, and tips for new adopters..."
          value={form.content}
          onChange={(e) => setForm({ ...form, content: e.target.value })}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-2xl bg-cream-50 border border-cream-300">
          <div className="space-y-1.5">
            <Input
              label="Rescue Day Photo (Before - Optional)"
              placeholder="Paste image URL or upload below"
              value={form.before_image_url}
              onChange={(e) => setForm({ ...form, before_image_url: e.target.value })}
            />
            <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-brand-700 cursor-pointer hover:underline">
              <ImagePlus className="w-3.5 h-3.5" />
              <span>Upload Rescue Photo</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFilePreview('before_image_url', e.target.files?.[0])}
              />
            </label>
          </div>

          <div className="space-y-1.5">
            <Input
              label="Forever Home Photo (After) *"
              required
              placeholder="Paste image URL or upload below"
              value={form.after_image_url}
              onChange={(e) => setForm({ ...form, after_image_url: e.target.value })}
            />
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-700 cursor-pointer hover:underline">
                <ImagePlus className="w-3.5 h-3.5" />
                <span>Upload Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleFilePreview('after_image_url', e.target.files?.[0])}
                />
              </label>
              {SAMPLE_PHOTOS.map((sample) => (
                <button
                  key={sample.label}
                  type="button"
                  onClick={() => setForm({ ...form, after_image_url: sample.url })}
                  className="text-[10px] font-semibold px-2 py-0.5 rounded bg-cream-200 hover:bg-cream-300 text-charcoal-800 cursor-pointer"
                >
                  {sample.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <Input
          label="Hashtags (comma separated)"
          placeholder="#IndieLove, #GotchaDay, #AdoptDontShop"
          value={form.tags}
          onChange={(e) => setForm({ ...form, tags: e.target.value })}
        />

        <div className="pt-3 border-t border-cream-200 flex justify-end gap-3">
          <Button variant="ghost" size="md" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="md"
            loading={submitting}
            icon={Sparkles}
          >
            Publish Happy Tail
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default ShareStoryModal;
