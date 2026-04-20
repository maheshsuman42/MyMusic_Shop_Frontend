import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Edit2, PlusCircle, Trash2, Plus, ArrowRight } from 'lucide-react';

interface ProductModalProps {
  isOpen: boolean;
  editingId: string | null;
  formData: any;
  setFormData: (data: any) => void;
  imageUrls: string[];
  currentUrl: string;
  setCurrentUrl: (url: string) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onAddImageUrl: () => void;
  onRemoveImage: (idx: number) => void;
  isLoading: boolean;
}

export default function ProductModal({
  isOpen,
  editingId,
  formData,
  setFormData,
  imageUrls,
  currentUrl,
  setCurrentUrl,
  onClose,
  onSubmit,
  onFileUpload,
  onAddImageUrl,
  onRemoveImage,
  isLoading
}: ProductModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-md" 
          />
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 30 }}
            className="relative w-full max-w-2xl bg-card border border-white/10 rounded-[2.5rem] p-8 md:p-12 glass shadow-2xl overflow-y-auto max-h-[90vh]"
          >
            <button 
              onClick={onClose} 
              className="absolute top-6 right-6 p-2 hover:bg-muted rounded-full"
            >
              <X />
            </button>

            <h2 className="text-3xl font-display font-bold mb-10 flex items-center gap-3">
              {editingId ? <Edit2 className="text-primary" /> : <PlusCircle className="text-primary" />} 
              {editingId ? 'Edit' : 'New'} <span className="text-primary">Instrument</span>
            </h2>

            <form onSubmit={onSubmit} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Name</label>
                  <input 
                    type="text" required
                    className="w-full bg-muted/30 border border-white/10 rounded-xl px-5 py-3.5 focus:border-primary outline-none"
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Category</label>
                  <select 
                    className="w-full bg-muted/30 border border-white/10 rounded-xl px-5 py-3.5 focus:border-primary outline-none"
                    value={formData.category}
                    onChange={e => setFormData({...formData, category: e.target.value})}
                  >
                    <option>Guitar</option>
                    <option>Piano</option>
                    <option>Drums</option>
                    <option>Keyboard</option>
                    <option>Flute</option>
                    <option>Accessories</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Price (₹)</label>
                  <input 
                    type="number" step="0.01" required
                    className="w-full bg-muted/30 border border-white/10 rounded-xl px-5 py-3.5 focus:border-primary outline-none"
                    value={formData.price}
                    onChange={e => setFormData({...formData, price: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Stock</label>
                  <input 
                    type="number" required
                    className="w-full bg-muted/30 border border-white/10 rounded-xl px-5 py-3.5 focus:border-primary outline-none"
                    value={formData.stock}
                    onChange={e => setFormData({...formData, stock: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Description</label>
                <textarea 
                  required
                  className="w-full h-32 bg-muted/30 border border-white/10 rounded-xl px-5 py-3.5 focus:border-primary outline-none resize-none"
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                />
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Product Images</label>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  {imageUrls.map((src, idx) => (
                    <div key={idx} className="aspect-square relative rounded-xl overflow-hidden group border border-white/10 bg-muted/20">
                      <img src={src} className="w-full h-full object-cover" onError={(e: any) => e.target.src = 'https://via.placeholder.com/400?text=Invalid+URL'} />
                      <button 
                        type="button"
                        onClick={() => onRemoveImage(idx)}
                        className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}
                  <label className="aspect-square rounded-xl border-2 border-dashed border-white/10 hover:border-primary/50 transition-all flex flex-col items-center justify-center cursor-pointer group bg-muted/5">
                    <Plus className="text-muted-foreground group-hover:text-primary mb-2" size={24} />
                    <span className="text-[10px] uppercase font-bold text-muted-foreground group-hover:text-primary">Upload File</span>
                    <input type="file" multiple accept="image/*" className="hidden" onChange={onFileUpload} />
                  </label>
                </div>

                <div className="flex gap-2">
                  <input 
                    type="url" 
                    placeholder="Or enter image URL..."
                    className="flex-grow bg-muted/30 border border-white/10 rounded-xl px-5 py-3.5 focus:border-primary outline-none"
                    value={currentUrl}
                    onChange={e => setCurrentUrl(e.target.value)}
                    onKeyPress={e => e.key === 'Enter' && (e.preventDefault(), onAddImageUrl())}
                  />
                  <button 
                    type="button" 
                    onClick={onAddImageUrl}
                    className="px-6 py-3.5 bg-muted hover:bg-muted/50 rounded-xl font-bold transition-colors"
                  >
                    Add
                  </button>
                </div>
              </div>

              <button 
                type="submit" 
                disabled={isLoading}
                className="w-full py-5 bg-primary text-black font-bold rounded-2xl hover:scale-[1.02] transition-all flex items-center justify-center gap-2 group disabled:opacity-50"
              >
                {isLoading ? 'Uploading & Processing...' : (
                  <>Save Product <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" /></>
                )}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
