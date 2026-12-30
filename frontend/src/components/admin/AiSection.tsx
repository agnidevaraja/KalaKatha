import React, { useEffect, useMemo, useState } from 'react';
import { collection, collectionGroup, deleteDoc, doc, getDoc, orderBy, query } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { tag } from '../../lib/ui';
import { formatTime, readAll, toMessage, toQuestion, useLive, type ChatMessage } from './adminData';
import { ExportMenu, ListState, Panel, divider, muted, textLink, type SectionProps } from './AdminParts';
import { tableExports } from './adminExports';

const STEP = 60;

const REASONS = {
  ai_unavailable: 'The AI could not be reached',
  no_answer: 'The AI did not know',
};

const nameCache = new Map<string, string>();

/** Names of the people in the list. The chats only hold their account IDs. */
export function useNames(uids: string[]): Map<string, string> {
  const [names, setNames] = useState(nameCache);
  const key = [...new Set(uids)].sort().join(',');
  useEffect(() => {
    let isCurrent = true;
    const missing = key.split(',').filter((uid) => uid && !nameCache.has(uid));
    if (missing.length === 0) return;
    void Promise.all(
      missing.map(async (uid) => {
        try {
          const snap = await getDoc(doc(db, 'users', uid));
          nameCache.set(
            uid,
            snap.exists()
              ? (snap.data()?.name as string) || 'No name'
              : 'Someone whose account no longer exists'
          );
        } catch (err) {
          console.warn('[Admin] Could not look up chat author name:', err);
        }
      })
    ).then(() => {
      if (isCurrent) setNames(new Map(nameCache));
    });
    return () => {
      isCurrent = false;
    };
  }, [key]);
  return names;
}

/** Ask AI: what it could not answer, and the chats of members. */
export const AiSection: React.FC<SectionProps> = ({ isDark, say }) => {
  const [maxQuestions, setMaxQuestions] = useState(STEP);
  const [maxMessages, setMaxMessages] = useState(STEP);
  const questions = useLive(
    'questions',
    maxQuestions,
    () => query(collection(db, 'unanswered_questions'), orderBy('createdAt', 'desc')),
    toQuestion
  );
  const messages = useLive(
    'chat messages',
    maxMessages,
    () => query(collectionGroup(db, 'messages'), orderBy('timestamp', 'desc')),
    toMessage
  );
  const names = useNames(messages.items.map((m) => m.userId));

  const chats = useMemo(() => {
    const bySession = new Map<string, ChatMessage[]>();
    messages.items.forEach((m) => {
      const chatKey = m.path.split('/messages/')[0];
      bySession.set(chatKey, [m, ...(bySession.get(chatKey) ?? [])]);
    });
    return [...bySession.entries()];
  }, [messages.items]);

  return (
    <div className="space-y-6">
      <Panel
        isDark={isDark}
        title="Questions Ask AI could not answer"
        text="From members and guests, without any name. Email addresses, links and long numbers are taken out. After 90 days the questions are deleted by themselves."
        actions={
          <ExportMenu
            isDark={isDark}
            onResult={say}
            choices={tableExports(
              'kalakatha_unanswered_questions',
              ['Date', 'Question', 'Why'],
              () => readAll('unanswered_questions', toQuestion),
              (q) => [formatTime(q.createdAt), q.question, REASONS[q.reason] ?? q.reason]
            )}
          />
        }
      >
        <ListState isDark={isDark} data={questions} empty="Every question was answered." onMore={() => setMaxQuestions(maxQuestions + STEP)}>
          <ul className={`list-none p-0 divide-y ${divider(isDark)}`}>
            {questions.items.map((q) => (
              <li key={q.id} className="py-3 first:pt-0 flex flex-wrap items-start justify-between gap-x-6">
                <div className="min-w-0 flex-1 basis-72">
                  <p className="break-words">{q.question}</p>
                  <p className={muted(isDark)}>
                    {REASONS[q.reason] ?? q.reason}, {formatTime(q.createdAt)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    void deleteDoc(doc(db, 'unanswered_questions', q.id)).catch((err) => {
                      console.warn('[Admin] Could not remove unanswered question:', err);
                      say('That did not work. Try again.');
                    })
                  }
                  className={textLink}
                >
                  Done, remove it
                </button>
              </li>
            ))}
          </ul>
        </ListState>
      </Panel>

      <Panel
        isDark={isDark}
        title="Chats of members"
        text="What logged-in people asked, and what they were told. Chats of guests are never saved."
      >
        {messages.isFull && (
          <p className={`mb-3 ${muted(isDark)}`}>Showing the newest {maxMessages} messages. Older turns in a thread appear after choosing Show more.</p>
        )}
        <ListState isDark={isDark} data={messages} empty="No member has used Ask AI yet." onMore={() => setMaxMessages(maxMessages + STEP)}>
          <ul className={`list-none p-0 divide-y ${divider(isDark)}`}>
            {chats.map(([chatKey, chat]) => (
              <li key={chatKey} className="py-4 first:pt-0">
                <details>
                  <summary className="cursor-pointer min-h-11">
                    <span className="font-semibold">{names.get(chat[0].userId) ?? 'Loading the name…'}</span>
                    <span className={muted(isDark)}>
                      {' '}
                      {formatTime(chat[chat.length - 1].timestamp)}, {chat.length} {chat.length === 1 ? 'question' : 'questions'}
                    </span>
                    <span className="block break-words line-clamp-2">{chat[0].userQuery}</span>
                  </summary>
                  <ol className="mt-3 list-none p-0 space-y-4">
                    {chat.map((m) => (
                      <li key={m.id}>
                        <p className="font-semibold break-words">{m.userQuery}</p>
                        <p className="mt-1 whitespace-pre-wrap break-words">{m.botResponse}</p>
                        {m.answeredBy === 'none' && <span className={tag(isDark)}>The AI could not be reached</span>}
                      </li>
                    ))}
                  </ol>
                </details>
              </li>
            ))}
          </ul>
        </ListState>
      </Panel>
    </div>
  );
};
