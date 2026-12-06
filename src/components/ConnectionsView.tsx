import React, { useState } from 'react';
import type { User } from 'firebase/auth';
import { Bookmark, Check, Flag, MessageCircle, RotateCcw, Trash2, X } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { buildDirectWhatsappUrl, buildIntroMessage } from '../lib/whatsapp';
import type {
  BlockedUserItem,
  InterestRecord,
  MarriageProfile,
  SentIntroRecord,
  ShortlistItem,
} from '../types';
import { ConnectionAlertsCard, type ConnectionAlertsStateProps } from './ConnectionAlertsCard';
import type { SafetyReportTarget } from './SafetyReportModal';

interface ConnectionsViewProps {
  user: User | null;
  myProfile: MarriageProfile | null;
  myWhatsapp: string;
  incomingInterests: InterestRecord[];
  outgoingInterests: InterestRecord[];
  sentIntros: SentIntroRecord[];
  shortlists: ShortlistItem[];
  blockedUsers: BlockedUserItem[];
  connectionAlerts: ConnectionAlertsStateProps;
  onSignIn: () => void;
  onAcceptInterest: (interest: InterestRecord) => Promise<void>;
  onDeclineInterest: (interest: InterestRecord) => Promise<void>;
  onRemoveShortlist: (targetId: string) => Promise<void>;
  onUnblockUser: (targetId: string) => Promise<void>;
  onOpenReport: (target: SafetyReportTarget) => void;
  onBrowseDiscover: () => void;
  onGoToBiodata: () => void;
}

type SubTab = 'received' | 'sent' | 'shortlisted' | 'blocked';

export const ConnectionsView: React.FC<ConnectionsViewProps> = ({
  user,
  myProfile,
  myWhatsapp,
  incomingInterests,
  outgoingInterests,
  sentIntros,
  shortlists,
  blockedUsers,
  connectionAlerts,
  onSignIn,
  onAcceptInterest,
  onDeclineInterest,
  onRemoveShortlist,
  onUnblockUser,
  onOpenReport,
  onBrowseDiscover,
  onGoToBiodata,
}) => {
  const [subTab, setSubTab] = useState<SubTab>('received');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState('');
  const { t, localizeOption } = useLanguage();

  const blockedSet = new Set(blockedUsers.map((b) => b.targetId));
  const visibleIncoming = incomingInterests.filter((i) => !blockedSet.has(i.fromUid));
  const visibleOutgoing = outgoingInterests.filter((i) => !blockedSet.has(i.toUid));
  const visibleSentIntros = sentIntros.filter((s) => !blockedSet.has(s.targetId));
  const visibleShortlists = shortlists.filter((s) => !blockedSet.has(s.targetId));

  if (!user) {
    return (
      <section className="max-w-xl mx-auto py-16 px-4 text-center">
        <div className="bg-white rounded-3xl border border-black/[0.06] p-8 shadow-sm">
          <h2 className="font-display text-2xl font-semibold text-[#1D1D1F] tracking-tight text-balance">
            {t('signInConnectionsTitle')}
          </h2>
          <p className="mt-3 text-sm text-[#6E6E73] leading-relaxed">
            {t('signInConnectionsBody')}
          </p>
          <button
            type="button"
            onClick={onSignIn}
            className="mt-6 min-h-[48px] px-6 py-3 rounded-xl bg-[#C81E4A] text-white text-sm font-medium hover:bg-[#AE1940] active:scale-[0.98] transition-all cursor-pointer"
          >
            {t('signInGoogle')}
          </button>
        </div>
      </section>
    );
  }

  const handleAccept = async (item: InterestRecord) => {
    setActionError('');
    if (!myWhatsapp) {
      setActionError(t('errAddWhatsappAccept'));
      return;
    }
    setBusyId(item.id);
    try {
      await onAcceptInterest(item);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : t('errUnableAccept'));
    } finally {
      setBusyId(null);
    }
  };

  const handleDecline = async (item: InterestRecord) => {
    setActionError('');
    setBusyId(item.id);
    try {
      await onDeclineInterest(item);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : t('errUnableDecline'));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="max-w-3xl mx-auto py-6 sm:py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#1D1D1F] tracking-tight">
            {t('connectionsTitle')}
          </h1>
          <p className="mt-1 text-sm text-[#6E6E73]">
            {t('connectionsSubtitle')}
          </p>
        </div>

        {/* Apple-style Segmented Control */}
        <div className="inline-flex flex-wrap items-center p-1 rounded-xl bg-[#F2F2F7] self-start">
          <button
            type="button"
            onClick={() => setSubTab('received')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
              subTab === 'received'
                ? 'bg-white text-[#1D1D1F] shadow-sm'
                : 'text-[#6E6E73] hover:text-[#1D1D1F]'
            }`}
          >
            {t('tabReceived')} ({visibleIncoming.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('sent')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
              subTab === 'sent'
                ? 'bg-white text-[#1D1D1F] shadow-sm'
                : 'text-[#6E6E73] hover:text-[#1D1D1F]'
            }`}
          >
            {t('tabSent')} ({visibleOutgoing.length + visibleSentIntros.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('shortlisted')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
              subTab === 'shortlisted'
                ? 'bg-white text-[#1D1D1F] shadow-sm'
                : 'text-[#6E6E73] hover:text-[#1D1D1F]'
            }`}
          >
            {t('tabShortlisted')} ({visibleShortlists.length})
          </button>
          {blockedUsers.length > 0 && (
            <button
              type="button"
              onClick={() => setSubTab('blocked')}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                subTab === 'blocked'
                  ? 'bg-white text-[#1D1D1F] shadow-sm'
                  : 'text-[#6E6E73] hover:text-[#1D1D1F]'
              }`}
            >
              {t('tabBlocked')} ({blockedUsers.length})
            </button>
          )}
        </div>
      </div>

      <ConnectionAlertsCard variant="banner" {...connectionAlerts} />

      {actionError && (
        <div className="rounded-2xl bg-[#C81E4A]/8 border border-[#C81E4A]/20 px-4 py-3 flex items-center justify-between gap-3 text-xs text-[#C81E4A]">
          <span>{actionError}</span>
          <button
            type="button"
            onClick={onGoToBiodata}
            className="font-semibold underline whitespace-nowrap cursor-pointer"
          >
            {t('updateMyBiodata')}
          </button>
        </div>
      )}

      {subTab === 'received' && (
        <div className="space-y-3">
          {visibleIncoming.length === 0 ? (
            <EmptyBox
              title={t('emptyReceivedTitle')}
              description={t('emptyReceivedBody')}
              actionLabel={t('editMyBiodata')}
              onAction={onGoToBiodata}
            />
          ) : (
            visibleIncoming.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-3xl border border-black/[0.06] p-5 shadow-[0_2px_10px_rgba(0,0,0,0.02)] space-y-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-display text-base font-semibold text-[#1D1D1F]">
                      {item.fromName}
                    </h3>
                    <p className="text-xs text-[#6E6E73] mt-0.5">{item.fromSummary}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-[#6E6E73]">
                      {localizeOption(item.status)}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenReport({
                          uid: item.fromUid,
                          fullName: item.fromName,
                          isMember: true,
                        })
                      }
                      aria-label={`${t('reportOrBlockTooltip')}: ${item.fromName}`}
                      title={t('reportOrBlockTooltip')}
                      className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl text-[#86868B] hover:text-[#C81E4A] hover:bg-[#F2F2F7] transition-colors cursor-pointer"
                    >
                      <Flag className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-[#424245] leading-relaxed">“{item.introMessage}”</p>

                {item.status === 'pending' && (
                  <div className="flex items-center gap-2 pt-2">
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => handleAccept(item)}
                      className="min-h-[44px] flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#15803D] px-4 py-2 text-xs font-medium text-white hover:bg-[#166534] transition-colors disabled:opacity-60 cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                      {t('acceptShareBtn')}
                    </button>
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => handleDecline(item)}
                      className="min-h-[44px] px-4 py-2 rounded-xl border border-black/10 text-xs font-medium text-[#6E6E73] hover:bg-[#F2F2F7] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                      {t('declineBtn')}
                    </button>
                  </div>
                )}

                {item.status === 'accepted' && item.fromWhatsapp && (
                  <a
                    href={buildDirectWhatsappUrl(
                      item.fromWhatsapp,
                      buildIntroMessage({ fullName: item.fromName, city: '' }, myProfile, t('brandName'))
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#15803D] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#166534] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    {t('chatOnWhatsappWith')} ({item.fromWhatsapp})
                  </a>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {subTab === 'sent' && (
        <div className="space-y-3">
          {visibleOutgoing.length === 0 && visibleSentIntros.length === 0 ? (
            <EmptyBox
              title={t('emptySentTitle')}
              description={t('emptySentBody')}
              actionLabel={t('browseMatchesBtn')}
              onAction={onBrowseDiscover}
            />
          ) : (
            <>
              {visibleOutgoing.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-3xl border border-black/[0.06] p-5 shadow-[0_2px_10px_rgba(0,0,0,0.02)] space-y-3"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-display text-base font-semibold text-[#1D1D1F]">
                        {item.toName}
                      </h3>
                      <p className="text-xs text-[#6E6E73] mt-0.5">{item.toSummary}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-medium ${
                          item.status === 'accepted'
                            ? 'text-[#15803D]'
                            : item.status === 'declined'
                            ? 'text-[#C81E4A]'
                            : 'text-[#6E6E73]'
                        }`}
                      >
                        {localizeOption(item.status)}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onOpenReport({
                            uid: item.toUid,
                            fullName: item.toName,
                            isMember: true,
                          })
                        }
                        aria-label={`${t('reportOrBlockTooltip')}: ${item.toName}`}
                        title={t('reportOrBlockTooltip')}
                        className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl text-[#86868B] hover:text-[#C81E4A] hover:bg-[#F2F2F7] transition-colors cursor-pointer"
                      >
                        <Flag className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-[#424245]">“{item.introMessage}”</p>
                  {item.status === 'accepted' && item.toWhatsapp && (
                    <a
                      href={buildDirectWhatsappUrl(
                        item.toWhatsapp,
                        buildIntroMessage({ fullName: item.toName, city: '' }, myProfile, t('brandName'))
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#15803D] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#166534] transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      {t('openWhatsappChat')} ({item.toWhatsapp})
                    </a>
                  )}
                </div>
              ))}

              {visibleSentIntros.map((intro) => (
                <div
                  key={intro.targetId}
                  className="bg-white rounded-3xl border border-black/[0.06] p-5 shadow-[0_2px_10px_rgba(0,0,0,0.02)] space-y-2"
                >
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="font-display text-base font-semibold text-[#1D1D1F]">
                      {intro.targetName}
                    </h3>
                    <span className="text-xs text-[#6E6E73]">
                      {intro.targetCity} · {t('whatsappSharedTag')}
                    </span>
                  </div>
                  <p className="text-sm text-[#424245]">“{intro.introMessage}”</p>
                </div>
              ))}
            </>
          )}
        </div>
      )}

      {subTab === 'shortlisted' && (
        <div className="space-y-3">
          {visibleShortlists.length === 0 ? (
            <EmptyBox
              title={t('emptyShortlistTitle')}
              description={t('emptyShortlistBody')}
              actionLabel={t('browseMatchesBtn')}
              onAction={onBrowseDiscover}
            />
          ) : (
            visibleShortlists.map((item) => (
              <div
                key={item.targetId}
                className="bg-white rounded-3xl border border-black/[0.06] p-4 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-2xl bg-[#F2F2F7] overflow-hidden shrink-0 flex items-center justify-center">
                    {item.targetPhotoUrl ? (
                      <img
                        src={item.targetPhotoUrl}
                        alt={item.targetName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <Bookmark className="w-4 h-4 text-[#C81E4A]" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display text-sm font-semibold text-[#1D1D1F] truncate">
                      {item.targetName}
                    </h3>
                    <p className="text-xs text-[#6E6E73] truncate">{item.targetSummary}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveShortlist(item.targetId)}
                  aria-label={`Remove ${item.targetName} from shortlist`}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#6E6E73] hover:text-[#C81E4A] hover:bg-[#F2F2F7] transition-colors shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {subTab === 'blocked' && (
        <div className="space-y-3">
          {blockedUsers.length === 0 ? (
            <EmptyBox
              title={t('emptyBlockedTitle')}
              description={t('emptyBlockedBody')}
              actionLabel={t('browseMatchesBtn')}
              onAction={onBrowseDiscover}
            />
          ) : (
            blockedUsers.map((item) => (
              <div
                key={item.targetId}
                className="bg-white rounded-3xl border border-black/[0.06] p-4 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <h3 className="font-display text-sm font-semibold text-[#1D1D1F] truncate">
                    {item.targetName}
                  </h3>
                  <p className="text-xs text-[#6E6E73]">{t('hiddenFromFeedDesc')}</p>
                </div>
                <button
                  type="button"
                  disabled={busyId === item.targetId}
                  onClick={async () => {
                    setActionError('');
                    setBusyId(item.targetId);
                    try {
                      await onUnblockUser(item.targetId);
                    } catch (err) {
                      setActionError(err instanceof Error ? err.message : t('errUnableUnblock'));
                    } finally {
                      setBusyId(null);
                    }
                  }}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl border border-black/10 text-xs font-medium text-[#1D1D1F] hover:bg-[#F2F2F7] transition-colors inline-flex items-center gap-1.5 shrink-0 disabled:opacity-50 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {t('unblockBtn')}
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </section>
  );
};

const EmptyBox: React.FC<{
  title: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
}> = ({ title, description, actionLabel, onAction }) => (
  <div className="bg-white rounded-3xl border border-black/[0.06] p-8 text-center">
    <h3 className="font-display text-lg font-semibold text-[#1D1D1F]">{title}</h3>
    <p className="mt-2 text-sm text-[#6E6E73] max-w-md mx-auto leading-relaxed">{description}</p>
    <button
      type="button"
      onClick={onAction}
      className="mt-5 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1D1D1F] text-white text-xs font-medium hover:bg-[#333336] transition-colors cursor-pointer"
    >
      {actionLabel}
    </button>
  </div>
);
