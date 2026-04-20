import { useState } from 'react';
import React from 'react';
import { api } from '../services/api';
import { motion } from 'motion/react';
import { Send, CheckCircle2, Phone, Mail, MapPin, MessageSquare } from 'lucide-react';
import { useUI } from '../App';
import { Link } from 'react-router-dom';

export default function Contact() {
  const { setIsChatOpen } = useUI();
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', subject: 'Support', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate 10-digit phone
    const phoneDigits = formData.phone.replace(/\D/g, '');
    if (phoneDigits.length !== 10) {
      alert('Please enter a valid 10-digit phone number');
      return;
    }

    setIsSubmitting(true);
    try {
      await api.createSupportTicket({ ...formData, phone: phoneDigits });
      setIsSuccess(true);
      setFormData({ name: '', email: '', phone: '', subject: 'Support', message: '' });
    } catch (err) {
      alert('Failed to send message');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-20 lg:py-32">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-display font-bold mb-4">Contact <span className="text-primary">Support</span></h1>
        <p className="text-muted-foreground">Our instrument specialists are here to help you.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8 mb-12">
        <div className="bg-card p-8 rounded-3xl border border-white/5 text-center space-y-3">
          <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto text-primary">
            <Phone size={24} />
          </div>
          <h4 className="font-bold">Call Us</h4>
          <p className="text-sm text-muted-foreground">9005552233</p>
          <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Mon-Fri, 9am - 6pm</p>
        </div>
        <div className="bg-card p-8 rounded-3xl border border-white/5 text-center space-y-3">
          <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto text-primary">
            <Mail size={24} />
          </div>
          <h4 className="font-bold">Email Us</h4>
          <p className="text-sm text-muted-foreground">support@vibrato.com</p>
          <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">24/7 Support Response</p>
        </div>
        <div className="bg-card p-8 rounded-3xl border border-white/5 text-center space-y-3">
          <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto text-primary">
            <MapPin size={24} />
          </div>
          <h4 className="font-bold">Visit Us</h4>
          <p className="text-sm text-muted-foreground">123 Rhythm Ave, NY</p>
          <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Master Technicians On Site</p>
        </div>
      </div>

      <div className="bg-card rounded-3xl border border-white/5 p-8 md:p-12 shadow-2xl relative overflow-hidden">
        <div className="mb-12 border-b border-white/10 pb-8">
          <h2 className="text-xl font-bold mb-4">How to use Support</h2>
          <div className="grid md:grid-cols-2 gap-8 text-sm">
            <div className="space-y-2">
              <p className="font-bold text-primary flex items-center gap-2"><Send size={14} /> 1. Send an Inquiry</p>
              <p className="text-muted-foreground">Fill out the form below with your details. Our specialists will review and reply within 24 hours.</p>
            </div>
            <div className="space-y-2">
              <p className="font-bold text-primary flex items-center gap-2"><MessageSquare size={14} /> 2. Live Chat</p>
              <p className="text-muted-foreground">For urgent matters, use the floating chat icon in the bottom right corner of any page.</p>
            </div>
          </div>
        </div>

        {isSuccess ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-12"
          >
            <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 size={40} className="text-primary" />
            </div>
            <h3 className="text-2xl font-bold mb-2">Message Sent!</h3>
            <p className="text-muted-foreground mb-8">We've received your request and will get back to you within 24 hours.</p>
            <div className="flex flex-col md:flex-row gap-4 justify-center">
              <button 
                onClick={() => setIsSuccess(false)}
                className="px-8 py-3 bg-white text-black font-bold rounded-xl hover:bg-muted transition-colors text-sm"
              >
                Send Another Message
              </button>
              <Link to="/" className="px-8 py-3 border border-white/10 rounded-xl hover:bg-muted transition-colors font-bold text-sm">
                Back to Home
              </Link>
            </div>
          </motion.div>
        ) : (
          <div className="space-y-8">
            <div className="flex flex-col md:flex-row gap-4 p-6 bg-primary/10 rounded-3xl border border-primary/20 items-center justify-between text-center md:text-left">
              <div className="space-y-1">
                <h4 className="font-bold text-lg">Need an instant answer?</h4>
                <p className="text-sm text-muted-foreground">Try our live chat for immediate assistance with your gear.</p>
              </div>
              <button 
                type="button"
                onClick={() => setIsChatOpen(true)}
                className="px-8 py-3 bg-primary text-black font-bold rounded-xl hover:scale-105 active:scale-95 transition-all text-sm whitespace-nowrap"
              >
                Open Live Chat
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs uppercase font-bold text-muted-foreground ml-1">Your Name</label>
                <input 
                  required
                  type="text" 
                  className="w-full bg-muted/30 border border-white/5 rounded-xl px-5 py-3 outline-none focus:border-primary transition-colors"
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs uppercase font-bold text-muted-foreground ml-1">Email Address</label>
                <input 
                  required
                  type="email" 
                  className="w-full bg-muted/30 border border-white/5 rounded-xl px-5 py-3 outline-none focus:border-primary transition-colors"
                  placeholder="john@example.com"
                  value={formData.email}
                  onChange={e => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs uppercase font-bold text-muted-foreground ml-1">Phone Number</label>
                <input 
                  required
                  type="tel" 
                  className="w-full bg-muted/30 border border-white/5 rounded-xl px-5 py-3 outline-none focus:border-primary transition-colors"
                  placeholder="e.g. 9005552233"
                  value={formData.phone}
                  onChange={e => {
                    const val = e.target.value.replace(/\D/g, '').slice(0, 10);
                    setFormData({ ...formData, phone: val });
                  }}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs uppercase font-bold text-muted-foreground ml-1">Subject</label>
              <select 
                className="w-full bg-muted/30 border border-white/5 rounded-xl px-5 py-3 outline-none focus:border-primary transition-colors"
                value={formData.subject}
                onChange={e => setFormData({ ...formData, subject: e.target.value })}
              >
                <option value="Support">General Support</option>
                <option value="Order">Order Status</option>
                <option value="Product">Product Inquiry</option>
                <option value="Technical">Technical Issue</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs uppercase font-bold text-muted-foreground ml-1">Your Message</label>
              <textarea 
                required
                rows={5}
                className="w-full bg-muted/30 border border-white/5 rounded-xl px-5 py-3 outline-none focus:border-primary transition-colors resize-none"
                placeholder="How can we help you?"
                value={formData.message}
                onChange={e => setFormData({ ...formData, message: e.target.value })}
              />
            </div>

            <button 
              disabled={isSubmitting}
              className="w-full py-4 bg-primary text-black font-bold rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 group disabled:opacity-50"
            >
              {isSubmitting ? 'Sending...' : (
                <>
                  Send Message <Send size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                </>
              )}
            </button>
          </form>
          </div>
        )}
      </div>
    </div>
  );
}
