import {useEffect, useState} from 'react';
import {Button, Dialog, DialogHeader, Skeleton, TextInput} from '@da-facility/ui';
import type {ExampleProps} from '../../types';
import './dialog-example.css';

/** How long the example's read takes before the field comes. */
export const LATE_MS = 1200;

/**
 * A dialog whose field comes after a read (`/dialog`), one whose field never comes (`/dialog/never`, the read fails
 * quietly) and one whose field is there at the opening (`/dialog/at-once`): the field takes the focus in the first and
 * the last, unless the person has pressed, typed or moved the focus first.
 */
export function DialogExample({page}: ExampleProps) {
  const way = page === 'never' || page === 'at-once' ? page : 'late';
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
    }, LATE_MS);
    return () => clearTimeout(timer);
  }, [isOpen, way]);
  return <main className="dialog-example">
    <h1>Dialog</h1>
    <p>{way === 'late' ? `The field comes ${LATE_MS} ms after the dialog opens.` : way === 'never' ? 'The field never comes.' : 'The field is there when the dialog opens.'}</p>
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
