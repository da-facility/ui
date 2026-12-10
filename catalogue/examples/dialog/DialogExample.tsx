import {useEffect, useState} from 'react';
import {Button, Dialog, DialogHeader, Skeleton, TextInput} from '@da-facility/ui';
import type {ExampleProps} from '../../types';
import './dialog-example.css';

/** How long the example's read takes before the field comes. */
export const LATE_MS = 1200;
/** `/dialog/too-late`: after the 10 seconds the dialog watches for a late field. */
export const TOO_LATE_MS = 12_000;

/**
 * A dialog whose field comes after a read (`/dialog`), one whose field never comes (`/dialog/never`, the read fails
 * quietly), one whose field is there at the opening (`/dialog/at-once`) and one whose field comes after 12 seconds
 * (`/dialog/too-late`): the field takes the focus in the first and the third, unless the person has pressed, typed or
 * moved the focus first, and not in the last.
 */
export function DialogExample({page}: ExampleProps) {
  const way = page === 'never' || page === 'at-once' || page === 'too-late' ? page : 'late';
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState('');
  const [isLoaded, setIsLoaded] = useState(false);
  useEffect(() => {
    if (!isOpen) return setIsLoaded(false);
    if (way === 'at-once') return setIsLoaded(true);
    if (way === 'never') return;
    const timer = setTimeout(() => {
      setName('Cup final');
      setIsLoaded(true);
    }, way === 'too-late' ? TOO_LATE_MS : LATE_MS);
    return () => clearTimeout(timer);
  }, [isOpen, way]);
  return <main className="dialog-example">
    <h1>Dialog</h1>
    <p>{way === 'late' || way === 'too-late' ? `The field comes ${way === 'late' ? LATE_MS : TOO_LATE_MS} ms after the dialog opens.` : way === 'never' ? 'The field never comes.' : 'The field is there when the dialog opens.'}</p>
    <Button label="Rename gallery…" variant="secondary" onClick={() => setIsOpen(true)} />
    <Dialog isOpen={isOpen} onOpenChange={setIsOpen} purpose="form">
      <DialogHeader title="Rename gallery" onOpenChange={setIsOpen} />
      <div className="dialog-example__body">
        {isLoaded
          // A box marked `data-autofocus` around the field, not `hasAutoFocus`: Astryx's prop also sets React's autoFocus,
          // which focuses a field that mounts later even after the person has acted.
          ? <div data-autofocus><TextInput label="Name" value={name} onChange={setName} /></div>
          : <Skeleton width="100%" height={56} />}
        <div className="dialog-example__actions">
          <Button label="Cancel" variant="secondary" onClick={() => setIsOpen(false)} />
          <Button label="Save" onClick={() => setIsOpen(false)} />
        </div>
      </div>
    </Dialog>
  </main>;
}
