import React, { useEffect, useState } from 'react';
import { ART_ORDER } from '../../data/artTheme';
import { useSettings, type AppSettings, type EditableSettingKey } from '../../context/SettingsContext';
import { CustomSelect } from '../CustomSelect';
import { FieldLabel } from '../FormParts';
import { field, primaryButton, quietButton } from '../../lib/ui';
import { artName } from './adminData';
import { logAdminAction } from './adminActions';
import { ConfirmDialog, Panel, Switch, divider, muted, type SectionProps } from './AdminParts';

type SwitchKey =
  | 'submissionsEnabled'
  | 'storySubmissionsEnabled'
  | 'requireTributeApproval'
  | 'requirePerspectiveApproval'
  | 'requireGuestApproval'
  | 'preventModalBackdropClose';

const POST_SWITCHES: { key: SwitchKey; label: string; text: string }[] = [
  {
    key: 'submissionsEnabled',
    label: 'Accept new artworks',
    text: 'Off: nobody can share an artwork for now. Artworks that are already public stay.',
  },
  {
    key: 'storySubmissionsEnabled',
    label: 'Accept new stories',
    text: 'Off: nobody can share a story for now. Stories that are already public stay.',
  },
  {
    key: 'requireGuestApproval',
    label: 'Check posts from guests first',
    text: 'On: artworks and stories from guests wait for you. Off: they are public at once.',
  },
  {
    key: 'requireTributeApproval',
    label: 'Check all artworks first',
    text: 'On: every artwork waits for you, also when a member changes one that was public.',
  },
  {
    key: 'requirePerspectiveApproval',
    label: 'Check all stories first',
    text: 'On: every story waits for you, also when a member changes one that was public.',
  },
];

const MAX_ANNOUNCEMENT = 300;

export const SettingsSection: React.FC<SectionProps> = ({ isDark, say }) => {
  const settings = useSettings();
  const { announcementBanner, spotlightTradition, appCacheVersion, updateSetting, isLoading, loadError } = settings;
  const [message, setMessage] = useState(announcementBanner.message);
  const [saving, setSaving] = useState<string | null>(null);
  const [isReloadOpen, setIsReloadOpen] = useState(false);

  useEffect(() => setMessage(announcementBanner.message), [announcementBanner.message]);

  const save = async <Key extends EditableSettingKey>(key: Key, value: AppSettings[Key], what: string) => {
    setSaving(key);
    try {
      await updateSetting(key, value);
      say('Saved.');
      void logAdminAction('settings_changed', what);
    } catch (err) {
      console.error('[Admin] Setting save failed:', err);
      say('The setting could not be saved. Check your connection and try again.');
    } finally {
      setSaving(null);
    }
  };

  const renderSwitch = ({ key, label, text }: { key: SwitchKey; label: string; text: string }) => (
    <Switch
      key={key}
      isDark={isDark}
      label={label}
      text={text}
      checked={settings[key]}
      disabled={isLoading || saving !== null}
      onChange={(checked) => void save(key, checked, `${label}: ${checked ? 'on' : 'off'}.`)}
    />
  );

  return (
    <div className="space-y-6">
      <Panel isDark={isDark} title="Posts" text="These switches work at once, for everybody. The database checks them too.">
        <div className={`divide-y ${divider(isDark)}`}>{POST_SWITCHES.map(renderSwitch)}</div>
      </Panel>

      <Panel isDark={isDark} title="Announcement" text="A line of text at the top of every page.">
        <Switch
          isDark={isDark}
          label="Show the announcement"
          text={announcementBanner.message || 'Write a text below first.'}
          checked={announcementBanner.enabled}
          disabled={isLoading || saving !== null || !announcementBanner.message}
          onChange={(enabled) =>
            void save('announcementBanner', { ...announcementBanner, enabled }, `Announcement: ${enabled ? 'on' : 'off'}.`)
          }
        />
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const text = message.trim();
            void save('announcementBanner', { enabled: announcementBanner.enabled && Boolean(text), message: text }, `Announcement text: ${text}`);
          }}
          className="mt-3"
        >
          <FieldLabel htmlFor="admin-announcement" hint={`${message.length} of ${MAX_ANNOUNCEMENT}`}>
            Text
          </FieldLabel>
          <textarea
            id="admin-announcement"
            rows={2}
            maxLength={MAX_ANNOUNCEMENT}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className={`${field(isDark)} resize-y`}
          />
          <button
            type="submit"
            disabled={saving !== null || message.trim() === announcementBanner.message}
            className={`mt-3 ${primaryButton(isDark)}`}
          >
            Save the text
          </button>
        </form>
      </Panel>

      <Panel isDark={isDark} title="Website">
        <div className="max-w-sm">
          <FieldLabel htmlFor="admin-spotlight">Art in the spotlight on the home page</FieldLabel>
          <CustomSelect
            id="admin-spotlight"
            value={spotlightTradition}
            disabled={isLoading || saving !== null}
            onChange={(art) => void save('spotlightTradition', art, `Art in the spotlight: ${art}.`)}
            options={[
              { value: 'NONE', label: 'None' },
              ...ART_ORDER.map((art) => ({ value: art.toUpperCase(), label: artName(art) })),
            ]}
            isDark={isDark}
          />
        </div>
        <div className={`mt-3 divide-y ${divider(isDark)}`}>
          {renderSwitch({
            key: 'preventModalBackdropClose',
            label: 'Windows only close with their button',
            text: 'On: a click next to a window, or the Escape key, does not close it.',
          })}
          <div className="py-4 flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0 basis-72 grow">
              <p className="font-semibold">Load the site again for everybody</p>
              <p className={muted(isDark)}>
                Useful after an update. Logins, drafts and progress stay. A text that somebody is typing and has not saved is lost.
              </p>
            </div>
            <button type="button" onClick={() => setIsReloadOpen(true)} className={quietButton(isDark)}>
              Load again
            </button>
          </div>
        </div>
      </Panel>

      {isReloadOpen && (
        <ConfirmDialog
          isDark={isDark}
          title="Load the site again for everybody?"
          text="Every open page loads again right now, this one too. Nothing is deleted, but a text that somebody has not saved is lost."
          button="Load again"
          onClose={() => setIsReloadOpen(false)}
          onConfirm={async () => {
            if (appCacheVersion >= 100000) {
              throw new Error('Maximum reload count reached.');
            }
            await updateSetting('appCacheVersion', appCacheVersion + 1);
            await logAdminAction('settings_changed', 'The site was loaded again for everybody.').catch((err) =>
              console.warn('[Admin] Reload log failed:', err)
            );
            setIsReloadOpen(false);
          }}
        />
      )}
    </div>
  );
};
