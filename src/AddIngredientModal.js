import React, { useState, useEffect } from 'react';
import Modal from 'react-modal';
import { collection, addDoc } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { db, auth } from './firebaseConfig';
import Icon from './Icon';
import './AddIngredientModal.css';

// "Tomatoes", "tomato" and "TOMATO " are the same ingredient
const normal = (name) => String(name || '').trim().toLowerCase().replace(/\s+/g, ' ').replace(/(es|s)$/, '');

const isLink = (url) => {
  try {
    return ['http:', 'https:'].includes(new URL(url).protocol);
  } catch {
    return false;
  }
};

const capitalised = (name) => {
  const clean = name.trim().replace(/\s+/g, ' ');
  return clean.charAt(0).toUpperCase() + clean.slice(1);
};

// Adds an ingredient to the shared list, the same way the Share a recipe form
// does: a name and a link to a picture. Picks an existing one instead of
// adding it twice.
function AddIngredientModal({ isOpen, initialName = '', existing, onClose, onAdded, onPickExisting, onSignIn }) {
  const [user, setUser] = useState(() => auth.currentUser);
  const [name, setName] = useState('');
  const [link, setLink] = useState('');
  const [preview, setPreview] = useState('empty'); // empty | loading | ok | failed
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => onAuthStateChanged(auth, setUser), []);

  useEffect(() => {
    if (!isOpen) return;
    setName(initialName);
    setLink('');
    setPreview('empty');
    setError('');
  }, [isOpen, initialName]);

  useEffect(() => {
    setPreview(isLink(link.trim()) ? 'loading' : 'empty');
  }, [link]);

  // a link that never answers counts as a broken one
  useEffect(() => {
    if (preview !== 'loading') return undefined;
    const timer = setTimeout(() => setPreview('failed'), 10000);
    return () => clearTimeout(timer);
  }, [preview]);

  const duplicate = name.trim() ? existing.find((i) => normal(i.name) === normal(name)) : null;
  const canSave = Boolean(name.trim()) && !duplicate && preview === 'ok' && !saving;

  const submit = async (e) => {
    e.preventDefault();
    if (!canSave) return;
    setSaving(true);
    setError('');
    const ingredient = { name: capitalised(name), imageURL: link.trim() };
    try {
      await addDoc(collection(db, 'ingredients'), ingredient);
      onAdded(ingredient);
    } catch (err) {
      console.error('Error adding ingredient:', err);
      setError('Could not add the ingredient. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={onClose}
      contentLabel="Add an ingredient"
      className="gg-modal add-ingredient"
      overlayClassName="gg-overlay"
    >
      <button type="button" className="icon-btn gg-modal-close" onClick={onClose} aria-label="Close">
        <Icon name="x" />
      </button>
      <h2 className="gg-modal-title">Add an ingredient</h2>

      {!user ? (
        <>
          <p className="gg-modal-lede">Sign in to add an ingredient to the pantry. Every cook can then pick it and tag recipes with it.</p>
          <div className="ai-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Not now</button>
            <button type="button" className="btn btn-primary" onClick={() => { onClose(); onSignIn?.(); }}>Sign in</button>
          </div>
        </>
      ) : (
        <form onSubmit={submit} noValidate>
          <p className="gg-modal-lede">It joins the shared pantry, so every cook can pick it and tag recipes with it.</p>

          <div className="ai-grid">
            <div className="ai-fields">
              <div>
                <label className="field-label" htmlFor="ai-name">Name</label>
                <input
                  id="ai-name"
                  className="field"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Fish sauce"
                  maxLength={40}
                  autoFocus
                  aria-describedby={duplicate ? 'ai-duplicate' : undefined}
                />
              </div>
              {duplicate && (
                <p id="ai-duplicate" className="ai-duplicate" role="status">
                  “{duplicate.name}” is already in the pantry.
                  <button type="button" className="ai-pick" onClick={() => onPickExisting(duplicate.name)}>
                    Pick {duplicate.name}
                  </button>
                </p>
              )}
              <div>
                <label className="field-label" htmlFor="ai-link">Picture link</label>
                <input
                  id="ai-link"
                  className="field"
                  type="url"
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  placeholder="https://"
                  aria-describedby="ai-link-hint"
                />
                <p id="ai-link-hint" className={`ai-hint${preview === 'failed' ? ' is-error' : ''}`}>
                  {preview === 'failed' && 'That link didn’t load a picture. Copy the image address itself (right-click the picture).'}
                  {preview === 'loading' && 'Loading the picture…'}
                  {(preview === 'empty' || preview === 'ok') && 'Uploads are paused on this demo, so paste a link to a picture.'}
                </p>
              </div>
            </div>

            <figure className={`ai-preview is-${preview}`} aria-live="polite">
              {preview === 'empty' || preview === 'failed' ? (
                <span className="ai-preview-empty"><Icon name="image" size={28} /></span>
              ) : (
                <img
                  key={link}
                  src={link.trim()}
                  alt={preview === 'ok' ? `Preview of ${name || 'the ingredient'}` : ''}
                  onLoad={(e) => setPreview(e.currentTarget.naturalWidth > 1 ? 'ok' : 'failed')}
                  onError={() => setPreview('failed')}
                  data-own-fallback="true"
                />
              )}
              <figcaption className="ai-preview-name">{name.trim() ? capitalised(name) : 'Preview'}</figcaption>
            </figure>
          </div>

          {error && <p className="form-error" role="alert">{error}</p>}

          <div className="ai-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={!canSave}>
              <Icon name="plus" size={18} />
              {saving ? 'Adding…' : 'Add to the pantry'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}

export default AddIngredientModal;
