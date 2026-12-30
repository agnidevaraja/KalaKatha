import React, { useState } from 'react';
import { Notice } from '../FormParts';
import { dangerButton } from '../../lib/ui';
import { DANGER_ACTIONS, LOGINS_PAGE, runDangerAction, type DangerAction } from './adminActions';
import { ConfirmDialog, Panel, divider, muted, type SectionProps } from './AdminParts';

/** Deleting whole parts of the data. On its own page, so that nobody ends up here by accident. */
export const DangerSection: React.FC<SectionProps> = ({ isDark, say }) => {
  const [action, setAction] = useState<DangerAction | null>(null);
  const [failed, setFailed] = useState<string[]>([]);
  const [partialDeleted, setPartialDeleted] = useState(0);

  return (
    <Panel
      isDark={isDark}
      title="Danger zone"
      text="Nothing here can be undone, and there is no copy. Export what you want to keep first; every section has an export button."
    >
      {failed.length > 0 && (
        <div className="mb-5">
          <Notice isDark={isDark} tone="problem" onDismiss={() => setFailed([])}>
            {partialDeleted > 0
              ? `${partialDeleted} records were deleted, but not everything finished. `
              : 'Not everything was deleted. '}
            These parts are still there: {failed.join(', ')}. Check your connection and try again.
          </Notice>
        </div>
      )}
      <ul className={`list-none p-0 divide-y ${divider(isDark)}`}>
        {DANGER_ACTIONS.map((a) => (
          <li key={a.id} className="py-5 first:pt-0 flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
            <div className="min-w-0 basis-80 grow">
              <h3 className="text-xl">{a.title}</h3>
              <p className={`mt-1 leading-relaxed break-words ${muted(isDark)}`}>{a.text}</p>
            </div>
            <button type="button" onClick={() => setAction(a)} className={dangerButton}>
              {a.button}
            </button>
          </li>
        ))}
      </ul>
      <p className={`mt-4 leading-relaxed ${muted(isDark)}`}>
        Logins can only be deleted in{' '}
        <a href={LOGINS_PAGE} target="_blank" rel="noreferrer" className="font-semibold underline underline-offset-4">
          Firebase
        </a>
        .
      </p>

      {action && (
        <ConfirmDialog
          isDark={isDark}
          title={`${action.title}?`}
          text={action.text}
          button={action.button}
          word="DELETE"
          onClose={() => setAction(null)}
          onConfirm={async () => {
            const result = await runDangerAction(action);
            setFailed(result.failed);
            setPartialDeleted(result.deleted);
            say(
              result.failed.length
                ? `${result.deleted} records deleted, but not everything finished. Please read the message at the top.`
                : `Done. ${result.deleted} records were deleted.`
            );
            setAction(null);
          }}
        />
      )}
    </Panel>
  );
};
