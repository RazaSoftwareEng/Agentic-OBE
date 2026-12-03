import { CalendarOff, Globe, Key, Trash2, UserCog, SlidersHorizontal, Inbox, Mail, MailOpen } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { PageHeader } from '@/components/ui/field';
import { ActionForm, SubmitButton } from '@/components/ui/action-form';
import { requireUser, STAFF_ROLES } from '@/lib/auth';
import { all } from '@/lib/db';
import { listHolidays } from '@/lib/queries';
import { getGeminiConfig, getSettings } from '@/lib/settings';
import { addHolidayAction, deleteHolidayAction, saveAiSettingsAction, saveSettingsAction, testAiAction } from '@/app/actions/settings';
import { formatDate } from '@/lib/utils';
import { ProgramForm } from '../courses/program-form';
import { deleteMessageAction, markMessageReadAction } from '@/app/actions/contact';
import Link from 'next/link';

export default async function SettingsPage() {
  const user = await requireUser(STAFF_ROLES);
  const s = await getSettings();
  const admin = user.role === 'admin' || user.role === 'hod';
  const gemini = await getGeminiConfig();
  const keySource = s.gemini_api_key ? 'Settings' : gemini ? '.env.local' : null;
  const messages = admin
    ? await all<{ id: number; name: string; email: string; organization: string | null; subject: string; message: string; is_read: number; created_at: string }>(
        'SELECT * FROM contact_messages ORDER BY is_read, id DESC LIMIT 50'
      )
    : [];
  const unread = messages.filter((m) => !m.is_read).length;

  return (
    <div className="space-y-8">
      <PageHeader icon={SlidersHorizontal} tone="slate" title="Settings" description="Institution details, OBE thresholds, AI engine, academic calendar and users." />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Globe className="h-5 w-5 text-purple-600" /> Institution & OBE Thresholds</CardTitle>
          <CardDescription>{admin ? 'Used in every attainment calculation and report header.' : 'Only HOD/Admin can change these.'}</CardDescription>
        </CardHeader>
        <CardContent>
          <ActionForm action={saveSettingsAction} className="space-y-4">
            <fieldset disabled={!admin} className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <Input id="university_name" name="university_name" label="University name" defaultValue={s.university_name} />
              <Input id="department_name" name="department_name" label="Department" defaultValue={s.department_name} />
              <Input id="accreditation_body" name="accreditation_body" label="Accreditation body" defaultValue={s.accreditation_body} />
              <Input id="clo_threshold" name="clo_threshold" type="number" min={0} max={100} label="Student CLO pass mark (%)" defaultValue={s.clo_threshold} />
              <Input id="clo_target" name="clo_target" type="number" min={0} max={100} label="CLO target: % of students attaining" defaultValue={s.clo_target} />
              <Input id="plo_target" name="plo_target" type="number" min={0} max={100} label="PLO target attainment (%)" defaultValue={s.plo_target} />
            </fieldset>
            {admin && <SubmitButton>Save Settings</SubmitButton>}
          </ActionForm>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2"><Key className="h-5 w-5 text-indigo-600" /> AI Engine (Google Gemini)</CardTitle>
            <Badge variant={gemini ? 'success' : 'outline'}>{gemini ? `Gemini active (key from ${keySource})` : 'Built-in NLP engine'}</Badge>
          </div>
          <CardDescription>
            Without a key the platform uses its built-in rule-based NLP engine, which works offline. With a key, outline extraction, CLO writing and CLO→PLO mapping use the Gemini LLM, falling back to NLP on any error.
            Get a free key at aistudio.google.com/apikey.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {admin ? (
            <>
            <ActionForm action={saveAiSettingsAction} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Input id="gemini_api_key" name="gemini_api_key" type="password" label="Gemini API key" placeholder={s.gemini_api_key ? '•••••••• (saved — leave blank to keep)' : 'AIza…'} autoComplete="off" />
                <Input id="gemini_model" name="gemini_model" label="Model" defaultValue={s.gemini_model} />
              </div>
              <label className="flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" name="clear_key" className="h-4 w-4" /> Remove the saved key</label>
              <SubmitButton pendingText="Saving & testing…">Save AI Settings</SubmitButton>
            </ActionForm>
            {gemini && (
              <ActionForm action={testAiAction} className="mt-3 border-t border-slate-100 pt-3">
                <SubmitButton size="sm" variant="outline" pendingText="Testing…">Test connection</SubmitButton>
              </ActionForm>
            )}
            </>
          ) : (
            <p className="text-sm text-slate-500">Ask your HOD/Admin to configure the AI key.</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><CalendarOff className="h-5 w-5 text-red-600" /> Academic Calendar — Holidays</CardTitle>
          <CardDescription>The scheduler never places lectures or assessments on these dates. Re-run the scheduler on a course after changes.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(await listHolidays()).map((h) => (
              <ActionForm key={h.id} action={deleteHolidayAction} inlineMessage>
                <input type="hidden" name="id" value={h.id} />
                <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-3 pr-1 text-sm">
                  {formatDate(h.date)} · {h.name}
                  <button type="submit" className="rounded-full p-1 text-slate-400 hover:bg-red-50 hover:text-red-600" aria-label={`Remove ${h.name}`}><Trash2 className="h-3.5 w-3.5" /></button>
                </span>
              </ActionForm>
            ))}
          </div>
          <ActionForm action={addHolidayAction} resetOnSuccess className="flex flex-wrap items-end gap-3">
            <Input id="h_date" name="date" type="date" label="Date" required />
            <Input id="h_name" name="name" label="Holiday" placeholder="Kashmir Solidarity Day" required />
            <SubmitButton size="sm">Add Holiday</SubmitButton>
          </ActionForm>
        </CardContent>
      </Card>

      {admin && (
        <Card id="messages">
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <CardTitle className="flex items-center gap-2"><Inbox className="h-5 w-5 text-indigo-600" /> Contact Messages</CardTitle>
              <Badge variant={unread ? 'default' : 'outline'} dot={!!unread}>{unread ? `${unread} unread` : 'All read'}</Badge>
            </div>
            <CardDescription>Messages sent from the public Contact page. Reply by email.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {!messages.length && <p className="text-sm text-slate-500">No messages yet.</p>}
            {messages.map((m) => (
              <div key={`${m.id}-${m.is_read}`} className={`rounded-xl border p-4 ${m.is_read ? 'border-slate-200 bg-white' : 'border-indigo-200 bg-indigo-50/40'}`}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900">
                      {m.subject} {!m.is_read && <Badge className="ml-1">new</Badge>}
                    </p>
                    <p className="text-xs text-slate-500">
                      {m.name}
                      {m.organization ? ` · ${m.organization}` : ''} · {formatDate(m.created_at)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <a
                      href={`mailto:${m.email}?subject=${encodeURIComponent('Re: ' + m.subject)}`}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-indigo-600 px-3 text-xs font-semibold text-white hover:bg-indigo-700"
                    >
                      <Mail className="h-3.5 w-3.5" /> Reply
                    </a>
                    <ActionForm action={markMessageReadAction} inlineMessage>
                      <input type="hidden" name="id" value={m.id} />
                      <button type="submit" title={m.is_read ? 'Mark as unread' : 'Mark as read'} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100">
                        {m.is_read ? <Mail className="h-4 w-4" /> : <MailOpen className="h-4 w-4" />}
                      </button>
                    </ActionForm>
                    <ActionForm action={deleteMessageAction} confirm="Delete this message?" inlineMessage>
                      <input type="hidden" name="id" value={m.id} />
                      <button type="submit" title="Delete" className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </ActionForm>
                  </div>
                </div>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">{m.message}</p>
                <p className="mt-1 font-mono text-xs text-slate-400">{m.email}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {admin && <ProgramForm />}

      {admin && (
        <Card>
          <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600 ring-1 ring-violet-100"><UserCog className="h-5 w-5" /></span>
              <div>
                <p className="font-display font-bold text-slate-900">Users &amp; Access</p>
                <p className="text-sm text-slate-500">Create teacher, HOD and student accounts, change roles and reset passwords.</p>
              </div>
            </div>
            <Link href="/dashboard/users" className="inline-flex h-10 items-center rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700">Manage users</Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
