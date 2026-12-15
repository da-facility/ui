import {useState} from 'react';
import {Badge, Tab, TabList, useLocale} from '@da-facility/ui';
import type {ExampleProps} from '../../types';
import './tab-list-example.css';

const LABELS = {
  en: {people: 'People', groups: 'Groups', roles: 'Roles', clients: 'Clients', requests: 'Client requests', title: 'Agency', tabs: 'Agency pages', waiting: '3 waiting'},
  hr: {people: 'Ljudi', groups: 'Grupe', roles: 'Uloge', clients: 'Klijenti', requests: 'Zahtjevi klijenata', title: 'Agencija', tabs: 'Stranice agencije', waiting: '3 čekaju'},
};
const ROW = ['people', 'groups', 'roles', 'clients'] as const;

/**
 * An agency's five pages as tabs: with three client requests waiting (`/tab-list`), the requests' tab with its number
 * is pinned at the row's end (`pinnedEnd`) and the others scroll under the fade before it on a narrow screen; with
 * nothing waiting (`/tab-list/none`) it is the row's last tab as any other. `/tab-list/tablist` is the waiting row in
 * the tabs pattern (`role="tablist"`), with a panel.
 */
export function TabListExample({page}: ExampleProps) {
  const t = LABELS[useLocale().startsWith('hr') ? 'hr' : 'en'];
  const [value, setValue] = useState<string>('people');
  const waiting = page !== 'none';
  const isTabList = page === 'tablist';
  const panel = (id: string) => (isTabList ? {panelId: `tab-list-panel-${id}`} : {});
  const requests = (
    <Tab
      value="requests"
      label={t.requests}
      {...panel('requests')}
      {...(waiting ? {endContent: <Badge variant="neutral" label="3" aria-label={t.waiting} />} : {})}
    />
  );
  return <main className="tab-list-example">
    <h1>{t.title}</h1>
    <TabList
      value={value}
      onChange={setValue}
      aria-label={t.tabs}
      size="lg"
      hasDivider
      {...(isTabList ? {role: 'tablist'} : {})}
      {...(waiting ? {pinnedEnd: requests} : {})}>
      {ROW.map(id => <Tab key={id} value={id} label={t[id]} {...panel(id)} />)}
      {waiting ? null : requests}
    </TabList>
    {isTabList
      ? <section id={`tab-list-panel-${value}`} role="tabpanel" aria-label={t[value as keyof typeof t]} className="tab-list-example__panel">{t[value as keyof typeof t]}</section>
      : <p className="tab-list-example__panel" data-current>{t[value as keyof typeof t]}</p>}
  </main>;
}
