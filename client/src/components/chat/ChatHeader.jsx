import { ArrowLeft, ShieldCheck, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@utils/cn';

function OnlineDot({ isOnline }) {
  return (
    <span
      className={cn(
        'absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-background',
        isOnline ? 'bg-success' : 'bg-border'
      )}
      aria-label={isOnline ? 'Online' : 'Offline'}
    />
  );
}

export default function ChatHeader({ participant, onBack, showBack }) {
  if (!participant) return null;

  const { name, avatar, isOnline, compatibility, _id } = participant;
  const displayName = name || participant.fullName || 'Roommate';
  const initials = displayName?.[0]?.toUpperCase() ?? '?';

  return (
    <div className="flex items-center gap-3 px-4 h-16 border-b border-border bg-background shrink-0 shadow-2xs">
      {showBack && (
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to conversations"
          className="flex items-center justify-center w-8 h-8 -ml-1 rounded-lg text-text-muted hover:text-text hover:bg-card transition-all duration-200 cursor-pointer active:scale-[0.98]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        </button>
      )}

      <div className="relative shrink-0">
        <div className="w-10 h-10 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center overflow-hidden border border-border">
          {avatar ? (
            <img src={avatar} alt={displayName} className="w-full h-full object-cover" />
          ) : (
            <span className="text-sm font-semibold">{initials}</span>
          )}
        </div>
        <OnlineDot isOnline={isOnline ?? true} />
      </div>

      <div className="flex flex-col min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="text-sm font-bold text-text truncate leading-tight">{displayName}</span>
          <ShieldCheck className="w-3.5 h-3.5 text-primary shrink-0" />
        </div>
        <span className="text-xs text-text-muted leading-tight mt-0.5 flex items-center gap-2">
          <span className="text-success font-medium">● Active in Greater Noida</span>
          {compatibility != null && (
            <span className="text-primary font-semibold">({compatibility}% Harmony)</span>
          )}
        </span>
      </div>

      {_id && _id !== 'unknown' && (
        <Link
          to={`/user/${_id}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border border-border bg-card hover:bg-card/80 text-text transition-colors shrink-0"
        >
          <User className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">View Profile</span>
        </Link>
      )}
    </div>
  );
}
