import { MessageSquare, Sparkles, Home, Users, ShieldCheck, ArrowRight, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '@components/common/Button';

export default function EmptyChat() {
  return (
    <div className="flex flex-col items-center justify-center h-full p-6 sm:p-10 text-center overflow-y-auto">
      {/* Hero Badge & Heading */}
      <div className="max-w-md flex flex-col items-center">
        <div className="relative mb-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-primary/20 via-primary/10 to-indigo-500/5 border border-primary/20 flex items-center justify-center text-primary shadow-sm">
            <MessageSquare className="w-8 h-8" aria-hidden="true" />
          </div>
          <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center shadow-xs">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
        </div>

        <h3 className="text-xl font-bold text-text tracking-tight mb-2">
          Your Conversations Hub
        </h3>
        <p className="text-sm text-text-muted leading-relaxed mb-6">
          Select a chat on the left to start messaging, or connect with verified roommates and hosts in Greater Noida.
        </p>
      </div>

      {/* 3 Quick Action Discovery Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 max-w-2xl w-full text-left mb-8">
        <Link
          to="/dashboard"
          className="group p-4 bg-card hover:bg-card/80 border border-border hover:border-primary/40 rounded-xl transition-all shadow-2xs hover:shadow-sm flex flex-col justify-between"
        >
          <div>
            <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-2.5">
              <Home className="w-4 h-4" />
            </div>
            <h4 className="text-sm font-semibold text-text group-hover:text-primary transition-colors">
              Find Rooms
            </h4>
            <p className="text-xs text-text-muted mt-1 leading-relaxed">
              Browse flats and shared spaces near Knowledge Park, Pari Chowk & Alpha.
            </p>
          </div>
          <div className="mt-3.5 flex items-center gap-1 text-xs font-medium text-primary">
            <span>Browse flats</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </Link>

        <Link
          to="/dashboard"
          className="group p-4 bg-card hover:bg-card/80 border border-border hover:border-primary/40 rounded-xl transition-all shadow-2xs hover:shadow-sm flex flex-col justify-between"
        >
          <div>
            <div className="w-9 h-9 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center mb-2.5">
              <Users className="w-4 h-4" />
            </div>
            <h4 className="text-sm font-semibold text-text group-hover:text-primary transition-colors">
              AI Roommates
            </h4>
            <p className="text-xs text-text-muted mt-1 leading-relaxed">
              Match with students based on study routines, cleanliness & habits.
            </p>
          </div>
          <div className="mt-3.5 flex items-center gap-1 text-xs font-medium text-primary">
            <span>View matches</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </Link>

        <div className="sm:col-span-2 lg:col-span-1 p-4 bg-card border border-border rounded-xl flex flex-col justify-between shadow-2xs">
          <div>
            <div className="w-9 h-9 rounded-lg bg-amber-500/10 text-amber-600 flex items-center justify-center mb-2.5">
              <Zap className="w-4 h-4" />
            </div>
            <h4 className="text-sm font-semibold text-text">
              Real-Time Messaging
            </h4>
            <p className="text-xs text-text-muted mt-1 leading-relaxed">
              Instant peer-to-peer delivery powered by WebSockets with live typing bubbles.
            </p>
          </div>
          <div className="mt-3.5 flex items-center gap-1.5 text-[11px] text-text-muted">
            <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
            <span>Socket connected</span>
          </div>
        </div>
      </div>

      {/* Safety Banner */}
      <div className="max-w-2xl w-full bg-card/60 border border-border/80 rounded-xl p-3.5 flex items-center justify-between gap-4 text-xs text-text-muted">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
          <span>Safety Tip: Always verify property photos and host identity before paying deposits.</span>
        </div>
        <Button size="xs" variant="ghost" as={Link} to="/dashboard">
          Go to Dashboard
        </Button>
      </div>
    </div>
  );
}
